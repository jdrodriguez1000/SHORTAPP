import { describe, expect, it } from "vitest";
import { buildSessionCookie, readSessionToken, SESSION_COOKIE_NAME } from "./session-cookie";

const BASE = "shortapp_session=abc-123_XYZ; Path=/; Max-Age=604800; HttpOnly; SameSite=Lax";

describe("P-7: session cookie", () => {
  it("P-7: the cookie is called shortapp_session", () => {
    expect(SESSION_COOKIE_NAME).toBe("shortapp_session");
  });

  it.each([
    [false, BASE],
    [true, `${BASE}; Secure`],
  ])("P-7: with secure=%s builds the exact cookie", (secure, expected) => {
    const cookie = buildSessionCookie("abc-123_XYZ", { secure });

    expect(cookie).toBe(expected);
  });

  it.each([
    ["the only cookie", "shortapp_session=abc", "abc"],
    ["one of several cookies", "theme=dark; shortapp_session=abc; lang=es", "abc"],
    ["after a cookie with a similar name", "old_shortapp_session=zzz; shortapp_session=abc", "abc"],
    ["only a similar name", "old_shortapp_session=zzz; shortapp_session_x=yyy", undefined],
    ["other cookies only", "theme=dark", undefined],
    ["an empty header", "", undefined],
    ["no header", null, undefined],
  ])("P-7: reads the token from %s", (_name, header, expected) => {
    const token = readSessionToken(header);

    expect(token).toBe(expected);
  });
});
