import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import type { Db } from "@/db/client";
import { accessCodes } from "@/db/schema";
import { createTestDb } from "@/db/test-db";
import { requestAccessCodeHandler } from "./request-access-code-handler";

const OWNER = "dueno@gmail.com";
const SECRET = "s".repeat(32);

function ownerRequest() {
  return new Request("https://shortapp.test/api/login/code", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: OWNER }),
  });
}

describe("P-3: requestAccessCodeHandler fails closed", () => {
  let db: Db;
  let close: () => Promise<void>;
  let closedDb: Db;

  // Una base por hook: cada arranque tiene su propio límite de tiempo (L-059).
  beforeAll(async () => {
    ({ db, close } = await createTestDb());
  });

  beforeAll(async () => {
    const broken = await createTestDb();
    await broken.close();
    closedDb = broken.db;
  });

  afterAll(async () => {
    await close();
  });

  it.each([
    ["AUTHORIZED_EMAIL is missing", { authorizedEmail: undefined }],
    ["AUTHORIZED_EMAIL is blank", { authorizedEmail: "  " }],
    ["the secret is missing", { hashSecret: undefined }],
    ["the secret has 31 characters", { hashSecret: "s".repeat(31) }],
  ])("P-3: answers 500 and saves nothing when %s", async (_name, config) => {
    const sendEmail = vi.fn(async () => {});

    const response = await requestAccessCodeHandler(ownerRequest(), {
      db,
      authorizedEmail: OWNER,
      hashSecret: SECRET,
      sendEmail,
      ...config,
    });

    expect(response.status).toBe(500);
    expect(await response.json()).toStrictEqual({ error: "INTERNAL_ERROR" });
    expect(await db.select().from(accessCodes)).toStrictEqual([]);
    expect(sendEmail).not.toHaveBeenCalled();
  });

  it("P-3: answers 500, without throwing, when the database fails", async () => {
    const sendEmail = vi.fn(async () => {});

    const response = await requestAccessCodeHandler(ownerRequest(), {
      db: closedDb,
      authorizedEmail: OWNER,
      hashSecret: SECRET,
      sendEmail,
    });

    expect(response.status).toBe(500);
    expect(await response.json()).toStrictEqual({ error: "INTERNAL_ERROR" });
    expect(sendEmail).not.toHaveBeenCalled();
  });
});
