import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Db } from "@/db/client";
import { createTestDb } from "@/db/test-db";
import { openShortLinkHandler } from "./open-short-link-handler";

describe("DT-015: openShortLinkHandler with the database down", () => {
  let db: Db;

  beforeAll(async () => {
    const testDb = await createTestDb();
    db = testDb.db;
    // Base cerrada: cualquier consulta lanza.
    await testDb.close();
  });

  it.each([["abc12"], ["abc1234"], ["abc-12"], ["abc12 "], ["favicon.ico"]])(
    "DT-015: %s does not have the shape of a code, so it is 404 without asking the database",
    async (shortCode) => {
      const response = await openShortLinkHandler(shortCode, { db });

      expect(response.status).toBe(404);
    },
  );

  it("DT-015: a code with the right shape does ask the database, so it is 500", async () => {
    const response = await openShortLinkHandler("aB3xY9", { db });

    expect(response.status).toBe(500);
  });
});
