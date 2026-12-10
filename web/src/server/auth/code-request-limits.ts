import { gt, gte } from "drizzle-orm";
import type { Db } from "@/db/client";
import { accessCodeRequests } from "@/db/schema";

const MINUTE_MS = 60 * 1000;
const HOUR_MS = 60 * MINUTE_MS;
const MAX_PER_HOUR = 10;
const MAX_PER_DAY = 20;

type CodeRequestLimit = "DAILY_CODE_LIMIT" | "HOURLY_CODE_LIMIT" | "CODE_REQUEST_TOO_SOON";

/**
 * Dice qué límite de envíos está alcanzado en `now`, o null si se puede pedir otro código (C-020).
 * Se revisa primero el de espera más larga. El día es el del cupo de Resend: empieza a las 00:00 UTC.
 */
export async function checkCodeRequestLimits(db: Db, now: Date): Promise<CodeRequestLimit | null> {
  const { requestedAt } = accessCodeRequests;
  const startOfUtcDay = new Date(new Date(now).setUTCHours(0, 0, 0, 0));
  const ago = (ms: number) => new Date(now.getTime() - ms);

  if ((await db.$count(accessCodeRequests, gte(requestedAt, startOfUtcDay))) >= MAX_PER_DAY) return "DAILY_CODE_LIMIT";
  if ((await db.$count(accessCodeRequests, gt(requestedAt, ago(HOUR_MS)))) >= MAX_PER_HOUR) return "HOURLY_CODE_LIMIT";
  if ((await db.$count(accessCodeRequests, gt(requestedAt, ago(MINUTE_MS)))) > 0) return "CODE_REQUEST_TOO_SOON";
  return null;
}

/** Anota un pedido aceptado; los rechazados y los de envío fallido no se anotan. */
export async function recordCodeRequest(db: Db, now: Date): Promise<void> {
  await db.insert(accessCodeRequests).values({ requestedAt: now });
}
