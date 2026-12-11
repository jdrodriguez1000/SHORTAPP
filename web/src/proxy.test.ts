import { NextRequest } from "next/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { proxy } from "./proxy";

describe("P-8: proxy", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("P-8: if the database fails it fails closed, redirecting to /login", async () => {
    // Sin DATABASE_URL, buscar la sesión lanza.
    vi.stubEnv("DATABASE_URL", "");
    vi.stubEnv("AUTH_HASH_SECRET", "s".repeat(32));
    const request = new NextRequest("http://localhost/admin", {
      headers: { Cookie: `shortapp_session=${"A".repeat(43)}` },
    });

    const response = await proxy(request);

    expect(response.status).toBe(307);
    expect(response.headers.get("location")).toBe("http://localhost/login");
    expect(response.headers.get("cache-control")).toBe("no-store");
    expect(response.headers.has("www-authenticate")).toBe(false);
  });
});
