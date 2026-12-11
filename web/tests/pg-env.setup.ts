// Grupo "pg" de Vitest (plan VS-002 §5.8): pruebas contra un PostgreSQL real.
// En la CI, DATABASE_URL es el PostgreSQL 17 de servicio; en el portátil viene de .env.local
// (la rama `dev` de Neon, la misma que usan las E2E). Nunca contra una dirección publicada.
// Del archivo solo se toma DATABASE_URL (T-018, DT-024).
import { loadDatabaseUrl } from "./pg-env";

loadDatabaseUrl(".env.local");
if (!process.env.DATABASE_URL) {
  throw new Error("El grupo pg necesita DATABASE_URL (PostgreSQL real con las migraciones aplicadas).");
}
