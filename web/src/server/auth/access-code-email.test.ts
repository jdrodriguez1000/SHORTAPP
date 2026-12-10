import { describe, expect, it } from "vitest";
import { buildAccessCodeEmail } from "./access-code-email";

describe("P-3: buildAccessCodeEmail", () => {
  it("TC-059: builds the exact subject and body, with the code on its own line", () => {
    const message = buildAccessCodeEmail("dueno@gmail.com", "012345");

    expect(message).toStrictEqual({
      to: "dueno@gmail.com",
      subject: "Su código de acceso a ShortApp",
      text:
        "Su código de acceso a ShortApp es:\n\n012345\n\n" +
        "Vence en 10 minutos y sirve una sola vez. Si usted no lo pidió, ignore este correo.",
    });
  });
});
