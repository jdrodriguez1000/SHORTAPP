// La pantalla del código al pulsar "Entrar" (VS-002, lote 8, paso P-8; bloqueo en el lote 9, paso P-9). Lo usan
// session-access.spec.ts, session-access.captures.spec.ts y login-lockout.captures.spec.ts.
// Contrato: plan VS-002 §3 P-8 y P-9, §5.9 (identificadores y atributos), §5.10 puntos 5 a 7, §6.2; F-004 §5.1 y §5.2
// (estados 2 a 7); maqueta _project/design/F-004/mockup.html (.alert-warning).
import { expect, type Page, type Request } from "@playwright/test";
import { readAlert } from "./request-code-checks";
import { WARNING_COLORS } from "./request-code-limit-checks";

const ELLIPSIS = String.fromCharCode(0x2026);
export const SIGN_IN = "Entrar";
export const SIGNING_IN = `Entrando${ELLIPSIS}`;
export const INVALID_CODE_TEXT =
  "El código no es válido o ya venció. Revise el último correo que recibió. Para pedir otro, use Cambiar correo.";
export const CODE_FORMAT_TEXT = "El código debe tener 6 números, sin letras ni espacios.";
export const VERIFY_ERROR_TEXT = "No se pudo comprobar el código. Revise su conexión e inténtelo de nuevo.";
export const LOCKED_TEXT = "Hubo demasiados intentos con códigos equivocados. Espere 15 minutos e inténtelo de nuevo.";

const ROUTE = "/api/login/verify";
const ROUTE_PATTERN = "**/api/login/verify";

export type VerifyMock = { status: number; body: unknown } | "abort";
export const SIGNED_IN_MOCK: VerifyMock = { status: 200, body: { status: "SIGNED_IN" } };
export const INVALID_CODE_MOCK: VerifyMock = { status: 400, body: { error: "INVALID_CODE" } };
export const CODE_FORMAT_MOCK: VerifyMock = { status: 400, body: { error: "INVALID_CODE_FORMAT" } };
export const INTERNAL_ERROR_MOCK: VerifyMock = { status: 500, body: { error: "INTERNAL_ERROR" } };
export const LOCKED_MOCK: VerifyMock = { status: 429, body: { error: "LOGIN_LOCKED" } };

export const codeInput = (page: Page) => page.getByTestId("access-code-input");
export const signInButton = (page: Page) => page.getByTestId("sign-in-button");
export const changeEmail = (page: Page) => page.getByTestId("change-email-button");

/** Responde la ruta de entrar con lo indicado; con `hold`, la respuesta queda retenida hasta release(). */
export async function mockVerify(page: Page, mock: VerifyMock, hold = false): Promise<{ release: () => void }> {
  let release: () => void = () => {};
  const gate = hold ? new Promise<void>((resolve) => (release = resolve)) : Promise.resolve();
  await page.unroute(ROUTE_PATTERN);
  await page.route(ROUTE_PATTERN, async (route) => {
    await gate;
    if (mock === "abort") await route.abort("internetdisconnected");
    else await route.fulfill({ status: mock.status, contentType: "application/json", body: JSON.stringify(mock.body) });
  });
  return { release: () => release() };
}

export function trackVerify(page: Page): Request[] {
  const seen: Request[] = [];
  page.on("request", (request) => {
    if (new URL(request.url()).pathname === ROUTE) seen.push(request);
  });
  return seen;
}

export type How = "click" | "enter" | "keyboard";

/** Pulsar Entrar, Enter en "Código de acceso", o Tab hasta Entrar y Enter (L-040). */
export async function sendCode(page: Page, how: How): Promise<void> {
  if (how === "click") await signInButton(page).click();
  else if (how === "enter") await codeInput(page).press("Enter");
  else {
    await codeInput(page).press("Tab");
    await expect(signInButton(page), "Tab llega a Entrar").toBeFocused();
    await page.keyboard.press("Enter");
  }
}

export async function readCodeScreen(page: Page) {
  return page.evaluate(() => {
    const all = (id: string) => Array.from(document.querySelectorAll<HTMLElement>(`[data-testid="${id}"]`));
    const attr = (id: string, name: string) => all(id).map((el) => el.getAttribute(name))[0] ?? null;
    const text = (el: HTMLElement) => el.innerText.replace(/\s+/g, " ").trim();
    const shown = (id: string) => all(id).some((el) => el.checkVisibility());
    return {
      value: all("access-code-input").map((el) => (el as HTMLInputElement).value)[0] ?? null,
      invalid: attr("access-code-input", "aria-invalid"),
      describedBy: attr("access-code-input", "aria-describedby"),
      error: all("access-code-error").map((el) => ({ id: el.id, text: text(el) }))[0] ?? null,
      alerts: ["login-locked-alert", "verify-error-alert"].flatMap((id) =>
        all(id).map((el) => ({ id, role: el.getAttribute("role"), text: text(el) })),
      ),
      button:
        all("sign-in-button").map((el) => ({
          text: text(el),
          busy: el.getAttribute("aria-busy"),
          ariaDisabled: el.getAttribute("aria-disabled"),
          disabled: el.hasAttribute("disabled"),
        }))[0] ?? null,
      changeDisabled: attr("change-email-button", "aria-disabled"),
      neutralShown: shown("code-requested-alert"),
      emailShown: shown("sent-to-email-value"),
      focus: document.activeElement?.getAttribute("data-testid") ?? null,
    };
  });
}

