// Grupo "pg" de Vitest (plan VS-002 §5.8): pruebas contra un PostgreSQL real.
// En la CI, DATABASE_URL es el PostgreSQL 17 de servicio; en el portátil viene de .env.local
// (la rama `dev` de Neon, la misma que usan las E2E). Nunca contra una dirección publicada.
import { existsSync } from "node:fs";

if (!process.env.DATABASE_URL && existsSync(".env.local")) {
  process.loadEnvFile(".env.local");
}
if (!process.env.DATABASE_URL) {
  throw new Error("El grupo pg necesita DATABASE_URL (PostgreSQL real con las migraciones aplicadas).");
}
