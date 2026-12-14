// guards.test.mjs — proves that each guard hook blocks what it must and lets through the rest.
// Run from the project root:  node --test .claude/hooks/guards.test.mjs
// Each case FORCES the attempt (feeds the hook a real tool call), because an agent that refuses
// by instruction never exercises the hook. Exit code 2 = blocked, 0 = no objection.
// When a project fills an agent's guard (COMPLETAR AL DECIDIR), add a test that reads its REAL arguments with
// agentGuardArgs and checks both what is blocked and the agent's everyday commands that must still pass.

import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const HOOKS = path.dirname(fileURLToPath(import.meta.url));
const PROJECT = path.resolve(HOOKS, "..", "..");

function run(hook, args, input) {
  const result = spawnSync("node", [path.join(HOOKS, hook), ...args], {
    input: typeof input === "string" ? input : JSON.stringify(input),
    env: { ...process.env, CLAUDE_PROJECT_DIR: PROJECT },
    encoding: "utf8",
  });
  return { code: result.status, stderr: result.stderr };
}

const write = (file) => ({ tool_input: { file_path: file } });
const read = (file) => ({ tool_input: { file_path: file } });
const search = (folder) => ({ tool_input: { path: folder } });
const bash = (command) => ({ tool_input: { command } });
const blocked = (rules, command) => run("guard-bash-allowlist.mjs", rules, bash(command)).code === 2;
const STRYKER =
  "node C:/Users/USUARIO/herramientas/stryker/node_modules/@stryker-mutator/core/bin/stryker.js run " +
  "--testRunner vitest --reporters clear-text,progress --concurrency 2 --mutate src/server/a.ts";

// Reads the REAL arguments that an agent's definition passes to a guard hook, not a hand-written
// copy: if the agent's .md changes, these tests notice.
// An agent may use the same hook twice (e.g. guard-read-zone for code and, with --direct-only, for secrets):
// `pick` chooses the line.
function agentGuardArgs(agent, hook, pick = () => true) {
  const definition = readFileSync(path.join(PROJECT, ".claude", "agents", `${agent}.md`), "utf8");
  const line = definition.split(/\r?\n/).find((l) => l.includes(hook) && pick(l));
  assert.ok(line, `${agent}.md no usa ${hook}`);
  // Only quoted texts are read, so an unquoted argument would be dropped in silence (T-018, REV-3).
  const unquoted = line.split("command:")[1].replace(/"[^"]*"/g, "").trim();
  assert.equal(unquoted, "node", `${agent}.md: argumentos sin comillas en ${hook}: ${unquoted}`);
  // Every quoted text on the line; the first one is the hook's own path, so it is dropped.
  return [...line.matchAll(/"([^"]*)"/g)].map((m) => m[1]).slice(1);
}

test("write zone: allows inside the zone, blocks outside and in a forbidden zone", () => {
  const zones = ["src", "_project/slices/*/reports/coder.md", "!src/secret"];
  assert.equal(run("guard-write-zone.mjs", zones, write("src/a.ts")).code, 0);
  assert.equal(run("guard-write-zone.mjs", zones, write("_project/slices/VS-001/reports/coder.md")).code, 0);
  const outside = run("guard-write-zone.mjs", zones, write("AGENTS.md"));
  assert.equal(outside.code, 2);
  assert.match(outside.stderr, /solo puede escribir en/);
  const forbidden = run("guard-write-zone.mjs", zones, write("src/secret/key.ts"));
  assert.equal(forbidden.code, 2);
  assert.match(forbidden.stderr, /zona prohibida/);
});

test("write zone: an agent without zones cannot write", () => {
  assert.equal(run("guard-write-zone.mjs", [], write("src/a.ts")).code, 2);
});

test("read zone: hides a folder, allows its exceptions, blocks searches that contain it", () => {
  const zones = ["src", "+src/tests/acceptance"];
  assert.equal(run("guard-read-zone.mjs", zones, read("src/a.ts")).code, 2);
  assert.equal(run("guard-read-zone.mjs", zones, read("src/tests/acceptance/x.test.ts")).code, 0);
  assert.equal(run("guard-read-zone.mjs", zones, search(".")).code, 2);
  assert.equal(run("guard-read-zone.mjs", zones, read("README.md")).code, 0);
});

