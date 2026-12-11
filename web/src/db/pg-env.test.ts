// T-018, DT-024 (criterio CA-17): el grupo "pg" solo necesita DATABASE_URL. Su preparación
// (tests/pg-env.setup.ts) no debe cargar el resto de web/.env.local: las claves de Resend leen
// y mandan los códigos de acceso. Se prueba con un archivo inventado, sin secretos reales.
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { loadDatabaseUrl } from "../../tests/pg-env";

const folder = mkdtempSync(path.join(tmpdir(), "pg-env-"));
const file = path.join(folder, ".env.local");
writeFileSync(
  file,
  'DATABASE_URL="postgres://inventada@localhost/db"\nRESEND_API_KEY=re_inventada\nRESEND_READ_API_KEY=re_inventada_2\n',
);

describe("loadDatabaseUrl", () => {
  it("toma del archivo solo DATABASE_URL", () => {
    const env: Record<string, string | undefined> = {};
    loadDatabaseUrl(file, env);
    expect(env).toEqual({ DATABASE_URL: "postgres://inventada@localhost/db" });
  });

  it("no toca nada si DATABASE_URL ya viene del entorno (la CI)", () => {
    const env: Record<string, string | undefined> = { DATABASE_URL: "postgres://ci@localhost/db" };
    loadDatabaseUrl(file, env);
    expect(env).toEqual({ DATABASE_URL: "postgres://ci@localhost/db" });
  });

  it("no hace nada si el archivo no existe", () => {
    const env: Record<string, string | undefined> = {};
    loadDatabaseUrl(path.join(folder, "no-existe"), env);
    expect(env).toEqual({});
  });
});
