import type { Db } from "@/db/client";

export async function withAccessLock<T>(db: Db, fn: (tx: Db) => Promise<T>): Promise<T> {
  return fn(db);
}
