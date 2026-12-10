// Comprobaciones de la pantalla de entrada, paso 1 (VS-002, lote 1, paso P-1: LOGIN-1).
// Las usan login.spec.ts y login.captures.spec.ts.
// Contrato: plan VS-002 §3 P-1, §5.4 "GET /login", §5.9 (identificadores y atributos), §5.10 puntos 7 y 8, §6.1
// (textos exactos); F-003 §5.1, §5.2 (estado 1), §5.5 (anchos); maqueta _project/design/F-003/mockup.html;
// design-system §1 (tramos, reglas de celular por debajo de 640 px), §3 y §4 (medidas, width-message 480 px).
// MIDDLE_DOT = U+00B7 (punto medio, plan §6), por su código (L-020).
import { expect, type Locator, type Page, type Request } from "@playwright/test";

const MIDDLE_DOT = String.fromCharCode(0x00b7);

export const LOGIN_TAB_TITLE = `Entrar al panel ${MIDDLE_DOT} ShortApp`;
export const LOGIN_BRAND = "ShortApp";
export const LOGIN_HEADING = "Entrar al panel";
export const LOGIN_LEAD = "Escriba su correo y le enviaremos un código de acceso.";
export const EMAIL_LABEL = "Correo";
export const REQUEST_CODE_BUTTON = "Enviar código";

export function emailInput(page: Page): Locator {
  return page.getByTestId("email-input");
}
export function requestCodeButton(page: Page): Locator {
  return page.getByTestId("request-code-button");
}

/** Abre /login sin sesión ni clave, exige 200 (plan §5.4) y espera a que la pantalla quede lista. */
export async function openLogin(page: Page): Promise<void> {
  const response = await page.goto("/login");
  expect(response?.status(), "GET /login responde 200 sin sesión (plan §5.4)").toBe(200);
  await page.waitForLoadState("networkidle");
}

/** Marca sin sección, título, texto de apoyo, etiqueta y botón con sus textos exactos (plan §5.9 y §6.1). */
export async function expectLoginContent(page: Page): Promise<void> {
  await expect
    .poll(() => page.title(), { message: "título de la pestaña = Entrar al panel · ShortApp (plan §6.1)" })
    .toBe(LOGIN_TAB_TITLE);
  await expect(page.getByTestId("app-brand"), "marca de AppHeader").toHaveText(LOGIN_BRAND);
  await expect(page.getByTestId("app-brand"), "la marca se ve").toBeVisible();
  await expect(page.getByTestId("app-section"), "AppHeader sin sección (plan §5.9)").toHaveCount(0);
  await expect(page.getByRole("heading", { level: 1 }), "un solo h1 = Entrar al panel").toHaveText([LOGIN_HEADING]);
  await expect(page.getByTestId("login-lead"), "texto de apoyo (plan §6.1)").toHaveText(LOGIN_LEAD);
  await expect(page.getByTestId("login-lead"), "el texto de apoyo se ve").toBeVisible();
  await expect(page.locator('label[for="email"]'), "etiqueta del campo (plan §6.1)").toHaveText(EMAIL_LABEL);
  await expect(page.locator('label[for="email"]'), "la etiqueta se ve").toBeVisible();
  await expect(
    page.getByRole("textbox", { name: EMAIL_LABEL, exact: true }),
    "el campo se llama por su etiqueta",
  ).toHaveAttribute("data-testid", "email-input");
  await expect(requestCodeButton(page), "botón = Enviar código (plan §6.1)").toHaveText(REQUEST_CODE_BUTTON);
  await expect(requestCodeButton(page), "el botón se ve").toBeVisible();
}