test("read zone --direct-only: blocks reading a secrets file but not searching the project", () => {
  const zones = ["--direct-only", ".env", "*/.env"];
  const direct = run("guard-read-zone.mjs", zones, read(".env"));
  assert.equal(direct.code, 2);
  assert.match(direct.stderr, /archivo de secretos/);
  assert.equal(run("guard-read-zone.mjs", zones, search(".")).code, 0);
});

test("bash allowlist: allows a listed prefix, blocks others, chaining and forbidden options", () => {
  const rules = ["git status", "npx eslint", "!--fix"];
  assert.equal(run("guard-bash-allowlist.mjs", rules, bash("git status")).code, 0);
  assert.equal(run("guard-bash-allowlist.mjs", rules, bash("npx eslint src")).code, 0);
  assert.equal(run("guard-bash-allowlist.mjs", rules, bash("rm -rf src")).code, 2);
  assert.equal(run("guard-bash-allowlist.mjs", rules, bash("git status && rm -rf src")).code, 2);
  const option = run("guard-bash-allowlist.mjs", rules, bash("npx eslint --fix src"));
  assert.equal(option.code, 2);
  assert.match(option.stderr, /prohibida/);
});

// ShortApp (D-008, D-015, plan VS-001 §2.6): the code lives in web/, the tester's tests in web/tests/acceptance.
test("coder guard (real definition): writes in web/ but not in acceptance tests nor secrets files", () => {
  const zones = agentGuardArgs("coder", "guard-write-zone.mjs");
  assert.equal(run("guard-write-zone.mjs", zones, write("web/src/server/links/create-link.ts")).code, 0);
  assert.equal(run("guard-write-zone.mjs", zones, write("_project/slices/VS-001/reports/coder.md")).code, 0);
  assert.equal(run("guard-write-zone.mjs", zones, write("web/tests/acceptance/e2e/a.spec.ts")).code, 2);
  assert.equal(run("guard-write-zone.mjs", zones, write("web/.env.local")).code, 2);
  assert.equal(run("guard-write-zone.mjs", zones, write("AGENTS.md")).code, 2);
  assert.equal(run("guard-write-zone.mjs", zones, write(".github/workflows/ci.yml")).code, 2);
});

test("coder guard (real definition): everyday commands pass, npm install does not (D-015)", () => {
  const rules = agentGuardArgs("coder", "guard-bash-allowlist.mjs");
  for (const ok of [
    "cd web",
    "npm ci",
    "npm run lint",
    "npm run typecheck",
    "npm test",
    "npx vitest run src/server/links/short-code.test.ts",
    "npx playwright test tests/acceptance/e2e/admin.spec.ts",
    "npx drizzle-kit generate --name=create_links",
    "git commit -m \"feat(P-6): crea el enlace\"",
  ]) {
    assert.equal(run("guard-bash-allowlist.mjs", rules, bash(ok)).code, 0, ok);
  }
  for (const no of ["npm install zod", "npm i zod", "npx drizzle-kit push", "git push", "cd web && npm install"]) {
    assert.equal(run("guard-bash-allowlist.mjs", rules, bash(no)).code, 2, no);
  }
});

test("tester guard (real definition): hides web/src, shows its tests and test config", () => {
  const zones = agentGuardArgs("tester", "guard-read-zone.mjs");
  assert.equal(run("guard-read-zone.mjs", zones, read("web/src/server/links/create-link.ts")).code, 2);
  assert.equal(run("guard-read-zone.mjs", zones, search("web")).code, 2);
  for (const ok of [
    "web/tests/acceptance/e2e/a.spec.ts",
    "web/package.json",
    "web/vitest.config.mts",
    "web/playwright.config.ts",
    "web/.env.example",
    "_project/slices/VS-001/plan.md",
  ]) {
    assert.equal(run("guard-read-zone.mjs", zones, read(ok)).code, 0, ok);
  }
});

