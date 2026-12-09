import { afterEach, beforeEach, describe, expect, it } from "vitest";
import type { Db } from "@/db/client";
import { links } from "@/db/schema";
import { createTestDb } from "@/db/test-db";
import { createLinkHandler } from "./create-link-handler";

const USER = "dueno";
const KEY = "clave-de-prueba";
const AUTHORIZATION = `Basic ${Buffer.from(`${USER}:${KEY}`).toString("base64")}`;
const BODY = JSON.stringify({ longUrl: "https://ejemplo.com/a", description: "Uno" });

function postLink(headers: Record<string, string>, body: object = JSON.parse(BODY)): Request {
  return new Request("https://app.test/api/links", { method: "POST", headers, body: JSON.stringify(body) });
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

  it("R2-3: a request with no Content-Type at all gives 400 INVALID_BODY and saves nothing", async () => {
    // Un cuerpo de bytes no agrega Content-Type por su cuenta (un texto sí agrega text/plain).
    const request = new Request("https://app.test/api/links", {
      method: "POST",
      headers: { Authorization: AUTHORIZATION },
      body: new TextEncoder().encode(BODY),
    });
    expect(request.headers.get("content-type")).toBeNull();

    const response = await createLinkHandler(request, deps());

    expect(response.status).toBe(400);
    expect(await response.text()).toBe('{"error":"INVALID_BODY"}');
    expect(response.headers.get("cache-control")).toBe("no-store");
    expect(await db.select().from(links)).toHaveLength(0);
  });

  it("R1-2: without credentials the answer is 401, before the body check", async () => {
    const response = await createLinkHandler(postLink({ "Content-Type": "text/plain" }), deps());

    expect(response.status).toBe(401);
    expect(await response.text()).toBe('{"error":"UNAUTHORIZED"}');
  });

  it.each([
    ["a user is a different address", "https://ejemplo.com/a", "https://ana@ejemplo.com/a"],
    ["another password is a different address", "https://ana:x@ejemplo.com/a", "https://ana:y@ejemplo.com/a"],
  ])("R2-3: %s, so it is created and there are 2 links", async (_name, firstUrl, secondUrl) => {
    const codes = ["aB3xY9", "Zz9Yy8"];
    const create = (longUrl: string) =>
      createLinkHandler(
        postLink({ Authorization: AUTHORIZATION, "Content-Type": "application/json" }, { longUrl, description: "Uno" }),
        { db, adminUser: USER, adminKey: KEY, generateCode: () => codes.shift() ?? "" },
      );
    expect((await create(firstUrl)).status).toBe(201);

    const response = await create(secondUrl);

    expect(response.status).toBe(201);
    expect(await db.select().from(links)).toHaveLength(2);
  });
});
