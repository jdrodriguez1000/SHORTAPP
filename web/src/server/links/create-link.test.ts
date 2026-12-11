import { afterEach, beforeEach, describe, expect, it } from "vitest";
import type { Db } from "@/db/client";
import { links } from "@/db/schema";
import { createTestDb } from "@/db/test-db";
import { createLink } from "./create-link";

const FIXED_NOW = new Date("2026-12-07T15:00:00.000Z");
const INPUT = { longUrl: "https://ejemplo.com/articulo", description: "Artículo de ejemplo" };

describe("P-6: createLink", () => {
  let db: Db;
  let close: () => Promise<void>;

  beforeEach(async () => {
    ({ db, close } = await createTestDb());
  });

  afterEach(async () => {
    await close();
  });

  it("CA-3: saves an active link with createdAt = updatedAt = now()", async () => {
    const result = await createLink(db, INPUT, { now: () => FIXED_NOW, generateCode: () => "aB3xY9" });

    const saved = await db.select().from(links);
    expect(saved).toHaveLength(1);
    expect(result).toStrictEqual({ kind: "created", link: saved[0] });
    expect(saved[0]).toMatchObject({
      shortCode: "aB3xY9",
      longUrl: INPUT.longUrl,
      normalizedUrl: INPUT.longUrl,
      description: INPUT.description,
      isActive: true,
      createdAt: FIXED_NOW,
      updatedAt: FIXED_NOW,
    });
  });

  it("P-6: now() is read once, so createdAt and updatedAt are the same instant", async () => {
    let tick = 0;
    const now = () => new Date(FIXED_NOW.getTime() + 1000 * tick++);

    const result = await createLink(db, INPUT, { now, generateCode: () => "aB3xY9" });

    expect(result).toMatchObject({ kind: "created", link: { createdAt: FIXED_NOW, updatedAt: FIXED_NOW } });
  });

  it("TC-035: a generated code that already exists is replaced by a new one", async () => {
    await createLink(db, INPUT, { now: () => FIXED_NOW, generateCode: () => "aB3xY9" });
    const codes = ["aB3xY9", "Zz9Yy8"];

    const result = await createLink(
      db,
      { longUrl: "https://ejemplo.com/otro", description: "Otro" },
      { now: () => FIXED_NOW, generateCode: () => codes.shift() ?? "" },
    );

    expect(result).toMatchObject({ kind: "created", link: { shortCode: "Zz9Yy8" } });
  });

  it("DT-015: only a repeated address is a duplicate; a repeated short code is an error", async () => {
    // Los dos a la vez: ambos revisan el código antes de que el otro lo guarde.
    const deps = { now: () => FIXED_NOW, generateCode: () => "aB3xY9" };

    const results = await Promise.allSettled([
      createLink(db, INPUT, deps),
      createLink(db, { longUrl: "https://ejemplo.com/otro", description: "Otro" }, deps),
    ]);

    expect(results.map((result) => result.status)).toStrictEqual(["fulfilled", "rejected"]);
    expect(await db.select().from(links)).toHaveLength(1);
  });

  it.each(["https:///ejemplo.com/a", "https://ejemplo.com\\a", "https://ejemplo%2Ecom/a", "https:///EJEMPLO.COM/a"])(
    "R1-1: %s is a duplicate of https://ejemplo.com/a and nothing else is saved",
    async (variant) => {
      const deps = { now: () => FIXED_NOW, generateCode: () => "aB3xY9" };
      await createLink(db, { longUrl: "https://ejemplo.com/a", description: "Uno" }, deps);

      const result = await createLink(db, { longUrl: variant, description: "Dos" }, { ...deps, generateCode: () => "Zz9Yy8" });

      expect(result).toStrictEqual({ kind: "duplicate" });
      expect(await db.select().from(links)).toHaveLength(1);
    },
  );
});
