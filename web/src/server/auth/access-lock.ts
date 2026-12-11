import { sql } from "drizzle-orm";
import type { Db } from "@/db/client";

// Una sola clave para pedir y para comprobar códigos: así las dos cosas se esperan entre sí.
const ACCESS_LOCK_KEY = 20_261_211;

/**
 * Corre `fn` dentro de una transacción con el candado de acceso: de varias peticiones a la vez, pasa de a una.
 * El candado se suelta solo al terminar la transacción, también si `fn` lanza un error.
 * Dentro de `fn` toda consulta usa `tx`, nunca `db`: una consulta por `db` esperaría una conexión que no llega.
 */
export async function withAccessLock<T>(db: Db, fn: (tx: Db) => Promise<T>): Promise<T> {
  return db.transaction(async (tx) => {
    await tx.execute(sql`select pg_advisory_xact_lock(${ACCESS_LOCK_KEY})`);
    return fn(tx);
  });
}
