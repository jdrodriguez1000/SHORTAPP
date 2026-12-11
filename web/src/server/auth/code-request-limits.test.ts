import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import type { Db } from "@/db/client";
import { accessCodeRequests } from "@/db/schema";
import { createTestDb } from "@/db/test-db";
import { checkCodeRequestLimits, recordCodeRequest } from "./code-request-limits";

const NOW = new Date("2027-04-10T15:00:00.000Z");
const SECOND = 1_000;
const MINUTE = 60 * SECOND;
const HOUR = 60 * MINUTE;

const ago = (ms: number) => new Date(NOW.getTime() - ms);

/** `count` pedidos separados un minuto, el más reciente hace `newest` milisegundos. */
const series = (count: number, newest: number) => Array.from({ length: count }, (_, i) => ago(newest + i * MINUTE));

const repeat = (count: number, iso: string) => Array.from({ length: count }, () => new Date(iso));

describe("P-5: code request limits", () => {
  let db: Db;
  let close: () => Promise<void>;

  beforeAll(async () => {
    ({ db, close } = await createTestDb());
  });

  beforeEach(async () => {
    await db.delete(accessCodeRequests);
  });

  afterAll(async () => {
    await close();
  });

  it("P-5: recordCodeRequest saves the exact moment of the request", async () => {
    await recordCodeRequest(db, NOW);

    const rows = await db.select({ requestedAt: accessCodeRequests.requestedAt }).from(accessCodeRequests);

    expect(rows).toStrictEqual([{ requestedAt: NOW }]);
  });

  it.each([
    ["there are no requests", [], null],
    ["one is 1 ms short of 60 s old", [ago(MINUTE - 1)], "CODE_REQUEST_TOO_SOON"],
    ["one is exactly 60 s old", [ago(MINUTE)], null],
    ["9 are in the last hour", series(9, 2 * MINUTE), null],
    ["10 are in the last hour", [...series(9, 2 * MINUTE), ago(HOUR - 1)], "HOURLY_CODE_LIMIT"],
    ["the 10th is exactly 60 min old", [...series(9, 2 * MINUTE), ago(HOUR)], null],
    ["19 are in the UTC day", series(19, 2 * HOUR), null],
    ["20 are in the UTC day", series(20, 2 * HOUR), "DAILY_CODE_LIMIT"],
    ["20 are at 00:00:00.000 UTC of the day", repeat(20, "2027-04-10T00:00:00.000Z"), "DAILY_CODE_LIMIT"],
    ["20 are at 23:59:59.999 UTC of the day before", repeat(20, "2027-04-09T23:59:59.999Z"), null],
  ])("P-5: checkCodeRequestLimits when %s", async (_name, previous, expected) => {
    for (const moment of previous) await recordCodeRequest(db, moment);

    const limit = await checkCodeRequestLimits(db, NOW);

    expect(limit).toBe(expected);
  });
});
