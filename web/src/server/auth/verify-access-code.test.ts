import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import type { Db } from "@/db/client";
import { accessCodes, loginLockout, sessions } from "@/db/schema";
import { createTestDb } from "@/db/test-db";
import { hashSecret } from "./secret-hash";
import { verifyAccessCode } from "./verify-access-code";

const SECRET = "s".repeat(32);
const CREATED = new Date("2026-12-11T15:00:00.000Z");
const NOW = new Date("2026-12-11T15:01:00.000Z");
const EXPIRES = new Date("2026-12-11T15:10:00.000Z");
const SEVEN_DAYS_AFTER_NOW = new Date("2026-12-18T15:01:00.000Z");

describe("P-7: verifyAccessCode", () => {
  let db: Db;
  let close: () => Promise<void>;

  beforeAll(async () => {
    ({ db, close } = await createTestDb());
  });

  beforeEach(async () => {
    await db.delete(sessions);
    await db.delete(accessCodes);
    // Los códigos equivocados se suman en la base: sin esto, una prueba dejaría bloqueada la siguiente.
    await db.delete(loginLockout);
  });

  afterAll(async () => {
    await close();
  });

  // Deja en la base el código 012345; por defecto, pendiente hasta EXPIRES.
  async function saveCode(overrides: Partial<typeof accessCodes.$inferInsert> = {}) {
    const [row] = await db
      .insert(accessCodes)
      .values({ codeHash: hashSecret("012345", SECRET), createdAt: CREATED, expiresAt: EXPIRES, ...overrides })
      .returning();
    return row;
  }

  function verify(input: unknown, now: Date = NOW) {
    return verifyAccessCode(db, input, { now, hashSecret: SECRET });
  }

  // Tras un rechazo: ninguna sesión y la fila del código como estaba.
  async function expectNothingChanged(code: typeof accessCodes.$inferSelect) {
    expect(await db.select().from(sessions)).toStrictEqual([]);
    expect(await db.select().from(accessCodes)).toStrictEqual([code]);
  }

  it("TC-082: the pending code is marked as used and opens one session of 7 days", async () => {
    const code = await saveCode();

    const result = await verify({ code: "012345" });

    const opened = await db.select().from(sessions);
    expect(result).toStrictEqual({ kind: "signedIn", token: expect.any(String), expiresAt: SEVEN_DAYS_AFTER_NOW });
    expect(opened).toMatchObject([{ createdAt: NOW, expiresAt: SEVEN_DAYS_AFTER_NOW }]);
    expect(opened[0].tokenHash).toBe(hashSecret((result as { token: string }).token, SECRET));
    expect(await db.select().from(accessCodes)).toStrictEqual([{ ...code, usedAt: NOW }]);
  });

  it("P-7: spaces and tabs at both ends are removed before comparing", async () => {
    await saveCode();

    const result = await verify({ code: " \t012345\t " });

    expect(result.kind).toBe("signedIn");
  });

  it.each([
    ["a used code", { usedAt: CREATED }, NOW],
    ["a voided code", { voidedAt: CREATED }, NOW],
    ["a code at its exact expiry", {}, EXPIRES],
  ])("P-7: %s is invalid, opens no session and does not change", async (_name, state, now) => {
    const code = await saveCode(state);

    const result = await verify({ code: "012345" }, now);

    expect(result).toStrictEqual({ kind: "invalidCode" });
    await expectNothingChanged(code);
  });

  it("P-7: one millisecond before the expiry the code still works", async () => {
    await saveCode();

    const result = await verify({ code: "012345" }, new Date(EXPIRES.getTime() - 1));

    expect(result.kind).toBe("signedIn");
  });

  it("TC-083: a different code is invalid and leaves the pending one as it was", async () => {
    const code = await saveCode();

    const result = await verify({ code: "012346" });

    expect(result).toStrictEqual({ kind: "invalidCode" });
    await expectNothingChanged(code);
  });

  it.each([
    ["5 digits", { code: "01234" }],
    ["7 digits", { code: "0123456" }],
    ["a letter", { code: "01234a" }],
    ["a space in the middle", { code: "012 345" }],
    ["a line break at the end", { code: "012345\n" }],
    ["only spaces and tabs", { code: " \t " }],
    ["a number instead of text", { code: 123456 }],
    ["no code field", {}],
    ["a body that is null", null],
    ["a body that is a text", "012345"],
  ])("TC-087: %s has an invalid format and changes nothing", async (_name, input) => {
    const code = await saveCode();

    const result = await verify(input);

    expect(result).toStrictEqual({ kind: "invalidFormat" });
    await expectNothingChanged(code);
  });

  // PGlite atiende en serie: prueba la regla (una sola sentencia marca el código), no la carrera real.
  it("P-7: the same code sent twice at once opens only one session", async () => {
    await saveCode();

    const results = await Promise.all([verify({ code: "012345" }), verify({ code: "012345" })]);

    expect(results.map((result) => result.kind).sort()).toStrictEqual(["invalidCode", "signedIn"]);
    expect(await db.select().from(sessions)).toHaveLength(1);
  });
});
