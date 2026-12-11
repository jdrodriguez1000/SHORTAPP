import { describe, expect, it } from "vitest";
import { isAuthorizedEmail, parseEmail } from "./email";

const TAB = String.fromCharCode(0x0009);
const LINE_FEED = String.fromCharCode(0x000a);
const NO_BREAK_SPACE = String.fromCharCode(0x00a0);
const N_TILDE = String.fromCharCode(0x00f1);

// Un correo de formato válido con el largo exacto que se pide.
function emailOfLength(length: number): string {
  const domain = "@example.com";
  const email = "a".repeat(length - domain.length) + domain;
  if (email.length !== length) throw new Error(`emailOfLength(${length}) built ${email.length}`);
  return email;
}

describe("P-3: parseEmail", () => {
  it.each([
    ["a plain address", "dueno@gmail.com", "dueno@gmail.com"],
    ["spaces and tabs at both ends", `  ${TAB}dueno@gmail.com${TAB} `, "dueno@gmail.com"],
    ["capital letters, which are kept", "Dueno@Gmail.com", "Dueno@Gmail.com"],
    ["every allowed character", "A.b_c%d+e-f9@Sub-1.example.CO", "A.b_c%d+e-f9@Sub-1.example.CO"],
    ["a domain that ends in a dot", "dueno@gmail.", "dueno@gmail."],
    ["a domain that starts with a dot", "dueno@.com", "dueno@.com"],
    ["253 characters", emailOfLength(253), emailOfLength(253)],
    ["254 characters", emailOfLength(254), emailOfLength(254)],
    ["254 characters plus spaces around", ` ${emailOfLength(254)} `, emailOfLength(254)],
  ])("TC-063, TC-065, TC-066: accepts %s", (_name, input, email) => {
    expect(parseEmail(input)).toStrictEqual({ ok: true, email });
  });

  it.each([
    ["an empty text", ""],
    ["only spaces", "   "],
    ["no at sign", "duenogmail.com"],
    ["two at signs", "a@b@gmail.com"],
    ["nothing before the at sign", "@gmail.com"],
    ["nothing after the at sign", "dueno@"],
    ["a domain without a dot", "dueno@gmail"],
    ["a dot only before the at sign", "due.no@gmail"],
    ["a space in the middle", "due no@gmail.com"],
    ["a letter outside a-z before the at sign", `due${N_TILDE}o@gmail.com`],
    ["an underscore in the domain", "dueno@g_mail.com"],
    ["a plus sign in the domain", "dueno@g+mail.com"],
    ["angle brackets", "<dueno>@gmail.com"],
    ["a line break at the end", `dueno@gmail.com${LINE_FEED}`],
    ["a no-break space at the start", `${NO_BREAK_SPACE}dueno@gmail.com`],
    ["255 characters", emailOfLength(255)],
  ])("TC-065, TC-066: rejects %s", (_name, input) => {
    expect(parseEmail(input)).toStrictEqual({ ok: false });
  });

  it.each([
    ["undefined", undefined],
    ["null", null],
    ["a number", 5],
    ["a list with an address", ["dueno@gmail.com"]],
  ])("TC-065: rejects %s, which is not a text", (_name, input) => {
    expect(parseEmail(input)).toStrictEqual({ ok: false });
  });
});

describe("P-3: isAuthorizedEmail", () => {
  it.each([
    ["the same address", "dueno@gmail.com", "dueno@gmail.com"],
    ["other capital letters", "DUENO@Gmail.com", "dueno@gmail.com"],
    ["a configured value with capitals and spaces", "dueno@gmail.com", "  Dueno@Gmail.com "],
  ])("TC-062: recognizes %s", (_name, email, authorizedEmail) => {
    expect(isAuthorizedEmail(email, authorizedEmail)).toBe(true);
  });

  it.each([
    "due.no@gmail.com",
    "dueno+algo@gmail.com",
    "dueno@googlemail.com",
    "xdueno@gmail.com",
    "dueno@gmail.co",
  ])("TC-064: %s is another address", (email) => {
    expect(isAuthorizedEmail(email, "dueno@gmail.com")).toBe(false);
  });
});