/** Atributos del formulario, del campo y del botón (plan §5.9). Se leen juntos y se comparan una vez. */
export async function expectLoginAttributes(page: Page): Promise<void> {
  await expect(emailInput(page), "existe el campo Correo (plan §5.9)").toBeVisible();
  const read = await page.evaluate(() => {
    const attrs = (sel: string, names: string[]) => {
      const el = document.querySelector(sel);
      if (!el) return null;
      return Object.fromEntries(names.map((n) => [n, el.getAttribute(n)]));
    };
    const form = document.querySelector('[data-testid="request-code-form"]');
    // Controles donde se puede escribir en toda la página (solo el DOM de la página, L-021).
    const writable = Array.from(
      document.querySelectorAll('input:not([type="hidden"]), textarea, select, [contenteditable]'),
      (el) => el.getAttribute("data-testid"),
    );
    return {
      formTag: form?.tagName ?? null,
      form: attrs('[data-testid="request-code-form"]', ["novalidate"]),
      inside: {
        email: form?.querySelector('[data-testid="email-input"]') != null,
        button: form?.querySelector('[data-testid="request-code-button"]') != null,
      },
      writable,
      buttons: document.querySelectorAll("button").length,
      email: attrs('[data-testid="email-input"]', [
        "id",
        "name",
        "type",
        "inputmode",
        "autocomplete",
        "autocapitalize",
        "spellcheck",
        "enterkeyhint",
        "maxlength",
        "disabled",
        "readonly",
      ]),
      button: attrs('[data-testid="request-code-button"]', ["type", "disabled", "aria-disabled", "aria-busy"]),
    };
  });
  expect(read, "formulario, campo y botón (plan §5.9)").toEqual({
    formTag: "FORM",
    form: { novalidate: "" },
    inside: { email: true, button: true },
    writable: ["email-input"],
    buttons: 1,
    email: {
      id: "email",
      name: "email",
      type: "text",
      inputmode: "email",
      autocomplete: "email",
      autocapitalize: "none",
      spellcheck: "false",
      enterkeyhint: "send",
      maxlength: null,
      disabled: null,
      readonly: null,
    },
    button: { type: "submit", disabled: null, "aria-disabled": null, "aria-busy": null },
  });
}

/** Lo que dice si hay errores, avisos o algo del paso 2 en la pantalla. */
async function readMessages(page: Page) {
  return page.evaluate(() => {
    const email = document.querySelector('[data-testid="email-input"]');
    const present = (ids: string[]) => ids.filter((id) => document.querySelector(`[data-testid="${id}"]`) !== null);
    return {
      invalid: email?.getAttribute("aria-invalid") ?? null,
      describedBy: email?.getAttribute("aria-describedby") ?? null,
      errorOrHelp: document.querySelectorAll('[data-testid="email-error"], #email-error, #email-help').length,
      alerts: present([
        "code-wait-alert",
        "code-hourly-alert",
        "code-daily-alert",
        "request-error-alert",
        "code-requested-alert",
        "login-locked-alert",
        "verify-error-alert",
      ]),
      announced: Array.from(document.querySelectorAll('[role="alert"], [role="status"]'), (el) =>
        (el.textContent ?? "").trim(),
      ).filter((text) => text !== ""),
      stepTwo: present(["sent-to-email", "change-email-button", "verify-code-form", "access-code-input", "sign-in-button"]),
    };
  });
}

const NO_MESSAGES = {
  invalid: null,
  describedBy: null,
  errorOrHelp: 0,
  alerts: [],
  announced: [],
  stepTwo: [],
};

/** Estado 1 "Vacío" (F-003 §5.2): campo sin valor y con el foco, sin error, sin ayuda, sin avisos, sin paso 2. */
export async function expectEmptyLogin(page: Page): Promise<void> {
  await expect(emailInput(page), "foco inicial en Correo (F-003 §5.2 estado 1)").toBeFocused();
  await expect(emailInput(page), "Correo vacío").toHaveValue("");
  expect(await readMessages(page), "estado 1: sin error, sin ayuda, sin avisos y sin paso 2").toEqual(NO_MESSAGES);
  await expect(requestCodeButton(page), "botón en reposo").toHaveText(REQUEST_CODE_BUTTON);
}

/** §5.10 punto 7: no hay validación mientras se escribe, ni al salir del campo. */
export async function expectNoValidationWhileTyping(page: Page, typed: string): Promise<void> {
  await emailInput(page).pressSequentially(typed);
  expect(await readMessages(page), "sin validación mientras se escribe (plan §5.10, 7)").toEqual(NO_MESSAGES);
  await emailInput(page).press("Tab");
  await expect(emailInput(page), "el foco salió del campo").not.toBeFocused();
  expect(await readMessages(page), "sin validación al salir del campo").toEqual(NO_MESSAGES);
  await expect(emailInput(page), "lo escrito se conserva tal cual").toHaveValue(typed);
}

/** Todo lo que se ve de la pantalla, para comparar antes y después de una acción que no debe hacer nada. */
async function readScreen(page: Page) {
  return page.evaluate(() => {
    const email = document.querySelector('[data-testid="email-input"]') as HTMLInputElement | null;
    const button = document.querySelector('[data-testid="request-code-button"]');
    return {
      title: document.title,
      text: document.body.innerText,
      value: email?.value ?? null,
      emailDisabled: email?.disabled ?? null,
      emailReadOnly: email?.readOnly ?? null,
      button: ["disabled", "aria-disabled", "aria-busy"].map((n) => button?.getAttribute(n) ?? null),
      historyLength: history.length,
    };
  });
}

