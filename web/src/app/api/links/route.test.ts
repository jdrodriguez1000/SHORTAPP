import { afterEach, describe, expect, it, vi } from "vitest";
import { GET, POST } from "./route";

describe("DT-005: POST /api/links without DATABASE_URL", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("DT-005: answers 500 INTERNAL_ERROR with no-store instead of throwing", async () => {
    vi.stubEnv("DATABASE_URL", "");

    const response = await POST(new Request("https://app.test/api/links", { method: "POST" }));

    expect(response.status).toBe(500);
    expect(await response.text()).toBe('{"error":"INTERNAL_ERROR"}');
    expect(response.headers.get("cache-control")).toBe("no-store");
  });

  it("P-1: GET /api/links without DATABASE_URL answers 500 INTERNAL_ERROR with no-store instead of throwing", async () => {
    vi.stubEnv("DATABASE_URL", "");

    const response = await GET(new Request("https://app.test/api/links?page=1"));

    expect(response.status).toBe(500);
    expect(await response.text()).toBe('{"error":"INTERNAL_ERROR"}');
    expect(response.headers.get("cache-control")).toBe("no-store");
  });
});