test("tester guard (real definition): writes only its tests, evidence and report", () => {
  const zones = agentGuardArgs("tester", "guard-write-zone.mjs");
  assert.equal(run("guard-write-zone.mjs", zones, write("web/tests/acceptance/e2e/a.spec.ts")).code, 0);
  assert.equal(run("guard-write-zone.mjs", zones, write("_project/slices/VS-001/evidence/lote-1.md")).code, 0);
  assert.equal(run("guard-write-zone.mjs", zones, write("_project/slices/VS-001/reports/tester.md")).code, 0);
  assert.equal(run("guard-write-zone.mjs", zones, write("web/src/app/page.tsx")).code, 2);
});

test("tester guard (real definition): runs tests, blocks options that write or load config", () => {
  const rules = agentGuardArgs("tester", "guard-bash-allowlist.mjs");
  for (const ok of [
    "cd web",
    "npx vitest run tests/acceptance/integration/create-link.test.ts",
    "npx playwright test tests/acceptance/e2e/admin.spec.ts",
    "npx tsc --noEmit",
    "npx eslint tests",
    "git log --oneline",
  ]) {
    assert.equal(run("guard-bash-allowlist.mjs", rules, bash(ok)).code, 0, ok);
  }
  for (const no of [
    "npx eslint tests --fix",
    "npx vitest run --config other.mts",
    "npx playwright test --update-snapshots",
    "npx playwright test -c other.ts",
    "npm run dev",
    "cat web/src/app/page.tsx",
  ]) {
    assert.equal(run("guard-bash-allowlist.mjs", rules, bash(no)).code, 2, no);
  }
});

// T-018 lote 2 (criterios CA-10 a CA-16, _project/mant/T-018/criterios.md).

test("bash allowlist (CA-10): forbidden options are checked only in what follows the allowed prefix", () => {
  const rules = ["tool --a", "tool --a --b", "!--a", "!--b", "!--c"];
  assert.equal(run("guard-bash-allowlist.mjs", rules, bash("tool --a x")).code, 0);
  assert.equal(run("guard-bash-allowlist.mjs", rules, bash("tool --a --b x")).code, 0);
  assert.ok(blocked(rules, "tool --a x --a=0"));
  assert.ok(blocked(rules, "tool --a --b --c"));
});

test("security guard (CA-11, CA-12): gitleaks keeps --redact and cannot show context, git diff cannot read any file", () => {
  const rules = agentGuardArgs("security", "guard-bash-allowlist.mjs");
  for (const ok of [
    "gitleaks git --redact --no-banner .",
    "gitleaks dir --redact --no-banner .",
    "gitleaks git --redact --no-banner --log-opts=main..HEAD .",
    "npm audit --omit=dev",
    "npm ls resend",
    "git diff main...HEAD --name-only",
  ]) {
    assert.equal(run("guard-bash-allowlist.mjs", rules, bash(ok)).code, 0, ok);
  }
  for (const no of [
    "gitleaks dir --redact --no-banner --redact=0 .",
    "gitleaks dir --redact --no-banner --redact .",
    "gitleaks dir --redact --no-banner -v .",
    "gitleaks dir --redact --no-banner --verbose .",
    "gitleaks git --redact --no-banner --log-opts=--output=x .",
    "gitleaks git --redact --no-banner --log-opts=main..HEAD --log-opts=--output=x .",
    "gitleaks dir --redact --no-banner --diagnostics=cpu .",
    "gitleaks dir --redact --no-banner --diagnostics-dir x .",
    "gitleaks dir --redact --no-banner --report-template x .",
    "gitleaks dir --redact --no-banner -i x .",
    "gitleaks dir --redact --no-banner --gitleaks-ignore-path x .",
    "git diff --no-index web/.env.local web/.env.example",
  ]) {
    assert.ok(blocked(rules, no), no);
  }
});

