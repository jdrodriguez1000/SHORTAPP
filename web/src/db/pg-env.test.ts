// T-018, DT-024 (criterio CA-17): el grupo "pg" solo necesita DATABASE_URL. Su preparación
// (tests/pg-env.setup.ts) no debe cargar el resto de web/.env.local: las claves de Resend leen
// y mandan los códigos de acceso. Se prueba con un archivo inventado, sin secretos reales.
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { loadDatabaseUrl } from "../../tests/pg-env";

const folder = mkdtempSync(path.join(tmpdir(), "pg-env-"));
const file = path.join(folder, ".env.local");
writeFileSync(
  file,
  'DATABASE_URL="postgres://inventada@localhost/db"\nRESEND_API_KEY=re_inventada\nRESEND_READ_API_KEY=re_inventada_2\n',
);

afterAll(() => rmSync(folder, { recursive: true, force: true }));

describe("loadDatabaseUrl", () => {
  it("takes only DATABASE_URL from the file", () => {
    const env: Record<string, string | undefined> = {};
    loadDatabaseUrl(file, env);
    expect(env).toEqual({ DATABASE_URL: "postgres://inventada@localhost/db" });
  });

  it("changes nothing if DATABASE_URL is already set (CI)", () => {
    const env: Record<string, string | undefined> = { DATABASE_URL: "postgres://ci@localhost/db" };
    loadDatabaseUrl(file, env);
    expect(env).toEqual({ DATABASE_URL: "postgres://ci@localhost/db" });
  });

  it("does nothing if the file does not exist", () => {
    const env: Record<string, string | undefined> = {};
    loadDatabaseUrl(path.join(folder, "no-existe"), env);
    expect(env).toEqual({});
  });

  it("does not create DATABASE_URL if the file lacks it", () => {
    const withoutUrl = path.join(folder, "without-url.env");
    writeFileSync(withoutUrl, "RESEND_API_KEY=re_inventada\n");
    const env: Record<string, string | undefined> = {};
    loadDatabaseUrl(withoutUrl, env);
    // toEqual({}) would ignore a key set to undefined: check the key itself.
    expect("DATABASE_URL" in env).toBe(false);
  });
});
