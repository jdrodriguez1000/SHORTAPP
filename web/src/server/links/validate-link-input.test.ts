import { describe, expect, it } from "vitest";
import { validateLinkInput } from "./validate-link-input";

// Caracteres especiales por su código, para que ningún editor los convierta.
const TAB = String.fromCharCode(0x0009);
const LF = String.fromCharCode(0x000a);
const CR = String.fromCharCode(0x000d);
const N_TILDE = String.fromCharCode(0x00f1);

const VALID_URL = "https://ejemplo.com/articulo";
const VALID_DESCRIPTION = "Artículo de ejemplo";

// Dirección válida de exactamente `length` caracteres.
function urlOfLength(length: number) {
  const prefix = "https://ejemplo.com/";
  return prefix + "a".repeat(length - prefix.length);
}

describe("P-6: validateLinkInput accepts", () => {
  it.each([
    ["TC-002: http scheme", "http://ejemplo.com/viejo", "http://ejemplo.com/viejo"],
    ["§5.1.1: scheme in capitals, kept as written", "HTTPS://ejemplo.com/a", "HTTPS://ejemplo.com/a"],
    ["TC-003: spaces around are removed", "  https://ejemplo.com/a  ", "https://ejemplo.com/a"],
    ["TC-048: tab, CR and LF around are removed", `${TAB} https://ejemplo.com/a${CR}${LF}`, "https://ejemplo.com/a"],
    ["TC-015: exactly 2048 characters", urlOfLength(2048), urlOfLength(2048)],
    ["TC-051: 2048 characters plus spaces around", ` ${urlOfLength(2048)} `, urlOfLength(2048)],
  ])("%s", (_name, longUrl, savedUrl) => {
    const result = validateLinkInput({ longUrl, description: VALID_DESCRIPTION });

    expect(result).toStrictEqual({ ok: true, value: { longUrl: savedUrl, description: VALID_DESCRIPTION } });
  });

  it.each([
    ["TC-019: 1 character", "a", "a"],
    ["TC-021: exactly 150 characters", "d".repeat(150), "d".repeat(150)],
    ["TC-021: 150 letters ñ count as characters, not bytes", N_TILDE.repeat(150), N_TILDE.repeat(150)],
    ["TC-053: spaces around are removed", "  Mi enlace  ", "Mi enlace"],
    ["TC-054: 150 characters plus spaces around", ` ${"d".repeat(150)} `, "d".repeat(150)],
  ])("description — %s", (_name, description, savedDescription) => {
    const result = validateLinkInput({ longUrl: VALID_URL, description });

    expect(result).toStrictEqual({ ok: true, value: { longUrl: VALID_URL, description: savedDescription } });
  });

  it("TC-037: fields other than longUrl and description are ignored", () => {
    const result = validateLinkInput({ longUrl: VALID_URL, description: VALID_DESCRIPTION, shortCode: "ABCdef" });

    expect(result).toStrictEqual({ ok: true, value: { longUrl: VALID_URL, description: VALID_DESCRIPTION } });
  });
});

describe("P-6: validateLinkInput rejects longUrl", () => {
  it.each([
    ["CA-5: empty", ""],
    ["CA-5: only spaces, tab and LF", `  ${TAB}${LF} `],
    ["TC-009: no scheme", "ejemplo.com"],
    ["TC-010: other scheme", "ftp://ejemplo.com"],
    ["TC-011: javascript", "javascript:alert(1)"],
    ["TC-012: only the scheme", "https://"],
    ["TC-047: a space in the middle", "https://ejemplo.com/a b"],
    ["§5.1.1: domain without text before the dot", "https://.com/a"],
    ["§5.1.1: domain without text after the dot", "https://ejemplo./a"],
    ["CA-5 and CA-6: format error wins over length", `ejemplo.com/${"a".repeat(2100)}`],
  ])("%s → INVALID_FORMAT", (_name, longUrl) => {
    const result = validateLinkInput({ longUrl, description: VALID_DESCRIPTION });

    expect(result).toStrictEqual({ ok: false, fields: { longUrl: "INVALID_FORMAT" } });
  });

  it.each([
    ["TC-016: 2049 characters", urlOfLength(2049)],
    ["TC-052: 2049 characters plus spaces around", ` ${urlOfLength(2049)} `],
  ])("%s → TOO_LONG", (_name, longUrl) => {
    const result = validateLinkInput({ longUrl, description: VALID_DESCRIPTION });

    expect(result).toStrictEqual({ ok: false, fields: { longUrl: "TOO_LONG" } });
  });
});

describe("P-6: validateLinkInput rejects description", () => {
  it.each([
    ["CA-7: empty", "REQUIRED", ""],
    ["TC-018: only spaces", "REQUIRED", "   "],
    ["TC-022: 151 characters", "TOO_LONG", "d".repeat(151)],
    ["TC-022: 151 letters ñ", "TOO_LONG", N_TILDE.repeat(151)],
    ["TC-055: 151 characters plus spaces around", "TOO_LONG", ` ${"d".repeat(151)} `],
  ])("%s → %s", (_name, error, description) => {
    const result = validateLinkInput({ longUrl: VALID_URL, description });

    expect(result).toStrictEqual({ ok: false, fields: { description: error } });
  });
});

describe("P-6: validateLinkInput with a body that is not an object or fields that are not text", () => {
  it.each([
    ["null", null],
    ["a list", [VALID_URL, VALID_DESCRIPTION]],
    ["a number", 42],
    ["text and a boolean as fields", { longUrl: 123, description: true }],
  ])("%s → both fields are treated as empty", (_name, body) => {
    const result = validateLinkInput(body);

    expect(result).toStrictEqual({ ok: false, fields: { longUrl: "INVALID_FORMAT", description: "REQUIRED" } });
  });
});
