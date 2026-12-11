import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import type { Db } from "@/db/client";
import { accessCodes } from "@/db/schema";
import { createTestDb } from "@/db/test-db";
import { createAccessCode, generateAccessCode, voidAccessCode } from "./access-code";
import { hashSecret } from "./secret-hash";

// El azar falso: la prueba decide qué número "sale".
const randomInt = vi.hoisted(() => vi.fn());
vi.mock("node:crypto", async (importOriginal) => ({ ...(await importOriginal<object>()), randomInt }));

const SECRET = "s".repeat(32);
const NOW = new Date("2026-12-10T15:00:00.000Z");
const TEN_MINUTES_LATER = new Date("2026-12-10T15:10:00.000Z");
const ONE_MINUTE_LATER = new Date("2026-12-10T15:01:00.000Z");

function create(db: Db, code: string, now: Date = NOW) {
  return createAccessCode(db, { now, hashSecret: SECRET, generateCode: () => code });
}

// Una fila puesta a mano, para dejar la tabla en un estado que createAccessCode no produce.
async function insertRow(db: Db, overrides: Partial<typeof accessCodes.$inferInsert> = {}) {
  const [row] = await db
    .insert(accessCodes)
    .values({ codeHash: "a".repeat(64), createdAt: NOW, expiresAt: TEN_MINUTES_LATER, ...overrides })
    .returning();
  return row;
}

async function rowsById(db: Db) {
  const rows = await db.select().from(accessCodes);
  return rows.sort((a, b) => a.id - b.id);
}

describe("P-2: generateAccessCode", () => {
  it("P-2: gives 6 digits, keeping the leading zero", () => {
    randomInt.mockReturnValueOnce(12345);

    const code = generateAccessCode();

    expect(code).toBe("012345");
    expect(randomInt).toHaveBeenLastCalledWith(0, 1_000_000);
  });
});

describe("P-2: access codes in the database", () => {
  let db: Db;
  let close: () => Promise<void>;

  beforeAll(async () => {
    ({ db, close } = await createTestDb());
  });

  beforeEach(async () => {
    await db.delete(accessCodes);
  });

  afterAll(async () => {
    await close();
  });

  it("P-2: createAccessCode saves one pending code that expires 10 minutes after now", async () => {
    const result = await create(db, "583927");

    const saved = await rowsById(db);
    expect(saved).toHaveLength(1);
    expect(saved[0]).toStrictEqual({
      id: saved[0].id,
      codeHash: hashSecret("583927", SECRET),
      createdAt: NOW,
      expiresAt: TEN_MINUTES_LATER,
      usedAt: null,
      voidedAt: null,
    });
    expect(result).toStrictEqual({ id: saved[0].id, code: "583927", expiresAt: TEN_MINUTES_LATER });
  });

  it("TC-073: no column of any row contains the code", async () => {
    await create(db, "583927");

    const saved = await rowsById(db);

    expect(saved).toHaveLength(1);
    expect(JSON.stringify(saved)).not.toContain("583927");
  });

  it("P-2: without generateCode, createAccessCode uses generateAccessCode", async () => {
    randomInt.mockReturnValueOnce(12345);

    const result = await createAccessCode(db, { now: NOW, hashSecret: SECRET });

    expect(result.code).toBe("012345");
    expect(await rowsById(db)).toMatchObject([{ codeHash: hashSecret("012345", SECRET) }]);
  });

  it("P-2: a new code voids the pending one (C-016)", async () => {
    await create(db, "111111");

    await create(db, "222222", ONE_MINUTE_LATER);

    expect(await rowsById(db)).toMatchObject([
      { codeHash: hashSecret("111111", SECRET), voidedAt: ONE_MINUTE_LATER },
      { codeHash: hashSecret("222222", SECRET), voidedAt: null },
    ]);
  });

  it.each([
    ["a used code", { usedAt: NOW }, null],
    ["an already voided code", { voidedAt: NOW }, NOW],
    ["a code that expires exactly now", { expiresAt: ONE_MINUTE_LATER }, null],
  ])("P-2: a new code leaves %s as it was", async (_name, state, voidedAt) => {
    const old = await insertRow(db, state);

    await create(db, "222222", ONE_MINUTE_LATER);

    const saved = await rowsById(db);
    expect(saved).toHaveLength(2);
    expect(saved[0]).toStrictEqual({ ...old, voidedAt });
  });

  it("P-2: voidAccessCode voids only the code with that id", async () => {
    const first = await insertRow(db);
    const second = await insertRow(db, { codeHash: "b".repeat(64) });

    await voidAccessCode(db, first.id, ONE_MINUTE_LATER);

    expect(await rowsById(db)).toStrictEqual([{ ...first, voidedAt: ONE_MINUTE_LATER }, second]);
  });
});