/**
 * P-1: el envío todavía no hace nada (plan §3 P-1). Enter en "Correo" o clic en "Enviar código" no sacan ninguna
 * petición (ni a /api/, ni distinta de GET, ni navegación) y la pantalla queda igual. La ventana se cierra con una
 * petición centinela, sin esperas fijas (L-022, L-033).
 * OJO: P-4 cambia este comportamiento; estas comprobaciones se reemplazan en el trabajo A de ese lote.
 */
export async function expectSubmitDoesNothing(page: Page, how: "enter" | "click", typed: string): Promise<void> {
  await expect(emailInput(page), "existe el campo Correo").toBeFocused();
  await emailInput(page).fill(typed);
  const before = await readScreen(page);
  const urlBefore = page.url();
  const seen: Request[] = [];
  const onRequest = (req: Request) => seen.push(req);
  page.on("request", onRequest);
  try {
    if (how === "enter") await emailInput(page).press("Enter");
    else await requestCodeButton(page).click();
    const sentinel = page.waitForRequest((req) => req.url().includes("login-sentinel=1"));
    // Se espera también la respuesta: da tiempo a que una navegación o una petición del envío quede registrada.
    await page
      .evaluate(() => fetch("/styles.css?login-sentinel=1", { cache: "no-store" }).then(() => null))
      .catch(() => null); // si la página navegó, el fallo lo explica la lista de peticiones de abajo
    await sentinel.catch(() => null);
  } finally {
    page.off("request", onRequest);
  }
  const forbidden = seen
    .filter(
      (req) => new URL(req.url()).pathname.startsWith("/api/") || req.method() !== "GET" || req.isNavigationRequest(),
    )
    .map((req) => `${req.method()} ${req.url()}`);
  expect(forbidden, `${how} no envía nada en P-1: ni /api/, ni POST, ni navegación`).toEqual([]);
  expect(page.url(), "la dirección de la página no cambió").toBe(urlBefore);
  expect(await readScreen(page), `${how}: la pantalla queda igual`).toEqual(before);
  expect(await readMessages(page), `${how}: sin error, sin avisos y sin paso 2`).toEqual(NO_MESSAGES);
  if (how === "enter") await expect(emailInput(page), "Enter deja el foco en Correo").toBeFocused();
}

/** 255 caracteres sin espacios, como el estado 4 de la maqueta: el campo no se ensancha. */
export const LONG_TEXT_255 = `${"cuentadepruebaconnombremuylargo".repeat(8).slice(0, 245)}@gmail.com`;

async function measureLogin(page: Page) {
  return page.evaluate(() => {
    const el = (sel: string) => document.querySelector(sel) as HTMLElement;
    const form = el('[data-testid="request-code-form"]');
    const input = el('[data-testid="email-input"]');
    const cs = getComputedStyle(form);
    const px = (v: string) => Number.parseFloat(v);
    const f = form.getBoundingClientRect();
    const i = input.getBoundingClientRect();
    const b = el('[data-testid="request-code-button"]').getBoundingClientRect();
    const root = document.documentElement;
    return {
      style: {
        padding: [cs.paddingTop, cs.paddingRight, cs.paddingBottom, cs.paddingLeft],
        radius: cs.borderTopLeftRadius,
        border: `${cs.borderTopWidth} ${cs.borderTopStyle}`,
        titleSize: getComputedStyle(el("h1")).fontSize,
        leadColor: getComputedStyle(el('[data-testid="login-lead"]')).color,
        inputFont: getComputedStyle(input).fontSize,
      },
      cardLeft: f.left,
      cardRight: f.right,
      cardWidth: f.width,
      contentLeft: f.left + px(cs.borderLeftWidth) + px(cs.paddingLeft),
      contentWidth: form.clientWidth - px(cs.paddingLeft) - px(cs.paddingRight),
      titleBottom: el("h1").getBoundingClientRect().bottom,
      leadTop: el('[data-testid="login-lead"]').getBoundingClientRect().top,
      leadBottom: el('[data-testid="login-lead"]').getBoundingClientRect().bottom,
      cardTop: f.top,
      labelBottom: el('label[for="email"]').getBoundingClientRect().bottom,
      inputTop: i.top,
      inputBottom: i.bottom,
      inputWidth: i.width,
      inputHeight: i.height,
      buttonTop: b.top,
      buttonLeft: b.left,
      buttonWidth: b.width,
      buttonHeight: b.height,
      scrollWidth: root.scrollWidth,
      clientWidth: root.clientWidth,
    };
  });
}

