import { afterEach, beforeEach, describe, expect, it } from "vitest";
import type { Db } from "@/db/client";
import { links } from "@/db/schema";
import { createTestDb } from "@/db/test-db";
import { createLinkHandler } from "./create-link-handler";

const USER = "dueno";
const KEY = "clave-de-prueba";
const AUTHORIZATION = `Basic ${Buffer.from(`${USER}:${KEY}`).toString("base64")}`;
const BODY = JSON.stringify({ longUrl: "https://ejemplo.com/a", description: "Uno" });

function postLink(headers: Record<string, string>): Request {
  return new Request("https://app.test/api/links", { method: "POST", headers, body: BODY });
}

describe("R1-2: createLinkHandler exige Content-Type application/json", () => {
  let db: Db;
  let close: () => Promise<void>;

  beforeEach(async () => {
    ({ db, close } = await createTestDb());
  });

  afterEach(async () => {
    await close();
  });

  const deps = () => ({ db, adminUser: USER, adminKey: KEY, generateCode: () => "aB3xY9" });

  it.each([
    ["text/plain"],
    ["application/x-www-form-urlencoded"],
    ["multipart/form-data; boundary=x"],
    [undefined],
  ])("R1-2: Content-Type %s gives 400 INVALID_BODY and saves nothing", async (contentType) => {
    const headers: Record<string, string> = { Authorization: AUTHORIZATION };
    if (contentType) headers["Content-Type"] = contentType;

    const response = await createLinkHandler(postLink(headers), deps());

    expect(response.status).toBe(400);
    expect(await response.text()).toBe('{"error":"INVALID_BODY"}');
    expect(response.headers.get("cache-control")).toBe("no-store");
    expect(await db.select().from(links)).toHaveLength(0);
  });

  it.each([["application/json; charset=utf-8"], ["Application/JSON"], [" application/json ;charset=utf-8"]])(
    "R1-2: Content-Type %s still creates the link",
    async (contentType) => {
      const response = await createLinkHandler(
        postLink({ Authorization: AUTHORIZATION, "Content-Type": contentType }),
        deps(),
      );

      expect(response.status).toBe(201);
      expect(await db.select().from(links)).toHaveLength(1);
    },
  );

  it("R1-2: without credentials the answer is 401, before the body check", async () => {
    const response = await createLinkHandler(postLink({ "Content-Type": "text/plain" }), deps());

    expect(response.status).toBe(401);
    expect(await response.text()).toBe('{"error":"UNAUTHORIZED"}');
  });
});
