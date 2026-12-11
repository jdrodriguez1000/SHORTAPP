import { afterEach, describe, expect, it, vi } from "vitest";
import { renderMessagePageHtml } from "@/ui/message-page-html";
import { texts } from "@/ui/texts";
import { GET } from "./route";

describe("DT-005: GET /{shortCode} without DATABASE_URL", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("DT-005: answers 500 with the page 'No se pudo abrir el enlace' instead of throwing", async () => {
    vi.stubEnv("DATABASE_URL", "");

    const response = await GET(new Request("https://app.test/aB3xY9"), {
      params: Promise.resolve({ shortCode: "aB3xY9" }),
    });

    expect(response.status).toBe(500);
    expect(await response.text()).toBe(renderMessagePageHtml(texts.openFailed));
    expect(response.headers.get("content-type")).toBe("text/html; charset=utf-8");
    expect(response.headers.get("cache-control")).toBe("no-store");
  });
});
