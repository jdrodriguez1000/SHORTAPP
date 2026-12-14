import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import type { Db } from "@/db/client";
import { links } from "@/db/schema";
import { createTestDb } from "@/db/test-db";
import { listLinks, PAGE_SIZE, parsePage } from "./list-links";

const BASE = new Date("2026-12-01T10:00:00.000Z");
const minutesAfter = (minutes: number) => new Date(BASE.getTime() + minutes * 60_000);

describe("P-1: parsePage", () => {
  it("P-1: the page size is 10", () => {
    expect(PAGE_SIZE).toBe(10);
  });

  const cases: [string, string[], number][] = [
    ["TC-118", ["2"], 2],
    ["TC-118", ["15"], 15],
    ["TC-118", [], 1],
    ["TC-118", ["0"], 1],
    ["TC-118", ["-1"], 1],
    ["TC-119", ["02"], 1],
    ["TC-118", ["1.5"], 1],
    ["TC-119", [" 2"], 1],
    ["TC-119", ["2 "], 1],
    ["TC-119", ["+2"], 1],
    ["TC-118", ["abc"], 1],
    ["TC-118", [""], 1],
    ["TC-119", ["2", "3"], 1],
    ["TC-119", ["２"], 1],
  ];
  for (const [tc, values, expected] of cases) {
    it(`${tc}: ${JSON.stringify(values)} gives page ${expected}`, () => {
      expect(parsePage(values)).toBe(expected);
    });
  }
});

describe("P-1: listLinks", () => {
  let db: Db;
  let close: () => Promise<void>;

  beforeAll(async () => {
    ({ db, close } = await createTestDb());
  });

  beforeEach(async () => {
    await db.delete(links);
  });

  afterAll(async () => {
    await close();
  });

  async function seed(count: number, createdAtOf: (index: number) => Date, isActive = true) {
    for (let index = 1; index <= count; index++) {
      await db.insert(links).values({
        shortCode: `${isActive ? "c" : "i"}${String(index).padStart(5, "0")}`,
        longUrl: `https://ejemplo.com/${isActive ? "a" : "i"}/${index}`,
        normalizedUrl: `https://ejemplo.com/${isActive ? "a" : "i"}/${index}`,
        description: `Enlace ${index}`,
        isActive,
        createdAt: createdAtOf(index),
        updatedAt: createdAtOf(index),
      });
    }
  }

  it("TC-110: 21 active links come as pages of 10, 10 and 1, newest first", async () => {
    await seed(21, (index) => minutesAfter(index));

    const first = await listLinks(db, 1);
    const second = await listLinks(db, 2);
    const third = await listLinks(db, 3);

    expect(first.links.map((link) => link.description)).toStrictEqual(
      Array.from({ length: 10 }, (_, i) => `Enlace ${21 - i}`),
    );
    expect(second.links.map((link) => link.description)).toStrictEqual(
      Array.from({ length: 10 }, (_, i) => `Enlace ${11 - i}`),
    );
    expect(third.links.map((link) => link.description)).toStrictEqual(["Enlace 1"]);
    expect([first.pageCount, second.pageCount, third.pageCount]).toStrictEqual([3, 3, 3]);
    expect([first.page, second.page, third.page]).toStrictEqual([1, 2, 3]);
  });

  it("TC-111: links created at the same instant come with the last saved first", async () => {
    await seed(3, () => BASE);

    const result = await listLinks(db, 1);

    expect(result.links.map((link) => link.description)).toStrictEqual(["Enlace 3", "Enlace 2", "Enlace 1"]);
  });

  it("CA-46: the date wins over the order they were saved in", async () => {
    await seed(3, (index) => minutesAfter(10 - index));

    const result = await listLinks(db, 1);

    expect(result.links.map((link) => link.description)).toStrictEqual(["Enlace 1", "Enlace 2", "Enlace 3"]);
  });

  it("TC-115: disabled links are not listed or counted", async () => {
    await seed(2, (index) => minutesAfter(index));
    await seed(12, (index) => minutesAfter(100 + index), false);

    const result = await listLinks(db, 1);

    expect(result.links).toHaveLength(2);
    expect(result.pageCount).toBe(1);
  });

  it("TC-112: with no active links there are no rows and pageCount is 0", async () => {
    const result = await listLinks(db, 1);

    expect(result).toStrictEqual({ links: [], page: 1, pageCount: 0 });
  });

  it("CA-51: a page beyond the last one gives page 1", async () => {
    await seed(11, (index) => minutesAfter(index));

    const result = await listLinks(db, 3);

    expect(result.page).toBe(1);
    expect(result.links).toHaveLength(10);
    expect(result.pageCount).toBe(2);
  });

  it("P-1: each row has only shortCode, longUrl, description and createdAt", async () => {
    await seed(1, () => BASE);

    const result = await listLinks(db, 1);

    expect(result.links).toStrictEqual([
      { shortCode: "c00001", longUrl: "https://ejemplo.com/a/1", description: "Enlace 1", createdAt: BASE },
    ]);
  });
});
