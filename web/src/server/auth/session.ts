import type { Db } from "@/db/client";

export async function createSession(
  db: Db,
  deps: { now: Date; hashSecret: string },
): Promise<{ token: string; expiresAt: Date }> {
  return { token: "", expiresAt: new Date(0) };
}
