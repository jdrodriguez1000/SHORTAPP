import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from "vitest";
import type { Db } from "./client";
import { links, sessions } from "./schema";
import { createTestDb } from "./test-db";

// Un enlace de ejemplo con todos los campos obligatorios.
function sampleLink(overrides: Partial<typeof links.$inferInsert> = {}) {
  const createdAt = new Date("2026-12-07T15:00:00.000Z");
  return {
    shortCode: "aB3xY9",
    longUrl: "https://ejemplo.com/articulo",
    normalizedUrl: "https://ejemplo.com/articulo",
    description: "Artículo de ejemplo",
    createdAt,
    updatedAt: createdAt,
    ...overrides,
  };
}

describe("P-5: links table", () => {
  let db: Db;
  let close: () => Promise<void>;

  beforeEach(async () => {
    ({ db, close } = await createTestDb());
  });

  afterEach(async () => {
    await close();
  });

  it("P-5: two links with the same shortCode are rejected by links_short_code_unique", async () => {
    await db.insert(links).values(sampleLink());

    const insertRepeated = db.insert(links).values(
      sampleLink({
        longUrl: "https://ejemplo.com/otro",
        normalizedUrl: "https://ejemplo.com/otro",
      }),
    );

    await expect(insertRepeated).rejects.toMatchObject({
      cause: { constraint: "links_short_code_unique" },
    });
    expect(await db.select().from(links)).toHaveLength(1);
  });

  it("P-5: two links with the same normalizedUrl are rejected by links_normalized_url_unique", async () => {
    await db.insert(links).values(sampleLink());

    const insertRepeated = db.insert(links).values(sampleLink({ shortCode: "Zz9Kq2" }));

    await expect(insertRepeated).rejects.toMatchObject({
      cause: { constraint: "links_normalized_url_unique" },
    });
    expect(await db.select().from(links)).toHaveLength(1);
  });

  it("P-5: a link inserted without isActive is active", async () => {
    await db.insert(links).values(sampleLink());

    const [saved] = await db.select().from(links);

    expect(saved.isActive).toBe(true);
  });
});

describe("P-2: sessions table", () => {
  let db: Db;
  let close: () => Promise<void>;

  beforeAll(async () => {
    ({ db, close } = await createTestDb());
  });

  afterAll(async () => {
    await close();
  });

  it("P-2: two sessions with the same tokenHash are rejected by sessions_token_hash_unique", async () => {
    const session = {
      tokenHash: "a".repeat(64),
      createdAt: new Date("2026-12-10T15:00:00.000Z"),
      expiresAt: new Date("2026-12-17T15:00:00.000Z"),
    };
    await db.insert(sessions).values(session);

    const insertRepeated = db.insert(sessions).values(session);

    await expect(insertRepeated).rejects.toMatchObject({
      cause: { constraint: "sessions_token_hash_unique" },
    });
    expect(await db.select().from(sessions)).toHaveLength(1);
  });
});