const IDLE = { text: SIGN_IN, busy: null, ariaDisabled: null, disabled: false };

type FocusId = "access-code-input" | "sign-in-button";

const base = (value: string, focus: FocusId) => ({
  value,
  invalid: null as string | null,
  describedBy: "accessCode-help",
  error: null as { id: string; text: string } | null,
  alerts: [] as { id: string; role: string; text: string }[],
  button: IDLE,
  changeDisabled: null,
  neutralShown: true,
  emailShown: true,
  focus,
});

/** Estados 3 y 4: mensaje bajo el campo, campo marcado y con el foco; lo escrito se conserva. */
export function fieldErrorState(value: string, message: string) {
  return {
    ...base(value, "access-code-input"),
    invalid: "true",
    describedBy: "accessCode-help accessCode-error",
    error: { id: "accessCode-error", text: message },
  };
}

/** Estado 7: aviso general, campo sin marcar y foco en Entrar. */
export function generalErrorState(value: string) {
  return {
    ...base(value, "sign-in-button"),
    alerts: [{ id: "verify-error-alert", role: "alert", text: VERIFY_ERROR_TEXT }],
  };
}

/** Estado 6: aviso de bloqueo, campo sin marcar (el código puede ser el bueno) y foco en Entrar. */
export function lockedState(value: string) {
  return {
    ...base(value, "sign-in-button"),
    alerts: [{ id: "login-locked-alert", role: "status", text: LOCKED_TEXT }],
  };
}

/**
 * Estado 6, dibujo: Alert warning (franja de 4 px e icono de 20 px) debajo del formulario, en la columna de 480 px,
 * y el campo con su borde normal de 1 px, no el rojo de 2 px (F-004 §5.2).
 */
export async function expectLockedStyle(page: Page, width: number, scheme: "light" | "dark"): Promise<void> {
  await expect(page.getByTestId("login-locked-alert"), "aviso de bloqueo visible").toBeVisible();
  const read = await readAlert(page, "login-locked-alert");
  const colors = WARNING_COLORS[scheme];
  expect(read.style, `Alert warning en modo ${scheme}`).toEqual({
    width: ["1px", "1px", "1px", "4px"],
    color: [colors.border, colors.border, colors.border, colors.border],
    borderStyle: "solid",
    radius: "6px",
    padding: ["16px", "16px", "16px", "16px"],
    background: colors.background,
    text: colors.text,
    icon: "20x20",
  });
  const expected = Math.min(480, read.viewport) - 2 * (width < 640 ? 16 : 24);
  expect(Math.abs(read.alertWidth - expected), `ancho ${expected} px: ${JSON.stringify(read)}`).toBeLessThanOrEqual(0.5);
  expect(read.noScroll, `sin desplazamiento horizontal a ${width} px`).toBe(true);
  const screen = await page.evaluate(() => {
    const q = (id: string) => document.querySelector(`[data-testid="${id}"]`)!;
    const input = getComputedStyle(q("access-code-input"));
    return {
      fieldBorder: `${input.borderTopWidth} ${input.borderTopStyle} ${input.borderTopColor}`,
      belowForm: q("login-locked-alert").getBoundingClientRect().top >= q("verify-code-form").getBoundingClientRect().bottom,
    };
  });
  expect(screen, "aviso bajo el formulario y campo sin borde rojo").toEqual({
    fieldBorder: "1px solid rgb(113, 113, 122)",
    belowForm: true,
  });
}

export async function expectCodeScreen(page: Page, expected: object, why: string): Promise<void> {
  await expect.poll(() => readCodeScreen(page), { message: why }).toEqual(expected);
}

/** Estado 2: "Entrando…", ocupado, sin `disabled`, con rueda aria-hidden y "Cambiar correo" sin responder. */
export async function expectSigningIn(page: Page, value: string): Promise<void> {
  await expect(signInButton(page), "Entrando… (plan §6.2)").toHaveText(SIGNING_IN);
  const read = await readCodeScreen(page);
  const spinner = await signInButton(page).evaluate((el) => el.querySelector('[aria-hidden="true"]') !== null);
  expect(
    { ...read, focus: undefined, spinner },
    "estado 2 (F-004 §5.2; plan §5.9 y §5.10, 6): sin error ni aviso, lo escrito se conserva",
  ).toEqual({
    ...base(value, "sign-in-button"),
    focus: undefined,
    button: { text: SIGNING_IN, busy: "true", ariaDisabled: "true", disabled: false },
    changeDisabled: "true",
    spinner: true,
  });
}
