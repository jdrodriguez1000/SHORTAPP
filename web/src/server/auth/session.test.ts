import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import type { Db } from "@/db/client";
import { sessions } from "@/db/schema";
import { createTestDb } from "@/db/test-db";
import { hashSecret } from "./secret-hash";
import { createSession, findValidSession } from "./session";

const SECRET = "s".repeat(32);
const NOW = new Date("2026-12-10T15:00:00.000Z");
const SEVEN_DAYS_LATER = new Date("2026-12-17T15:00:00.000Z");

describe("P-2: createSession", () => {
  let db: Db;
  let close: () => Promise<void>;

  beforeAll(async () => {
    ({ db, close } = await createTestDb());
  });

  beforeEach(async () => {
    await db.delete(sessions);
  });

  afterAll(async () => {
    await close();
  });

  it("P-2: returns a 43 character token and saves its hash, expiring 7 days after now", async () => {
    const result = await createSession(db, { now: NOW, hashSecret: SECRET });

    expect(result.token).toMatch(/^[A-Za-z0-9_-]{43}$/);
    expect(result.expiresAt).toStrictEqual(SEVEN_DAYS_LATER);
    const saved = await db.select().from(sessions);
    expect(saved).toStrictEqual([
      { id: saved[0]?.id, tokenHash: hashSecret(result.token, SECRET), createdAt: NOW, expiresAt: SEVEN_DAYS_LATER },
    ]);
  });

  it("TC-094: no column of any row contains the token", async () => {
    const { token } = await createSession(db, { now: NOW, hashSecret: SECRET });

    const saved = await db.select().from(sessions);

    expect(saved).toHaveLength(1);
    expect(JSON.stringify(saved).includes(token)).toBe(false);
  });

  it("P-2: each session gets a different token", async () => {
    const first = await createSession(db, { now: NOW, hashSecret: SECRET });

    const second = await createSession(db, { now: NOW, hashSecret: SECRET });

    expect(second.token).not.toBe(first.token);
    expect(await db.select().from(sessions)).toHaveLength(2);
  });
});

describe("P-8: findValidSession", () => {
  let db: Db;
  let close: () => Promise<void>;

  beforeAll(async () => {
    ({ db, close } = await createTestDb());
  });

  beforeEach(async () => {
    await db.delete(sessions);
  });

  afterAll(async () => {
    await close();
  });

  const LAST_VALID_MS = new Date(SEVEN_DAYS_LATER.getTime() - 1);

  it("TC-092: a session is valid until 1 ms before it expires, and looking it up changes nothing", async () => {
    const { token } = await createSession(db, { now: NOW, hashSecret: SECRET });
    const before = await db.select().from(sessions);

    const valid = await findValidSession(db, token, { now: LAST_VALID_MS, hashSecret: SECRET });

    expect(valid).toBe(true);
    expect(await db.select().from(sessions)).toStrictEqual(before);
  });

  it("TC-092: at the exact expiry instant the session is no longer valid", async () => {
    const { token } = await createSession(db, { now: NOW, hashSecret: SECRET });

    expect(await findValidSession(db, token, { now: SEVEN_DAYS_LATER, hashSecret: SECRET })).toBe(false);
  });

  it.each([
    ["no token", undefined],
    ["an empty token", ""],
    ["an invented token", "A".repeat(43)],
  ])("TC-080: %s is not a session", async (_name, token) => {
    await createSession(db, { now: NOW, hashSecret: SECRET });

    expect(await findValidSession(db, token, { now: NOW, hashSecret: SECRET })).toBe(false);
  });

  it.each([
    ["missing", undefined],
    ["31 characters long", "s".repeat(31)],
  ])("TC-079: with the secret %s there is no valid session (fails closed)", async (_name, secret) => {
    const { token } = await createSession(db, { now: NOW, hashSecret: secret ?? SECRET });

    expect(await findValidSession(db, token, { now: NOW, hashSecret: secret })).toBe(false);
  });
});
