import { describe, expect, it } from "vitest";
import { formatDate } from "./format-date";

describe("P-2: formatDate", () => {
  it("TC-116: 11:30 p. m. of 31/12/2026 in Bogotá (04:30 UTC of the next day) is still 31/12/2026", () => {
    expect(formatDate(new Date("2027-01-01T04:30:00.000Z"))).toBe("31/12/2026");
  });

  it("TC-116: midnight in Bogotá (05:00 UTC) starts the next day", () => {
    expect(formatDate(new Date("2027-01-01T05:00:00.000Z"))).toBe("01/01/2027");
  });

  it("TC-116: the day and the month have two digits", () => {
    expect(formatDate(new Date("2027-02-05T12:00:00.000Z"))).toBe("05/02/2027");
  });
});
