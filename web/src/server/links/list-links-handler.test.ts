import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import type { Db } from "@/db/client";
import { links, sessions } from "@/db/schema";
import { createTestDb } from "@/db/test-db";
import { createSession } from "@/server/auth/session";
import { listLinksHandler } from "./list-links-handler";

const NOW = new Date("2026-12-14T15:00:00.000Z");
const HASH_SECRET = "s".repeat(32);

describe("P-1: listLinksHandler", () => {
  let db: Db;
  let close: () => Promise<void>;

  beforeAll(async () => {
    ({ db, close } = await createTestDb());
  });

  beforeEach(async () => {
    await db.delete(links);
    await db.delete(sessions);
  });

  afterAll(async () => {
    await close();
  });

  async function get(query: string, token?: string, hashSecret: string | undefined = HASH_SECRET) {
    const headers: Record<string, string> = token ? { Cookie: `shortapp_session=${token}` } : {};
    const request = new Request(`https://app.test/api/links${query}`, { headers });
    return listLinksHandler(request, { db, hashSecret, now: () => NOW });
  }

  async function signedInToken() {
    return (await createSession(db, { now: NOW, hashSecret: HASH_SECRET })).token;
  }

  async function saveLinks(count: number) {
    for (let index = 1; index <= count; index++) {
      await db.insert(links).values({
        shortCode: `c${String(index).padStart(5, "0")}`,
        longUrl: `https://ejemplo.com/${index}`,
        normalizedUrl: `https://ejemplo.com/${index}`,
        description: `Enlace ${index}`,
        createdAt: new Date(NOW.getTime() - (count - index) * 60_000),
        updatedAt: NOW,
      });
    }
  }

  it("TC-128: without a session it answers 401 UNAUTHORIZED, no-store and no cookies", async () => {
    await saveLinks(1);

    const response = await get("?page=1");

    expect(response.status).toBe(401);
    expect(await response.text()).toBe('{"error":"UNAUTHORIZED"}');
    expect(response.headers.get("cache-control")).toBe("no-store");
    expect(response.headers.get("set-cookie")).toBeNull();
  });

  it("TC-128: a short secret answers 401 even with a valid token", async () => {
    const token = await signedInToken();

    const response = await get("", token, "corto");

    expect(response.status).toBe(401);
  });

  it("TC-110: with a session it answers 200 with the 5 fields, the short URL of the request origin and no-store", async () => {
    await saveLinks(1);

    const response = await get("?page=1", await signedInToken());

    expect(response.status).toBe(200);
    expect(response.headers.get("cache-control")).toBe("no-store");
    expect(await response.text()).toBe(
      '{"links":[{"shortCode":"c00001","shortUrl":"https://app.test/c00001","longUrl":"https://ejemplo.com/1","description":"Enlace 1","createdAt":"2026-12-14T15:00:00.000Z"}],"page":1,"pageCount":1}',
    );
  });

  it("TC-112: with no active links it answers an empty page", async () => {
    const response = await get("?page=1", await signedInToken());

    expect(await response.text()).toBe('{"links":[],"page":1,"pageCount":0}');
  });

  it("TC-112: asks for the page of the address", async () => {
    await saveLinks(11);

    const body = await (await get("?page=2", await signedInToken())).json();

    expect(body.page).toBe(2);
    expect(body.links).toHaveLength(1);
  });

  it("TC-118 and TC-119: an invalid or repeated page gives page 1", async () => {
    await saveLinks(11);
    const token = await signedInToken();

    for (const query of ["?page=2&page=2", "?page=abc", "?page=99", ""]) {
      const body = await (await get(query, token)).json();
      expect(body.page, query).toBe(1);
    }
  });

  it("P-1: a database that fails answers 500 INTERNAL_ERROR with no cookies", async () => {
    const brokenDb = {
      select: () => {
        throw new Error("database down");
      },
    } as unknown as Db;
    const request = new Request("https://app.test/api/links?page=1", { headers: { Cookie: "shortapp_session=token" } });

    const response = await listLinksHandler(request, { db: brokenDb, hashSecret: HASH_SECRET, now: () => NOW });

    expect(response.status).toBe(500);
    expect(await response.text()).toBe('{"error":"INTERNAL_ERROR"}');
    expect(response.headers.get("set-cookie")).toBeNull();
  });
});