/**
 * Medidas del paso 1 en un ancho, en modo claro (maqueta; F-003 §5.5; design-system §1, §3, §4):
 * - columna de 480 px como máximo (width-message) con márgenes de 24 px (16 px en celular): la tarjeta mide
 *   min(480, ventana) − 2 márgenes, y va centrada;
 * - Card: relleno 24 px (16 px en celular), radio 8 px, borde de 1 px; título 28 px (22 px en celular);
 *   texto de apoyo en text-muted; campo de 16 px a todo el ancho de la tarjeta; alto mínimo 44 px;
 * - Enviar código: ancho natural a la izquierda; a todo el ancho por debajo de 640 px;
 * - sin desplazamiento horizontal, tampoco con 255 caracteres escritos, y la tarjeta no se ensancha.
 * Tolerancia: 0,5 px (subpíxeles).
 */
export async function expectLoginLayout(page: Page, width: number): Promise<void> {
  await page.emulateMedia({ colorScheme: "light" });
  await openLogin(page);
  await expect(page.getByTestId("request-code-form"), "formulario visible (plan §5.9)").toBeVisible();
  const m = await measureLogin(page);
  const info = JSON.stringify(m);
  const phone = width < 640;
  const space = phone ? 16 : 24;
  const pad = `${space}px`;
  expect(m.style, `estilos fijos a ${width} px (maqueta F-003)`).toEqual({
    padding: [pad, pad, pad, pad],
    radius: "8px",
    border: "1px solid",
    titleSize: phone ? "22px" : "28px",
    leadColor: "rgb(82, 82, 91)", // --color-text-muted en claro, #52525B
    inputFont: "16px",
  });
  const expectedCard = Math.min(480, m.clientWidth) - 2 * space;
  expect(Math.abs(m.cardWidth - expectedCard), `tarjeta de ${expectedCard} px (columna de 480): ${info}`).toBeLessThanOrEqual(0.5);
  expect(
    Math.abs((m.cardLeft + m.cardRight) / 2 - m.clientWidth / 2),
    `columna centrada: ${info}`,
  ).toBeLessThanOrEqual(0.5);
  expect(m.titleBottom, `título antes del texto de apoyo: ${info}`).toBeLessThanOrEqual(m.leadTop + 0.5);
  expect(m.leadBottom, `texto de apoyo antes de la tarjeta: ${info}`).toBeLessThanOrEqual(m.cardTop + 0.5);
  expect(m.labelBottom, `etiqueta encima del campo: ${info}`).toBeLessThanOrEqual(m.inputTop + 0.5);
  expect(m.inputBottom, `botón debajo del campo: ${info}`).toBeLessThanOrEqual(m.buttonTop);
  expect(m.inputHeight, `alto mínimo 44 px del campo: ${info}`).toBeGreaterThanOrEqual(44);
  expect(m.buttonHeight, `alto mínimo 44 px del botón: ${info}`).toBeGreaterThanOrEqual(44);
  expect(Math.abs(m.inputWidth - m.contentWidth), `campo a todo el ancho de la tarjeta: ${info}`).toBeLessThanOrEqual(0.5);
  expect(Math.abs(m.buttonLeft - m.contentLeft), `Enviar código a la izquierda: ${info}`).toBeLessThanOrEqual(0.5);
  if (phone) {
    expect(
      Math.abs(m.buttonWidth - m.contentWidth),
      `a ${width} px (celular) Enviar código va a todo el ancho: ${info}`,
    ).toBeLessThanOrEqual(0.5);
  } else {
    expect(m.buttonWidth, `a ${width} px Enviar código tiene su ancho natural: ${info}`).toBeLessThan(m.contentWidth - 0.5);
  }
  expect(m.scrollWidth, `sin desplazamiento horizontal a ${width} px: ${info}`).toBeLessThanOrEqual(m.clientWidth);

  await emailInput(page).fill(LONG_TEXT_255);
  await expect(emailInput(page), "sin maxlength: los 255 caracteres quedan completos").toHaveValue(LONG_TEXT_255);
  const long = await measureLogin(page);
  const longInfo = JSON.stringify(long);
  expect(Math.abs(long.cardWidth - m.cardWidth), `la tarjeta no se ensancha: ${longInfo}`).toBeLessThanOrEqual(0.5);
  expect(Math.abs(long.inputWidth - m.inputWidth), `el campo no se ensancha: ${longInfo}`).toBeLessThanOrEqual(0.5);
  expect(long.scrollWidth, `sin desplazamiento horizontal con 255 caracteres: ${longInfo}`).toBeLessThanOrEqual(
    long.clientWidth,
  );
}
