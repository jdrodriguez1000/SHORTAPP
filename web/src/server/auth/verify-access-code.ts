import { and, eq, gt, isNull } from "drizzle-orm";
import type { Db } from "@/db/client";
import { accessCodes } from "@/db/schema";
import { OUTER_BLANKS } from "./email";
import { hashSecret } from "./secret-hash";
import { createSession } from "./session";

const CODE_SHAPE = /^[0-9]{6}$/;

type Result =
  | { kind: "signedIn"; token: string; expiresAt: Date }
  | { kind: "invalidFormat" }
  | { kind: "invalidCode" };

/** Comprueba el código escrito; si es el pendiente y no ha vencido, lo gasta y abre una sesión. */
export async function verifyAccessCode(
  db: Db,
  input: unknown,
  deps: { now: Date; hashSecret: string },
): Promise<Result> {
  const typed = (input as { code?: unknown } | null)?.code;
  const code = typeof typed === "string" ? typed.replace(OUTER_BLANKS, "") : "";
  if (!CODE_SHAPE.test(code)) return { kind: "invalidFormat" };

  // Buscar y marcar como usado en una sola sentencia: de dos envíos a la vez, solo uno lo consigue.
  const used = await db
    .update(accessCodes)
    .set({ usedAt: deps.now })
    .where(
      and(
        eq(accessCodes.codeHash, hashSecret(code, deps.hashSecret)),
        isNull(accessCodes.usedAt),
        isNull(accessCodes.voidedAt),
        gt(accessCodes.expiresAt, deps.now),
      ),
    )
    .returning({ id: accessCodes.id });
  if (used.length === 0) return { kind: "invalidCode" };

  return { kind: "signedIn", ...(await createSession(db, deps)) };
}
