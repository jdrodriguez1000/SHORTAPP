import { randomInt } from "node:crypto";
import { and, eq, gt, isNull } from "drizzle-orm";
import type { Db } from "@/db/client";
import { accessCodes } from "@/db/schema";
import { hashSecret } from "./secret-hash";

const CODE_LIFETIME_MS = 10 * 60 * 1000;

/** Un código de 6 números al azar; puede empezar por cero. */
export function generateAccessCode(): string {
  return String(randomInt(0, 1_000_000)).padStart(6, "0");
}

/**
 * Crea un código que vence a los 10 minutos y guarda solo su huella.
 * Los códigos pendientes quedan anulados: solo vale el último (C-016).
 */
export async function createAccessCode(
  db: Db,
  deps: { now: Date; hashSecret: string; generateCode?: () => string },
): Promise<{ id: number; code: string; expiresAt: Date }> {
  const code = (deps.generateCode ?? generateAccessCode)();
  const expiresAt = new Date(deps.now.getTime() + CODE_LIFETIME_MS);

  // Anular y guardar van juntos: o pasan las dos cosas, o ninguna.
  return db.transaction(async (tx) => {
    await tx
      .update(accessCodes)
      .set({ voidedAt: deps.now })
      .where(and(isNull(accessCodes.usedAt), isNull(accessCodes.voidedAt), gt(accessCodes.expiresAt, deps.now)));
    const [saved] = await tx
      .insert(accessCodes)
      .values({ codeHash: hashSecret(code, deps.hashSecret), createdAt: deps.now, expiresAt })
      .returning({ id: accessCodes.id });
    return { id: saved.id, code, expiresAt };
  });
}

/** Anula un código para que ya no sirva. */
export async function voidAccessCode(db: Db, id: number, now: Date): Promise<void> {
  await db.update(accessCodes).set({ voidedAt: now }).where(eq(accessCodes.id, id));
}