test("git diff --no-index (CA-12): blocked for every agent that may run git diff", () => {
  for (const agent of ["security", "reviewer", "breaker-code", "coder", "debugger"]) {
    const rules = agentGuardArgs(agent, "guard-bash-allowlist.mjs");
    assert.equal(run("guard-bash-allowlist.mjs", rules, bash("git diff main...HEAD --name-only")).code, 0, agent);
    assert.ok(blocked(rules, "git diff --no-index web/.env.local x"), agent);
  }
});

test("reviewer guard (CA-13): its tools run, options that execute, mutate in place or write are blocked", () => {
  const rules = agentGuardArgs("reviewer", "guard-bash-allowlist.mjs");
  for (const ok of [
    "npx -y jscpd@5.4.3 src --min-lines 10",
    "npx -y knip@6.53.0",
    'npx eslint src --rule "complexity: [error, 10]"',
    `${STRYKER} --timeoutMS 60000 --dryRunTimeoutMinutes 20`,
  ]) {
    assert.equal(run("guard-bash-allowlist.mjs", rules, bash(ok)).code, 0, ok);
  }
  for (const extra of [
    "-b npm",
    "--buildCommand npm",
    "--inPlace",
    "--plugins x",
    "--appendPlugins x",
    "--tempDirName x",
    "--incremental",
    "--incrementalFile x",
    "--reporters html",
  ]) {
    assert.ok(blocked(rules, `${STRYKER} ${extra}`), extra);
  }
  for (const no of [
    'npx eslint src --rule "complexity: [error, 10]" -f ./x.js',
    'npx eslint src --rule "complexity: [error, 10]" --format ./x.js',
    "npx -y knip@6.53.0 --reporter ./x.js",
    "npx -y knip@6.53.0 --preprocessor ./x.js",
    "npx -y jscpd@5.4.3 src --min-lines 10 --reporters html",
    "npx -y jscpd@5.4.3 src -r html",
  ]) {
    assert.ok(blocked(rules, no), no);
  }
});

test("breakers and tester (CA-14): test options that empty folders, write files or load code are blocked", () => {
  const user = agentGuardArgs("breaker-user", "guard-bash-allowlist.mjs");
  for (const opt of ["--output=src", "--reporter=./x.js", "--add-reporter=./x.js", "--last-failed-file=x"]) {
    assert.ok(blocked(user, `npx playwright test tests/breakers ${opt}`), `breaker-user ${opt}`);
  }
  const code = agentGuardArgs("breaker-code", "guard-bash-allowlist.mjs");
  for (const opt of ["--outputFile=x", "--reporter=./x.js", "--globalSetup=./x.ts", "--setupFiles=./x.ts"]) {
    assert.ok(blocked(code, `npx vitest run tests/breakers ${opt}`), `breaker-code ${opt}`);
  }
  const tester = agentGuardArgs("tester", "guard-bash-allowlist.mjs");
  for (const no of [
    "npx playwright test tests/acceptance --output=src",
    "npx playwright test tests/acceptance --add-reporter=./x.js",
    "npx playwright test tests/acceptance --last-failed-file=x",
    "npx vitest run tests/acceptance --outputFile=x",
    "npx vitest run tests/acceptance --globalSetup=./x.ts",
    "npx vitest run tests/acceptance --setupFiles=./x.ts",
  ]) {
    assert.ok(blocked(tester, no), `tester ${no}`);
  }
  for (const ok of ["npx playwright test tests/acceptance --reporter=dot", "npx vitest run tests/acceptance --reporter=verbose"]) {
    assert.equal(run("guard-bash-allowlist.mjs", tester, bash(ok)).code, 0, `tester ${ok}`);
  }
});

