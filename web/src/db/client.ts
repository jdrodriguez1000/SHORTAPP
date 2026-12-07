import { attachDatabasePool } from "@vercel/functions";
import { drizzle } from "drizzle-orm/node-postgres";
import type { PgDatabase, PgQueryResultHKT } from "drizzle-orm/pg-core";
import { Pool } from "pg";
import * as schema from "./schema";

// Tipo común de la base real (node-postgres) y la de pruebas (PGlite).
export type Db = PgDatabase<PgQueryResultHKT, typeof schema>;

let db: Db | undefined;

// La base real: un solo grupo de conexiones (Pool) para toda la app, creado la primera vez.
export function getDb(): Db {
  if (!db) {
    const connectionString = process.env.DATABASE_URL;
    if (!connectionString) {
      throw new Error("DATABASE_URL_MISSING");
    }
    const pool = new Pool({ connectionString });
    // En Vercel, cierra las conexiones que quedan libres antes de que la función se suspenda.
    attachDatabasePool(pool);
    db = drizzle({ client: pool, schema });
  }
  return db;
}
