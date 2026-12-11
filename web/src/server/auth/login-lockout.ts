import { eq, isNotNull, lte, sql } from "drizzle-orm";
import type { Db } from "@/db/client";
import { loginLockout } from "@/db/schema";

const MAX_FAILED_ATTEMPTS = 5;
const LOCK_MS = 15 * 60 * 1000;
const ROW_ID = 1;
const CLEAR = { failedAttempts: 0, lockedUntil: null };

/** Dice si la entrada está bloqueada en `now`. Un bloqueo que ya terminó se borra y el conteo vuelve a 0 (A-008). */
export async function checkLockout(db: Db, now: Date): Promise<boolean> {
  await db.update(loginLockout).set(CLEAR).where(lte(loginLockout.lockedUntil, now));
  return (await db.$count(loginLockout, isNotNull(loginLockout.lockedUntil))) > 0;
}

/** Suma un código equivocado; al llegar a 5 bloquea la entrada durante 15 minutos. */
export async function registerFailedAttempt(db: Db, now: Date): Promise<"counted" | "locked"> {
  // La base hace la suma en una sola sentencia: de varios envíos a la vez no se pierde ninguno.
  const [{ failedAttempts }] = await db
    .insert(loginLockout)
    .values({ id: ROW_ID, failedAttempts: 1 })
    .onConflictDoUpdate({ target: loginLockout.id, set: { failedAttempts: sql`${loginLockout.failedAttempts} + 1` } })
    .returning({ failedAttempts: loginLockout.failedAttempts });
  if (failedAttempts < MAX_FAILED_ATTEMPTS) return "counted";

  const lockedUntil = new Date(now.getTime() + LOCK_MS);
  await db.update(loginLockout).set({ lockedUntil }).where(eq(loginLockout.id, ROW_ID));
  return "locked";
}

/** Vuelve el conteo a 0 y quita el bloqueo. */
export async function resetFailedAttempts(db: Db): Promise<void> {
  await db
    .insert(loginLockout)
    .values({ id: ROW_ID, ...CLEAR })
    .onConflictDoUpdate({ target: loginLockout.id, set: CLEAR });
}
