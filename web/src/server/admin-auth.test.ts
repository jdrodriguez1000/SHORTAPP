import { describe, expect, it } from "vitest";
import { isAuthorized } from "./admin-auth";

// Valores de prueba, no reales: el usuario y la clave reales viven en variables de entorno (C-013).
const adminUser = "dueno";
const adminKey = "Clave-De-Prueba";

function basicHeader(userAndKey: string, scheme = "Basic"): string {
  return `${scheme} ${Buffer.from(userAndKey, "utf8").toString("base64")}`;
}

describe("isAuthorized", () => {
  it("TC-006: accepts the configured user and key", () => {
    const header = basicHeader(`${adminUser}:${adminKey}`);

    expect(isAuthorized(header, adminUser, adminKey)).toBe(true);
  });

  it.each(["basic", "BASIC", "bAsIc"])("TC-006: accepts the scheme %s regardless of case", (scheme) => {
    const header = basicHeader(`${adminUser}:${adminKey}`, scheme);

    expect(isAuthorized(header, adminUser, adminKey)).toBe(true);
  });

  it("P-3: splits on the first colon, so a key with a colon inside is accepted", () => {
    const keyWithColon = "clave:con:dos-puntos";
    const header = basicHeader(`${adminUser}:${keyWithColon}`);

    expect(isAuthorized(header, adminUser, keyWithColon)).toBe(true);
  });

  it.each([
    ["a key with one extra character", `${adminUser}:${adminKey}x`],
    ["a key with one missing character", `${adminUser}:${adminKey.slice(0, -1)}`],
    ["a key with swapped case", `${adminUser}:${adminKey.toLowerCase()}`],
    ["an empty key", `${adminUser}:`],
    ["a user with swapped case", `${adminUser.toUpperCase()}:${adminKey}`],
    ["user and key swapped", `${adminKey}:${adminUser}`],
    ["the key followed by a colon", `${adminUser}:${adminKey}:`],
  ])("TC-006: rejects %s", (_name, userAndKey) => {
    const header = basicHeader(userAndKey);

    expect(isAuthorized(header, adminUser, adminKey)).toBe(false);
  });

  it("R2-3: rejects credentials without a colon, even when they are the key and the key minus its last letter is the user", () => {
    const header = basicHeader("anax");

    expect(isAuthorized(header, "ana", "anax")).toBe(false);
  });

  it("TC-005: rejects a missing header", () => {
    expect(isAuthorized(null, adminUser, adminKey)).toBe(false);
  });

  it("TC-006: rejects a scheme other than Basic", () => {
    const header = basicHeader(`${adminUser}:${adminKey}`, "Bearer");

    expect(isAuthorized(header, adminUser, adminKey)).toBe(false);
  });

  it.each([
    ["an empty header", ""],
    ["the scheme alone", "Basic"],
    ["the scheme and a space", "Basic "],
    ["text that is not base64", "Basic %%%no-es-base64%%%"],
    ["credentials without a colon", basicHeader("sin-dos-puntos")],
    ["a colon alone", basicHeader(":")],
    ["credentials without the scheme", Buffer.from(`${adminUser}:${adminKey}`).toString("base64")],
  ])("TC-005: rejects a malformed header (%s)", (_name, header) => {
    expect(isAuthorized(header, adminUser, adminKey)).toBe(false);
  });

  it.each([
    ["the user is undefined", undefined, adminKey],
    ["the key is undefined", adminUser, undefined],
    ["the user is empty", "", adminKey],
    ["the key is empty", adminUser, ""],
  ])("P-3: rejects everything when %s", (_name, configuredUser, configuredKey) => {
    const header = basicHeader(`${configuredUser ?? ""}:${configuredKey ?? ""}`);

    expect(isAuthorized(header, configuredUser, configuredKey)).toBe(false);
  });
});
