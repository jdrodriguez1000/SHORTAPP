// T-018, DT-024: el grupo "pg" toma de web/.env.local solo DATABASE_URL (con parseEnv, sin cargar
// el resto del archivo en el proceso: las claves de Resend leen y mandan los códigos de acceso).
import { existsSync, readFileSync } from "node:fs";
import { parseEnv } from "node:util";

type Env = Record<string, string | undefined>;

export function loadDatabaseUrl(file: string, env: Env = process.env): void {
  if (env.DATABASE_URL || !existsSync(file)) return;
  const url = parseEnv(readFileSync(file, "utf8")).DATABASE_URL;
  if (url) env.DATABASE_URL = url;
}
