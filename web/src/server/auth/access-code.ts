import type { Db } from "@/db/client";

export function generateAccessCode(): string {
  return "";
}

export async function createAccessCode(
  db: Db,
  deps: { now: Date; hashSecret: string; generateCode?: () => string },
): Promise<{ id: number; code: string; expiresAt: Date }> {
  return { id: 0, code: "", expiresAt: new Date(0) };
}

export async function voidAccessCode(db: Db, id: number, now: Date): Promise<void> {}
