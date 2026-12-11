import { randomBytes } from "node:crypto";
import type { Db } from "@/db/client";
import { sessions } from "@/db/schema";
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

export async function findValidSession(
  db: Db,
  token: string | undefined,
  deps: { now: Date; hashSecret: string | undefined },
): Promise<boolean> {
  return false;
}
