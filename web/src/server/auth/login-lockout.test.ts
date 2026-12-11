import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import type { Db } from "@/db/client";
import { loginLockout } from "@/db/schema";
import { createTestDb } from "@/db/test-db";
import { checkLockout, registerFailedAttempt, resetFailedAttempts } from "./login-lockout";

const NOW = new Date("2027-03-01T15:00:00.000Z");
const LOCKED_UNTIL = new Date(NOW.getTime() + 900_000);

describe("P-9: login lockout", () => {
  let db: Db;
  let close: () => Promise<void>;

  beforeAll(async () => {
    ({ db, close } = await createTestDb());
  });

  beforeEach(async () => {
    await db.delete(loginLockout);
  });

  afterAll(async () => {
    await close();
  });

  const readRows = () => db.select().from(loginLockout);

  async function failTimes(times: number) {
    const results = [];
    for (let i = 0; i < times; i += 1) results.push(await registerFailedAttempt(db, NOW));
    return results;
  }

  it("P-9: 4 wrong codes are counted and do not lock", async () => {
    const results = await failTimes(4);

    expect(results).toStrictEqual(["counted", "counted", "counted", "counted"]);
    expect(await checkLockout(db, NOW)).toBe(false);
    expect(await readRows()).toStrictEqual([{ id: 1, failedAttempts: 4, lockedUntil: null }]);
  });

  it("P-9: the 5th wrong code locks until 900 000 ms later", async () => {
    await failTimes(4);

    const fifth = await registerFailedAttempt(db, NOW);

    expect(fifth).toBe("locked");
    expect(await readRows()).toStrictEqual([{ id: 1, failedAttempts: 5, lockedUntil: LOCKED_UNTIL }]);
  });

  it("P-9: 1 ms before locked_until it is still locked and nothing changes", async () => {
    await failTimes(5);

    const locked = await checkLockout(db, new Date(LOCKED_UNTIL.getTime() - 1));

    expect(locked).toBe(true);
    expect(await readRows()).toStrictEqual([{ id: 1, failedAttempts: 5, lockedUntil: LOCKED_UNTIL }]);
  });

  it("P-9: at locked_until it is free and the count is back to 0", async () => {
    await failTimes(5);

    const locked = await checkLockout(db, LOCKED_UNTIL);

    expect(locked).toBe(false);
    expect(await readRows()).toStrictEqual([{ id: 1, failedAttempts: 0, lockedUntil: null }]);
  });

  it.each([
    ["there is no row yet", 0],
    ["it is locked", 5],
  ])("P-9: resetFailedAttempts leaves the count in 0 and no lock when %s", async (_name, previous) => {
    await failTimes(previous);

    await resetFailedAttempts(db);

    expect(await readRows()).toStrictEqual([{ id: 1, failedAttempts: 0, lockedUntil: null }]);
  });
});
