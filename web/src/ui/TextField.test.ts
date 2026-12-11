import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { TextField } from "./TextField";

const help = "Ayuda del campo";
const error = "Error del campo";

// Lo que el lector de pantalla une al campo: los ids de aria-describedby, o null si no tiene el atributo.
function describedBy(html: string): string | null {
  return html.match(/aria-describedby="([^"]*)"/)?.[1] ?? null;
}

describe("P-1: TextField with optional help", () => {
  it.each([
    { name: "help, no error", props: { help }, expected: "email-help" },
    { name: "help and error", props: { help, error }, expected: "email-help email-error" },
    { name: "no help, error", props: { error }, expected: "email-error" },
    { name: "no help, no error", props: {}, expected: null },
  ])("$name: the input is described by $expected", ({ props, expected }) => {
    const html = renderToStaticMarkup(
      createElement(TextField, { id: "email", testIdPrefix: "email", label: "Correo", ...props }),
    );

    expect(html).toContain('data-testid="email-input"');
    expect(describedBy(html)).toBe(expected);
    expect(html.includes('data-testid="email-help"')).toBe("help" in props);
  });
});