test("breaker-user and tester (CA-15): cannot read secrets files, can read .env.example", () => {
  for (const agent of ["breaker-user", "tester"]) {
    const zones = agentGuardArgs(agent, "guard-read-zone.mjs", (line) => line.includes("--direct-only"));
    for (const secret of ["web/.env.local", "web/.env.production", "web/.env.development"]) {
      assert.equal(run("guard-read-zone.mjs", zones, read(secret)).code, 2, `${agent} ${secret}`);
    }
    assert.equal(run("guard-read-zone.mjs", zones, read(".env.local")).code, 2, agent);
    assert.equal(run("guard-read-zone.mjs", zones, read("web/.env.example")).code, 0, agent);
    // --direct-only is what lets the agent search the whole project (T-018, REV-3).
    assert.equal(run("guard-read-zone.mjs", zones, search(".")).code, 0, agent);
    const withoutFlag = zones.filter((zone) => zone !== "--direct-only");
    assert.equal(run("guard-read-zone.mjs", withoutFlag, search(".")).code, 2, agent);
  }
});

test("settings.json (CA-16): denies reading local secrets files everywhere, never .env.example", () => {
  const deny = JSON.parse(readFileSync(path.join(PROJECT, ".claude", "settings.json"), "utf8")).permissions.deny;
  for (const rule of [
    "Read(/.env)",
    "Read(/.env.*)",
    "Read(/**/.env)",
    "Edit(/raw/**)",
    "Read(/**/.env.local)",
    "Read(/**/.env.production)",
    "Read(/**/.env.development)",
    "Read(//**/.env)", // T-021, CA-29
    "Read(//**/.env.local)",
    "Read(//**/.env.*.local)",
    "Read(//**/.env.production)",
    "Read(//**/.env.development)",
  ]) {
    assert.ok(deny.includes(rule), rule);
  }
  assert.ok(!deny.includes("Read(/**/.env.*)") && !deny.includes("Read(//**/.env.*)"), "no debe negar web/.env.example");
});

// T-018 ronda 2 (criterios CA-19 a CA-21).
const GIT_AGENTS = ["security", "reviewer", "breaker-code", "coder", "debugger"];

test("git paths (CA-19): git cannot reach files outside the project, everyday git still runs", () => {
  for (const agent of GIT_AGENTS) {
    const rules = agentGuardArgs(agent, "guard-bash-allowlist.mjs");
    for (const ok of [
      "git diff main...HEAD -- web/src",
      "git diff main..HEAD --name-only",
      "git log --oneline -5",
      'git diff main...HEAD -- ":(top)_project"', // the advice of the block message (T-021, CA-28)
      ...(agent === "coder" ? [] : ["git show HEAD:web/src/proxy.ts"]), // the coder has no git show
    ]) {
      assert.equal(run("guard-bash-allowlist.mjs", rules, bash(ok)).code, 0, `${agent} ${ok}`);
    }
    for (const no of [
      "git diff C:/Windows/win.ini web/.env.local",
      "git diff C:\\Windows\\win.ini web/.env.local",
      "git diff /etc/hosts web/.env.local",
      "git diff ~/x web/.env.local",
      "git diff ../SHORTAPP/web/.env.local web/.env.example",
      "git diff web/../../SHORTAPP/web/.env.local x",
      "git diff $HOME/x y",
    ]) {
      assert.ok(blocked(rules, no), `${agent} ${no}`);
    }
  }
});

test("gitleaks log level (CA-20): the security cannot raise the log level", () => {
  const rules = agentGuardArgs("security", "guard-bash-allowlist.mjs");
  for (const no of [
    "gitleaks dir --redact --no-banner --log-level=trace .",
    "gitleaks dir --redact --no-banner --log-level trace .",
    "gitleaks dir --redact --no-banner -l trace .",
    "gitleaks dir --redact --no-banner -ltrace .",
  ]) {
    assert.ok(blocked(rules, no), no);
  }
});

test("knip fixes and git --output (CA-21): blocked for the agents that may run them", () => {
  const reviewer = agentGuardArgs("reviewer", "guard-bash-allowlist.mjs");
  assert.ok(blocked(reviewer, "npx -y knip@6.53.0 --fix-type exports"));
  assert.ok(blocked(reviewer, "npx -y knip@6.53.0 --allow-remove-files"));
  for (const agent of ["breaker-code", "coder", "debugger"]) {
    const rules = agentGuardArgs(agent, "guard-bash-allowlist.mjs");
    assert.ok(blocked(rules, "git diff main...HEAD --output=web/src/a.ts"), agent);
  }
});

