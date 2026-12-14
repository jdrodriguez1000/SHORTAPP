// env-breakers.test.mjs — proves env-breakers.sh with made-up files (no real secrets).
// Run from the project root:  node --test .claude/scripts/env-breakers.test.mjs
// Criteria CA-7 and CA-23 of _project/mant/T-018/criterios.md. Every made-up value carries the mark
// SECRETO, so "no value is printed" is checked by searching the output for it.

import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const SCRIPT = path.join(path.dirname(fileURLToPath(import.meta.url)), "env-breakers.sh");
const SOURCE_TEXT = [
  'AUTH_HASH_SECRET="SECRETO-hash"',
  "AUTHORIZED_EMAIL=SECRETO@example.com",
  'DATABASE_URL="postgres://SECRETO-old@host/db"',
  "RESEND_API_KEY=re_SECRETO_1",
  "export RESEND_READ_API_KEY=re_SECRETO_2",
  "# RESEND_OLD_KEY=re_SECRETO_commented",
  "#DATABASE_URL=postgres://SECRETO-commented@host/db",
  "## RESEND_TWICE=re_SECRETO_commented", // several "#" (T-021, CA-30)
  "# # DATABASE_URL=postgres://SECRETO-commented@host/db",
  'MULTILINE="first line SECRETO',
  'SECRETO-second-line"',
  "",
].join("\n");

function setup() {
  const folder = mkdtempSync(path.join(tmpdir(), "env-breakers-"));
  const source = path.join(folder, "source.env");
  const connection = path.join(folder, "connection.txt");
  writeFileSync(source, SOURCE_TEXT);
  writeFileSync(connection, "postgresql://SECRETO-new@neon/neondb?sslmode=require\n");
  return { folder, source, connection, target: path.join(folder, "target.env") };
}

function runScript(...args) {
  const result = spawnSync("bash", [SCRIPT, ...args], { encoding: "utf8" });
  return { code: result.status, output: result.stdout + result.stderr };
}

test("copies the file with only the new DATABASE_URL and no Resend keys, printing no values", () => {
  const f = setup();
  try {
    const { code, output } = runScript(f.source, f.target, f.connection);
    assert.equal(code, 0, output);
    const written = readFileSync(f.target, "utf8");
    assert.match(written, /^AUTH_HASH_SECRET="SECRETO-hash"$/m);
    assert.match(written, /^AUTHORIZED_EMAIL=/m);
    assert.match(written, /^DATABASE_URL=postgresql:\/\/SECRETO-new@neon\/neondb\?sslmode=require$/m);
    assert.doesNotMatch(written, /SECRETO-old/);
    assert.doesNotMatch(written, /RESEND_/, "ni las claves de Resend ni las comentadas");
    assert.doesNotMatch(written, /SECRETO-commented/, "tampoco un DATABASE_URL comentado");
    assert.doesNotMatch(output, /SECRETO/, "la salida no muestra ningún valor");
    for (const key of ["AUTH_HASH_SECRET", "AUTHORIZED_EMAIL", "DATABASE_URL", "MULTILINE"]) {
      assert.match(output, new RegExp(`^  ${key}$`, "m"), key);
    }
  } finally {
    rmSync(f.folder, { recursive: true, force: true });
  }
});

test("fails without writing anything on a wrong call", () => {
  const f = setup();
  try {
    assert.equal(runScript().code, 2, "sin argumentos");
    assert.equal(runScript(path.join(f.folder, "missing.env"), f.target, f.connection).code, 2, "falta el origen");
    assert.equal(runScript(f.source, f.target, path.join(f.folder, "missing.txt")).code, 2, "falta la conexión");
    writeFileSync(path.join(f.folder, "bad.txt"), "mysql://SECRETO@host/db\n");
    assert.equal(runScript(f.source, f.target, path.join(f.folder, "bad.txt")).code, 2, "no es postgres");
    assert.equal(existsSync(f.target), false, "no se escribió el destino");
    assert.equal(runScript(f.source, f.source, f.connection).code, 2, "mismo archivo");
    writeFileSync(f.target, "x");
    assert.equal(runScript(f.source, f.target, f.connection).code, 2, "el destino ya existe");
    assert.equal(readFileSync(f.target, "utf8"), "x", "el destino existente no cambia");
  } finally {
    rmSync(f.folder, { recursive: true, force: true });
  }
});
