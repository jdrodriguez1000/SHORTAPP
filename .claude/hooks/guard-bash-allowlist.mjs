#!/usr/bin/env node
// guard-bash-allowlist.mjs — PreToolUse hook shared by subagents.
//
// Lets a subagent run only shell commands that start with an allowed prefix.
// Usage in an agent's frontmatter (matcher "Bash|PowerShell"):
//   command: node "$CLAUDE_PROJECT_DIR/.claude/hooks/guard-bash-allowlist.mjs" "npx ctx7@latest" "npx -y ctx7@latest"
//
// To stop an allowed command from smuggling another one, any chaining,
// piping, redirection or substitution character is rejected.
//
// Arguments starting with "!" are FORBIDDEN tokens (options or subcommands that
// modify, write, run or show too much), e.g. "!--fix" "!-o" "!fix". A command is blocked if any word the
// agent ADDS after the allowed prefix (a quoted text is one word; quotes removed)
// matches one. The prefix itself is never checked, so an option it already carries
// can be forbidden from being repeated (e.g. "--redact" in gitleaks, T-018):
//   - "--long"  → the word is "--long" or starts with "--long="
//   - "-x"      → the word starts with "-x" (covers "-x", "-xvalue", "-x=value")
//   - "word"    → the word is exactly "word" (subcommands such as "npm audit fix")
// In "git add", "git commit" and "git switch" the other spellings git accepts count too (T-021): joined letters
// ("-vf" = "-v -f") and shortened long options ("--forc" = "--force").
// Exit codes: 0 = no objection · 2 = block (stderr is shown to the agent).

const args = process.argv.slice(2).map((p) => p.trim()).filter(Boolean);
const allowedPrefixes = args.filter((a) => !a.startsWith("!"));
const forbiddenTokens = args.filter((a) => a.startsWith("!")).map((a) => a.slice(1)).filter(Boolean);

function matchesForbidden(word, token) {
  if (token.startsWith("--")) return word === token || word.startsWith(token + "=");
  if (/^-[^-]$/.test(token)) return word.startsWith(token);
  return word === token;
}

function matchesGitSpelling(word, token) {
  if (token.startsWith("--")) {
    const name = word.split("=")[0];
    return name.length > 2 && token.startsWith(name);
  }
  // Letters after "m" are the commit message (-m"feat…"), not options.
  const letters = /^-([A-Za-z]+)/.exec(word)?.[1].split("m")[0] ?? "";
  return /^-[^-]$/.test(token) && letters.includes(token[1]);
}

// ; & | < > ` and $( or ${ and line breaks can chain, redirect or substitute commands.
const FORBIDDEN = /[;&|<>`\r\n]|\$\(|\$\{/;

async function readStdin() {
  const chunks = [];
  for await (const chunk of process.stdin) chunks.push(chunk);
  return Buffer.concat(chunks).toString("utf8");
}

function block(message) {
  process.stderr.write(message + "\n");
  process.exit(2);
}

// Fail closed: if the input can't be read, block.
let input;
try {
  input = JSON.parse(await readStdin());
} catch (error) {
  block(`guard-bash-allowlist: no se pudo leer la solicitud (${error.message}); comando bloqueado por seguridad.`);
}

const command = String(input.tool_input?.command ?? "").trim();
const allowedText = allowedPrefixes.length ? allowedPrefixes.join(" | ") : "(ninguno)";

if (!command) block("guard-bash-allowlist: comando vacío; bloqueado.");

if (FORBIDDEN.test(command)) {
  block(
    "guard-bash-allowlist: comando bloqueado; no se permiten ; & | < > ` $( ${ ni saltos de línea. " +
      "Ejecuta un solo comando simple."
  );
}

// The longest matching prefix: its words are authorized as written.
const prefix = allowedPrefixes
  .filter((p) => command === p || command.startsWith(p + " "))
  .sort((a, b) => b.length - a.length)[0];

if (!prefix) {
  block(
    `guard-bash-allowlist: comando no permitido para este agente: "${command}". ` +
      `Solo puede ejecutar comandos que empiecen por: ${allowedText}. ` +
      "Si necesitas otro comando, repórtalo al orquestador con STATUS: BLOCKED."
  );
}

// A quoted text counts as ONE word, so a query like "how to fix X" is not read as the option "fix".
const added = command.slice(prefix.length);
const words = (added.match(/"[^"]*"|'[^']*'|\S+/g) ?? []).map((w) => w.replace(/^["']+|["']+$/g, ""));
// git compares two files outside git's control without --no-index when one path lies outside the
// repository, so in git commands a path that may leave the project is blocked (T-018, SEC-1):
// starting with / \\ ~ or a drive (C:), with ".." as a path step, or with $ (a variable).
const LEAVES_PROJECT = /^[\\/~]|^[A-Za-z]:|(^|[\\/])\.\.([\\/]|$)|\$/;
const checksSpelling = ["git add", "git commit", "git switch"].includes(prefix);
// "git commit -t <file>" can turn a file into the message. It is forbidden here and not in the agent's list
// because "-t" is an everyday Vitest option (T-021, SEC-2).
const spelledTokens = prefix === "git commit" ? [...forbiddenTokens, "-t", "--template"] : forbiddenTokens;
// "git diff <commit>:<file> <path>" shows the file on disk even when git ignores it (T-021, SEC-1).
const SECRETS_FILE = /\.env(?!\.example$)/i;
for (const word of words) {
  if (prefix.startsWith("git ") && LEAVES_PROJECT.test(word)) {
    block(
      `guard-bash-allowlist: comando bloqueado: "${word}" puede apuntar fuera del proyecto, y git leería ese archivo. ` +
        "Usa rutas dentro del repositorio (desde web/, escribe \":(top)ruta\" en vez de ../ruta)."
    );
  }
  if (prefix === "git diff" && SECRETS_FILE.test(word)) {
    block(
      `guard-bash-allowlist: comando bloqueado: "${word}" es un archivo de claves, y git diff podría mostrar su contenido. ` +
        "Solo se puede nombrar .env.example."
    );
  }
  const token =
    forbiddenTokens.find((t) => matchesForbidden(word, t)) ??
    (checksSpelling ? spelledTokens.find((t) => matchesGitSpelling(word, t)) : undefined);
  if (token) {
    block(
      `guard-bash-allowlist: comando bloqueado: la opción "${word}" está prohibida para este agente ` +
        `(coincide con "${token}"; puede modificar, escribir, ejecutar o mostrar de más). ` +
        "Ejecuta el comando sin ella; si la necesitas, repórtalo al orquestador con STATUS: BLOCKED."
    );
  }
}

process.exit(0);