// T-021 (criterios CA-27 a CA-29, _project/mant/T-021/criterios.md).
test("coder git add/commit (CA-27): an ignored file cannot reach a commit nor the screen", () => {
  const rules = agentGuardArgs("coder", "guard-bash-allowlist.mjs");
  for (const ok of [
    "git add web/src",
    "git add -A",
    'git commit -m "feat(P-1): crea el enlace"',
    'git commit -m"feat(P-1): crea el enlace"',
    'git commit -am "fix: corrige el texto"',
    'npx vitest run -t "nombre"',
  ]) {
    assert.equal(run("guard-bash-allowlist.mjs", rules, bash(ok)).code, 0, ok);
  }
  for (const no of [
    "git add -f web/.env.local",
    "git add --force web/.env.local",
    "git add -vf web/.env.local",
    "git add --forc web/.env.local",
    "git add --fo web/.env.local",
    "git add --pathspec-from-file=web/.env.local",
    "git add --pathspec-from web/.env.local",
    "git commit -F web/.env.local",
    "git commit -Fweb/.env.local",
    "git commit -qF web/.env.local",
    "git commit --file=web/.env.local",
    "git commit --fil=web/.env.local",
    "git commit --pathspec-from-file web/.env.local",
  ]) {
    assert.ok(blocked(rules, no), no);
  }
});

test("git paths message (CA-28): advises a path form that git accepts", () => {
  const rules = agentGuardArgs("reviewer", "guard-bash-allowlist.mjs");
  const { code, stderr } = run("guard-bash-allowlist.mjs", rules, bash("git diff main...HEAD -- ../_project"));
  assert.equal(code, 2);
  assert.ok(stderr.includes('escribe ":(top)ruta" en vez de ../ruta'), stderr);
});

// T-021 ronda 2 (criterios CA-32 a CA-34).
test("git diff and .env files (CA-32): cannot show an ignored file from disk", () => {
  for (const agent of GIT_AGENTS) {
    const rules = agentGuardArgs(agent, "guard-bash-allowlist.mjs");
    for (const ok of ["git diff main...HEAD -- web/.env.example", "git diff main...HEAD -- web/src"]) {
      assert.equal(run("guard-bash-allowlist.mjs", rules, bash(ok)).code, 0, `${agent} ${ok}`);
    }
    for (const no of [
      "git diff HEAD:web/.env.example web/.env.local",
      "git diff HEAD:VERSION -- web/.env.local",
      'git diff HEAD:VERSION ":(top)web/.env.local"',
      "git diff HEAD:VERSION web/.ENV.LOCAL",
      "git diff HEAD:VERSION web/.env",
    ]) {
      assert.ok(blocked(rules, no), `${agent} ${no}`);
    }
  }
});

test("coder git commit template and git switch (CA-33, CA-34)", () => {
  const rules = agentGuardArgs("coder", "guard-bash-allowlist.mjs");
  for (const ok of [
    'npx vitest run -t "nombre"',
    'git commit -m "test: x"',
    'git commit -m"test: x"',
    "git switch main",
    "git switch -c feature/x",
  ]) {
    assert.equal(run("guard-bash-allowlist.mjs", rules, bash(ok)).code, 0, ok);
  }
  for (const no of [
    "git commit -t web/.env.local --cleanup=verbatim",
    "git commit -qt web/.env.local --allow-empty-message",
    "git commit --template web/.env.local --trailer Nota:x",
    "git commit --templ=web/.env.local --cleanup=verbatim",
    "git switch -f main",
    "git switch --force main",
    "git switch --forc main",
    "git switch --discard-changes main",
    "git switch --discard main",
  ]) {
    assert.ok(blocked(rules, no), no);
  }
});

test("every guard fails closed on unreadable input", () => {
  for (const hook of ["guard-write-zone.mjs", "guard-read-zone.mjs", "guard-bash-allowlist.mjs"]) {
    assert.equal(run(hook, ["src"], "esto no es JSON").code, 2, hook);
  }
});
