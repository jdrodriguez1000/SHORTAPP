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

// Reads the REAL arguments that an agent's definition passes to a guard hook, not a hand-written
// copy: if the agent's .md changes, these tests notice.
function agentGuardArgs(agent, hook) {
  const definition = readFileSync(path.join(PROJECT, ".claude", "agents", `${agent}.md`), "utf8");
  const line = definition.split(/\r?\n/).find((l) => l.includes(hook));
  assert.ok(line, `${agent}.md no usa ${hook}`);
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

test("every guard fails closed on unreadable input", () => {
  for (const hook of ["guard-write-zone.mjs", "guard-read-zone.mjs", "guard-bash-allowlist.mjs"]) {
    assert.equal(run(hook, ["src"], "esto no es JSON").code, 2, hook);
  }
});
