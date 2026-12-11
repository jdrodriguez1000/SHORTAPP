import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import { afterAll, expect, test } from "vitest";
import type { Db } from "@/db/client";
import * as schema from "@/db/schema";
import { withAccessLock } from "./access-lock";

// Contra un PostgreSQL real: PGlite atiende de a una consulta y nunca mostraría dos a la vez.
const openPool = () =>
  new Pool({ connectionString: process.env.DATABASE_URL, max: 2, connectionTimeoutMillis: 20_000 });
const pool = openPool();
const otherPool = openPool();
const db = drizzle({ client: pool, schema }) as unknown as Db;
const otherDb = drizzle({ client: otherPool, schema }) as unknown as Db;

afterAll(async () => {
  await pool.end();
  await otherPool.end();
});

const sleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

test("P-11: two locked tasks launched at once never overlap", async () => {
  const events: string[] = [];
  const task = () =>
    withAccessLock(db, async () => {
      events.push("start");
      await sleep(300);
      events.push("end");
    });

  await Promise.all([task(), task()]);

  expect(events).toEqual(["start", "end", "start", "end"]);
});

test("P-11: an error inside the task is propagated and releases the lock", async () => {
  const failing = withAccessLock(db, async () => {
    throw new Error("BOOM");
  });

  await expect(failing).rejects.toThrow("BOOM");
  // Desde otra conexión: la misma podría volver a tomar un candado que quedó puesto.
  await expect(withAccessLock(otherDb, async () => "next")).resolves.toBe("next");
});
