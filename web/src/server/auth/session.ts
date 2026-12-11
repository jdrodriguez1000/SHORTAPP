import { randomBytes } from "node:crypto";
import { and, eq, gt } from "drizzle-orm";
import type { Db } from "@/db/client";
import { sessions } from "@/db/schema";
import { MIN_SECRET_LENGTH } from "./request-access-code-handler";
import { hashSecret } from "./secret-hash";

const SESSION_LIFETIME_MS = 7 * 24 * 60 * 60 * 1000;

/**
 * Abre una sesión de 7 días. Devuelve el token (irá en la cookie del navegador)
 * y guarda solo su huella (C-019).
 */
export async function createSession(
  db: Db,
  deps: { now: Date; hashSecret: string },
): Promise<{ token: string; expiresAt: Date }> {
  const token = randomBytes(32).toString("base64url");
  const expiresAt = new Date(deps.now.getTime() + SESSION_LIFETIME_MS);

  await db.insert(sessions).values({ tokenHash: hashSecret(token, deps.hashSecret), createdAt: deps.now, expiresAt });
  return { token, expiresAt };
}

/**
 * Dice si el token de la cookie es de una sesión que no ha vencido. Solo consulta: usar el panel
 * no alarga la sesión. Sin token o sin un secreto suficiente no hay sesión (falla cerrado).
 */
export async function findValidSession(
  db: Db,
  token: string | undefined,
  deps: { now: Date; hashSecret: string | undefined },
): Promise<boolean> {
  const secret = deps.hashSecret ?? "";
  if (!token || secret.length < MIN_SECRET_LENGTH) return false;

  const found = await db
    .select({ id: sessions.id })
    .from(sessions)
    .where(and(eq(sessions.tokenHash, hashSecret(token, secret)), gt(sessions.expiresAt, deps.now)))
    .limit(1);
  return found.length > 0;
}
