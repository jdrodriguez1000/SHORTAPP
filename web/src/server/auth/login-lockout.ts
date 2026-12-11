import type { Db } from "@/db/client";

export async function checkLockout(db: Db, now: Date): Promise<boolean> {
  return false;
}

export async function registerFailedAttempt(db: Db, now: Date): Promise<"counted" | "locked"> {
  return "counted";
}

export async function resetFailedAttempts(db: Db): Promise<void> {}
