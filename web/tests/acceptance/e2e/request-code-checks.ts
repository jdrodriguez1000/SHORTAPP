// Escenarios de "pedir el código" (VS-002, lote 4, paso P-4). Los usan request-code.spec.ts, login.spec.ts y
// request-code.captures.spec.ts.
// Contrato: plan VS-002 §3 P-4, §5.4, §5.7, §5.9, §5.10 (puntos 1 a 4, 7 y 8), §6.1 y §6.3; F-003 §5.2 (estados 2,
// 3, 4, 8 y 9 en parte); maqueta _project/design/F-003/mockup.html (.input[aria-invalid], .field-error, .alert*);
// design-system (Alert, iconos de 20 px aria-hidden).
// En P-4 el paso 2 solo muestra el mensaje neutro: aquí no se afirma nada sobre lo que agrega P-6. Los avisos del
// límite de envíos (P-5) están en request-code-limit-checks.ts.
import { expect, type APIRequestContext, type APIResponse, type Page, type Request } from "@playwright/test";
import {
  authorizedEmail,
  expectedHash,
  listOutbox,
  newOutboxFiles,
  readAccessCodes,
  readOutboxMail,
} from "./access-support";
import {
  emailInput,
  LOGIN_HEADING,
  LOGIN_TAB_TITLE,
  LONG_TEXT_255,
  openLogin,
  REQUEST_CODE_BUTTON,
  requestCodeButton,
} from "./login-checks";

const ELLIPSIS = String.fromCharCode(0x2026);
export const SENDING_BUTTON = `Enviando${ELLIPSIS}`;
export const INVALID_EMAIL_TEXT =
  "El correo no es válido. Escríbalo completo, como nombre@gmail.com, sin espacios ni tildes.";
export const NEUTRAL_TEXT =
  "Si el correo está autorizado, le llegará un código de 6 números. Si no lo ve en la bandeja de entrada, revise Spam y Promociones.";
export const REQUEST_ERROR_TEXT = "No se pudo enviar el código. Revise su conexión e inténtelo de nuevo en unos minutos.";

const MAIL_FROM = "ShortApp <onboarding@resend.dev>";
const MAIL_SUBJECT = "Su código de acceso a ShortApp";
const MAIL_TEXT =
  /^Su código de acceso a ShortApp es:\n\n([0-9]{6})\n\nVence en 10 minutos y sirve una sola vez\. Si usted no lo pidió, ignore este correo\.$/;

const ROUTE = "/api/login/code";
const ROUTE_PATTERN = "**/api/login/code";

export const SECURITY_HEADERS = {
  "x-frame-options": "DENY",
  "content-security-policy": "frame-ancestors 'none'",
  "x-content-type-options": "nosniff",
  "referrer-policy": "strict-origin-when-cross-origin",
};

export type Mock = { status: number; body: unknown } | "abort";
export const OK_MOCK: Mock = { status: 200, body: { email: "dueno@gmail.com" } };
export const SEND_FAILED_MOCK: Mock = { status: 503, body: { error: "EMAIL_SEND_FAILED" } };
export const INVALID_EMAIL_MOCK: Mock = { status: 400, body: { error: "INVALID_EMAIL" } };

type Submit = "click" | "enter";

// ---------------------------------------------------------------------------------------------------------------
// Peticiones y lectura de la pantalla
// ---------------------------------------------------------------------------------------------------------------

export function trackCodeRequests(page: Page): Request[] {
  const seen: Request[] = [];
  page.on("request", (request) => {
    if (new URL(request.url()).pathname === ROUTE) seen.push(request);
  });
  return seen;
}

/** Cierra la ventana de "no sale otra petición" con una petición centinela, sin esperas fijas (L-022). */
export async function flushRequests(page: Page): Promise<void> {
  await page.evaluate(() => fetch("/styles.css?request-sentinel=1", { cache: "no-store" }).then(() => null));
}

export async function expectRequestCount(page: Page, seen: Request[], count: number, why: string): Promise<void> {
  await expect.poll(() => seen.length, { message: why }).toBe(count);
  await flushRequests(page);
  expect(seen.length, `${why} (confirmado con la petición centinela)`).toBe(count);
}

export async function submit(page: Page, how: Submit): Promise<void> {
  if (how === "click") await requestCodeButton(page).click();
  else await emailInput(page).press("Enter");
}

/** Responde la ruta con lo indicado; con `hold`, la respuesta queda retenida hasta llamar release(). */
export async function mockRoute(page: Page, mock: Mock, hold = false): Promise<{ release: () => void }> {
  let release: () => void = () => {};
  const gate = hold ? new Promise<void>((resolve) => (release = resolve)) : Promise.resolve();
  await page.route(ROUTE_PATTERN, async (route) => {
    await gate;
    if (mock === "abort") await route.abort("internetdisconnected");
    else await route.fulfill({ status: mock.status, contentType: "application/json", body: JSON.stringify(mock.body) });
  });
  return { release: () => release() };
}

export async function readLogin(page: Page) {
  return page.evaluate(() => {
    const q = (id: string) => document.querySelector<HTMLElement>(`[data-testid="${id}"]`);
    const text = (el: HTMLElement | null) => (el ? el.innerText.replace(/\s+/g, " ").trim() : null);
    const input = q("email-input") as HTMLInputElement | null;
    const button = q("request-code-button");
    const alerts = [
      "code-wait-alert",
      "code-hourly-alert",
      "code-daily-alert",
      "request-error-alert",
      "code-requested-alert",
    ].flatMap((id) => {
      const el = q(id);
      return el ? [{ id, role: el.getAttribute("role"), text: text(el) }] : [];
    });
    return {
      value: input?.value ?? null,
      invalid: input?.getAttribute("aria-invalid") ?? null,
      describedBy: input?.getAttribute("aria-describedby") ?? null,
      error: text(q("email-error")),
      alerts,
      button: button
        ? {
            text: text(button),
            busy: button.getAttribute("aria-busy"),
            ariaDisabled: button.getAttribute("aria-disabled"),
            disabled: button.hasAttribute("disabled"),
          }
        : null,
      focus: document.activeElement?.getAttribute("data-testid") ?? null,
    };
  });
}

export const IDLE_BUTTON ={ text: REQUEST_CODE_BUTTON, busy: null, ariaDisabled: null, disabled: false };

export function invalidEmailState(value: string) {
  return {
    value,
    invalid: "true",
    describedBy: "email-error",
    error: INVALID_EMAIL_TEXT,
    alerts: [],
    button: IDLE_BUTTON,
    focus: "email-input",
  };
}

export function requestErrorState(value: string) {
  return {
    value,
    invalid: null,
    describedBy: null,
    error: null,
    alerts: [{ id: "request-error-alert", role: "alert", text: REQUEST_ERROR_TEXT }],
    button: IDLE_BUTTON,
    focus: "request-code-button",
  };
}

export async function expectLoginState(page: Page, expected: object, why: string): Promise<void> {
  await expect.poll(() => readLogin(page), { message: why }).toEqual(expected);
}

/** Paso 2 de P-4: el mensaje neutro y nada del paso 1 (§5.10 punto 2; §5.9). */
export async function expectCodeRequested(page: Page): Promise<void> {
  const alert = page.getByTestId("code-requested-alert");
  await expect(alert, "mensaje neutro (plan §6.1)").toHaveText(NEUTRAL_TEXT);
  await expect(alert, "el mensaje neutro se ve").toBeVisible();
  await expect(alert, "Alert info: role=status (plan §5.9)").toHaveAttribute("role", "status");
  const read = await page.evaluate(() => {
    const count = (selector: string) => document.querySelectorAll(selector).length;
    return {
      form: count('[data-testid="request-code-form"]'),
      emailInput: count('[data-testid="email-input"]'),
      requestButton: count('[data-testid="request-code-button"]'),
      lead: count('[data-testid="login-lead"]'),
      fieldError: count('[data-testid="email-error"]'),
      otherAlerts: count(
        '[data-testid="code-wait-alert"], [data-testid="code-hourly-alert"], [data-testid="code-daily-alert"], [data-testid="request-error-alert"]',
      ),
      headings: Array.from(document.querySelectorAll("h1"), (h) => (h.textContent ?? "").trim()),
      title: document.title,
    };
  });
  expect(read, "paso 2: sin el formulario del paso 1 ni su texto de apoyo; mismo h1 y título").toEqual({
    form: 0,
    emailInput: 0,
    requestButton: 0,
    lead: 0,
    fieldError: 0,
    otherAlerts: 0,
    headings: [LOGIN_HEADING],
    title: LOGIN_TAB_TITLE,
  });
}

async function expectNothingStored(outboxBefore: string[], why: string): Promise<void> {
  expect(await readAccessCodes(), `${why}: ningún código guardado`).toEqual([]);
  expect(await newOutboxFiles(outboxBefore), `${why}: ningún correo`).toEqual([]);
}

/** Un solo correo nuevo al autorizado, con el formato de §5.7 y §6.3, y su código guardado como huella. */
export async function expectOneMailAndPendingCode(outboxBefore: string[]): Promise<void> {
  const files = await newOutboxFiles(outboxBefore);
  expect(files, "exactamente 1 correo nuevo en la carpeta de correos").toHaveLength(1);
  expect(files[0], "nombre <Date.now()>-<6 hexadecimales>.json (plan §5.7)").toMatch(/^\d{13}-[0-9a-f]{6}\.json$/);
  const mail = await readOutboxMail(files[0]);
  expect(Object.keys(mail).sort(), "campos del correo (plan §5.7)").toEqual(["from", "subject", "text", "to"]);
  expect(mail.from, "remitente (plan §6.3)").toBe(MAIL_FROM);
  expect(mail.subject, "asunto (plan §6.3)").toBe(MAIL_SUBJECT);
  expect(mail.to === authorizedEmail(), "el correo va a AUTHORIZED_EMAIL (no se muestra el valor)").toBe(true);
  expect(mail.text, "cuerpo exacto con el código en su propia línea (plan §6.3)").toMatch(MAIL_TEXT);
  const code = MAIL_TEXT.exec(mail.text)![1];
  const rows = await readAccessCodes();
  expect(rows, "1 código guardado").toHaveLength(1);
  expect(
    {
      hashOfSentCode: rows[0].code_hash === expectedHash(code),
      lifetimeMs: rows[0].expires_at.getTime() - rows[0].created_at.getTime(),
      used: rows[0].used_at,
      voided: rows[0].voided_at,
    },
    "pendiente, vence a los 10 minutos y es la huella del código enviado (plan §5.1, §5.6)",
  ).toEqual({ hashOfSentCode: true, lifetimeMs: 600_000, used: null, voided: null });
}

// ---------------------------------------------------------------------------------------------------------------
// Escenarios contra el servidor real (necesitan las tablas vacías)
// ---------------------------------------------------------------------------------------------------------------

/** TC-058 (parte de P-4): pedir con el correo autorizado. */
export async function scenarioAuthorizedRequest(page: Page, how: Submit): Promise<void> {
  const typed = authorizedEmail();
  const outboxBefore = await listOutbox();
  await openLogin(page);
  const seen = trackCodeRequests(page);
  const url = page.url();
  const historyLength = await page.evaluate(() => history.length);
  await emailInput(page).fill(typed);
  await submit(page, how);
  await expect.poll(() => seen.length, { message: "Enviar saca POST /api/login/code (plan §5.10, 1)" }).toBe(1);
  const response = await seen[0].response();
  expect(response?.status(), "pedido aceptado: 200 (plan §5.4)").toBe(200);
  const body = (await response!.json()) as { email?: unknown };
  expect(
    { keys: Object.keys(body), sameEmail: body.email === typed },
    "cuerpo {email: lo escrito} (plan §5.4; no se muestra el valor)",
  ).toEqual({ keys: ["email"], sameEmail: true });
  await expectCodeRequested(page);
  await expectRequestCount(page, seen, 1, "una sola petición");
  expect(page.url(), "no cambia la dirección (plan §5.10, 2)").toBe(url);
  expect(await page.evaluate(() => history.length), "no agrega historial (plan §5.10, 2)").toBe(historyLength);
  await expectOneMailAndPendingCode(outboxBefore);
}

/** §5.10 punto 8: recargar después de pedir el código vuelve al paso 1 vacío, sin pedir otro. */
export async function scenarioReloadAfterRequest(page: Page): Promise<void> {
  await openLogin(page);
  const seen = trackCodeRequests(page);
  await emailInput(page).fill(authorizedEmail());
  await submit(page, "click");
  await expectCodeRequested(page);
  await page.reload();
  await page.waitForLoadState("networkidle");
  await expect(emailInput(page), "recargar muestra el paso 1 con el foco en Correo").toBeFocused();
  await expectLoginState(
    page,
    { value: "", invalid: null, describedBy: null, error: null, alerts: [], button: IDLE_BUTTON, focus: "email-input" },
    "paso 1 vacío tras recargar (plan §5.10, 8)",
  );
  await expectRequestCount(page, seen, 1, "recargar no pide otro código");
}

/** TC-067 y estado 3: el servidor rechaza el formato. */
export async function scenarioInvalidEmail(page: Page, how: Submit, typed: string): Promise<void> {
  const outboxBefore = await listOutbox();
  await openLogin(page);
  const seen = trackCodeRequests(page);
  const url = page.url();
  await emailInput(page).fill(typed);
  await submit(page, how);
  await expect.poll(() => seen.length, { message: "Enviar saca POST /api/login/code (plan §5.10, 1)" }).toBe(1);
  expect(seen[0].postDataJSON(), "se envía lo escrito, tal cual (plan §5.10, 1)").toEqual({ email: typed });
  const response = await seen[0].response();
  expect(
    { status: response?.status(), body: await response?.json() },
    "400 INVALID_EMAIL (plan §5.4)",
  ).toEqual({ status: 400, body: { error: "INVALID_EMAIL" } });
  await expectLoginState(page, invalidEmailState(typed), "error exacto bajo Correo y foco en Correo (estado 3)");
  await expect(page.getByTestId("email-error"), "el error se ve").toBeVisible();
  await expect(page.getByTestId("login-lead"), "sigue en el paso 1").toBeVisible();
  await expect(page.getByTestId("code-requested-alert"), "sin mensaje neutro").toHaveCount(0);
  expect(page.url(), "sigue en la pantalla de entrada").toBe(url);
  await expectRequestCount(page, seen, 1, "una sola petición");
  await expectNothingStored(outboxBefore, "formato inválido");
}

/** Estado 3, dibujo (maqueta .input[aria-invalid] y .field-error), en claro. */
export async function scenarioInvalidEmailStyle(page: Page): Promise<void> {
  await page.emulateMedia({ colorScheme: "light" });
  await mockRoute(page, INVALID_EMAIL_MOCK);
  await openLogin(page);
  await emailInput(page).fill("dueno@gmail");
  await submit(page, "click");
  await expectLoginState(page, invalidEmailState("dueno@gmail"), "estado 3");
  const read = await page.evaluate(() => {
    const input = document.querySelector('[data-testid="email-input"]')!;
    const error = document.querySelector('[data-testid="email-error"]')!;
    const cs = getComputedStyle(input);
    const icon = error.querySelector('[aria-hidden="true"]')?.getBoundingClientRect();
    return {
      errorId: error.id,
      border: `${cs.borderTopWidth} ${cs.borderTopStyle} ${cs.borderTopColor}`,
      textColor: getComputedStyle(error).color,
      icon: icon ? `${icon.width}x${icon.height}` : null,
      below: error.getBoundingClientRect().top >= input.getBoundingClientRect().bottom,
    };
  });
  expect(read, "borde de 2 px en color de peligro, mensaje con icono de 20 px debajo del campo").toEqual({
    errorId: "email-error",
    border: "2px solid rgb(185, 28, 28)",
    textColor: "rgb(185, 28, 28)",
    icon: "20x20",
    below: true,
  });
}

/** Estado 4: 255 caracteres; mismo error y el campo no se ensancha. */
export async function scenarioLongEmail(page: Page, width: number): Promise<void> {
  expect(LONG_TEXT_255.length, "el correo de borde tiene 255 caracteres (L-035)").toBe(255);
  const outboxBefore = await listOutbox();
  await page.setViewportSize({ width, height: 800 });
  await openLogin(page);
  const measure = () =>
    page.evaluate(() => {
      const box = (id: string) => document.querySelector(`[data-testid="${id}"]`)!.getBoundingClientRect();
      const form = box("request-code-form");
      const input = box("email-input");
      return {
        formWidth: form.width,
        inputWidth: input.width,
        inside: input.left >= form.left && input.right <= form.right,
        noScroll: document.documentElement.scrollWidth <= document.documentElement.clientWidth,
      };
    });
  const before = await measure();
  const seen = trackCodeRequests(page);
  await emailInput(page).fill(LONG_TEXT_255);
  await submit(page, "enter");
  await expect.poll(() => seen.length, { message: "Enviar saca POST /api/login/code" }).toBe(1);
  expect(seen[0].postDataJSON(), "los 255 caracteres se envían completos, sin recortar").toEqual({ email: LONG_TEXT_255 });
  await expectLoginState(page, invalidEmailState(LONG_TEXT_255), "255 caracteres: el mismo error (estado 4)");
  const after = await measure();
  expect(after, `a ${width} px el campo no se ensancha ni desborda`).toEqual({ ...before, inside: true, noScroll: true });
  await expectNothingStored(outboxBefore, "correo de 255 caracteres");
}

// ---------------------------------------------------------------------------------------------------------------
// Escenarios de pantalla con la respuesta simulada
// ---------------------------------------------------------------------------------------------------------------

/** Estado 2: respuesta retenida. "Enviando…", y ni otro clic ni otro Enter mandan otra petición. */
export async function scenarioSending(page: Page, how: Submit): Promise<void> {
  const typed = "  Dueno@gmail.com ";
  const { release } = await mockRoute(page, SEND_FAILED_MOCK, true);
  await openLogin(page);
  const seen = trackCodeRequests(page);
  await emailInput(page).fill(typed);
  await submit(page, how);
  await expect.poll(() => seen.length, { message: "Enviar saca POST /api/login/code (plan §5.10, 1)" }).toBe(1);
  expect(
    {
      method: seen[0].method(),
      json: (seen[0].headers()["content-type"] ?? "").startsWith("application/json"),
      body: seen[0].postDataJSON(),
    },
    "POST JSON con lo escrito, tal cual (plan §5.10, 1)",
  ).toEqual({ method: "POST", json: true, body: { email: typed } });

  const sending = {
    value: typed,
    invalid: null,
    describedBy: null,
    error: null,
    alerts: [],
    button: { text: SENDING_BUTTON, busy: "true", ariaDisabled: "true", disabled: false },
  };
  await expect
    .poll(async () => ({ ...(await readLogin(page)), focus: undefined }), { message: "estado 2 (plan §5.9)" })
    .toEqual(sending);
  await expect(requestCodeButton(page).locator('[aria-hidden="true"]'), "rueda de carga aria-hidden").toBeVisible();
  if (how === "click") await expect(requestCodeButton(page), "el foco se queda en el botón").toBeFocused();

  await requestCodeButton(page).click({ force: true }); // L-032
  await flushRequests(page);
  expect(seen.length, "otro clic mientras envía no manda otra petición").toBe(1);
  await requestCodeButton(page).press("Enter");
  await flushRequests(page);
  expect(seen.length, "Enter sobre el botón mientras envía no manda otra petición").toBe(1);
  await emailInput(page).press("Enter");
  await flushRequests(page);
  expect(seen.length, "Enter en Correo mientras envía no manda otra petición").toBe(1);

  release();
  await expect(page.getByTestId("request-error-alert"), "llega la respuesta").toBeVisible();
  await expect(requestCodeButton(page), "el botón vuelve a reposo").toHaveText(REQUEST_CODE_BUTTON);
  await requestCodeButton(page).click();
  await expectRequestCount(page, seen, 2, "después de la respuesta se puede volver a enviar");
}

/** §5.10 punto 1: al enviar otra vez desaparecen el error o el aviso anteriores. */
export async function scenarioResubmitClears(page: Page, previous: "fieldError" | "generalError"): Promise<void> {
  const first = previous === "fieldError" ? INVALID_EMAIL_MOCK : SEND_FAILED_MOCK;
  await mockRoute(page, first);
  await openLogin(page);
  const seen = trackCodeRequests(page);
  await emailInput(page).fill("dueno@gmail.com");
  await submit(page, "click");
  const shown = page.getByTestId(previous === "fieldError" ? "email-error" : "request-error-alert");
  await expect(shown, "primero se ve el mensaje anterior").toBeVisible();
  await page.unroute(ROUTE_PATTERN);
  const { release } = await mockRoute(page, OK_MOCK, true);
  await submit(page, "click");
  await expect.poll(() => seen.length, { message: "segundo envío" }).toBe(2);
  await expect
    .poll(async () => ({ ...(await readLogin(page)), focus: undefined }), {
      message: "mientras envía otra vez no queda el mensaje anterior ni el borde de error",
    })
    .toEqual({
      value: "dueno@gmail.com",
      invalid: null,
      describedBy: null,
      error: null,
      alerts: [],
      button: { text: SENDING_BUTTON, busy: "true", ariaDisabled: "true", disabled: false },
    });
  release();
  await expectCodeRequested(page);
}

/** §5.10 punto 7: los mensajes siguen visibles mientras se escribe o se borra. */
export async function scenarioMessageStaysWhileTyping(page: Page, kind: "fieldError" | "generalError"): Promise<void> {
  await mockRoute(page, kind === "fieldError" ? INVALID_EMAIL_MOCK : SEND_FAILED_MOCK);
  await openLogin(page);
  const seen = trackCodeRequests(page);
  await emailInput(page).fill("dueno@gmail");
  await submit(page, "click");
  const state = kind === "fieldError" ? invalidEmailState : requestErrorState;
  await expectLoginState(page, state("dueno@gmail"), "mensaje visible");
  await emailInput(page).press("End");
  await emailInput(page).pressSequentially(".com");
  await expectLoginState(page, { ...state("dueno@gmail.com"), focus: "email-input" }, "escribir no quita el mensaje");
  await emailInput(page).press("ControlOrMeta+a");
  await emailInput(page).press("Backspace");
  await expectLoginState(page, { ...state(""), focus: "email-input" }, "borrar no quita el mensaje");
  await expectRequestCount(page, seen, 1, "escribir y borrar no envían");
}

/** TC-105 y §5.10 punto 4: cualquier otra respuesta o un fallo de red muestran el error general. */
export async function scenarioGeneralError(page: Page, mock: Mock, how: Submit): Promise<void> {
  await mockRoute(page, mock);
  await openLogin(page);
  const seen = trackCodeRequests(page);
  const url = page.url();
  await emailInput(page).fill("dueno@gmail.com");
  await submit(page, how);
  await expect.poll(() => seen.length, { message: "Enviar saca POST /api/login/code" }).toBe(1);
  await expectLoginState(
    page,
    requestErrorState("dueno@gmail.com"),
    "error general exacto con role=alert, foco en Enviar código, correo conservado (estado 8)",
  );
  await expect(page.getByTestId("request-error-alert"), "el aviso se ve").toBeVisible();
  await expect(page.getByTestId("code-requested-alert"), "sin mensaje neutro").toHaveCount(0);
  await expect(page.getByTestId("login-lead"), "sigue en el paso 1").toBeVisible();
  await expect(page.getByTestId("verify-code-form"), "sin pantalla del código").toHaveCount(0);
  await expect(page.getByTestId("access-code-input"), "sin campo del código").toHaveCount(0);
  expect(page.url(), "sigue en la pantalla de entrada").toBe(url);
  await expectRequestCount(page, seen, 1, "una sola petición, sin reintentos");
}

type Scheme = "light" | "dark";

export async function readAlert(page: Page, testId: string) {
  return page.evaluate((id) => {
    const alert = document.querySelector(`[data-testid="${id}"]`)!;
    const cs = getComputedStyle(alert);
    const rect = alert.getBoundingClientRect();
    const iconElement = alert.querySelector('[aria-hidden="true"]');
    const icon = iconElement?.getBoundingClientRect();
    const root = document.documentElement;
    return {
      style: {
        width: [cs.borderTopWidth, cs.borderRightWidth, cs.borderBottomWidth, cs.borderLeftWidth],
        color: [cs.borderTopColor, cs.borderRightColor, cs.borderBottomColor, cs.borderLeftColor],
        borderStyle: cs.borderLeftStyle,
        radius: cs.borderTopLeftRadius,
        padding: [cs.paddingTop, cs.paddingRight, cs.paddingBottom, cs.paddingLeft],
        background: cs.backgroundColor,
        text: cs.color,
        icon: icon ? `${icon.width}x${icon.height}` : null,
      },
      alertWidth: rect.width,
      viewport: root.clientWidth,
      noScroll: root.scrollWidth <= root.clientWidth,
    };
  }, testId);
}

/** Alert danger (maqueta .alert-danger), debajo del formulario. */
export async function scenarioGeneralErrorStyle(page: Page): Promise<void> {
  await page.emulateMedia({ colorScheme: "light" });
  await mockRoute(page, SEND_FAILED_MOCK);
  await openLogin(page);
  await emailInput(page).fill("dueno@gmail.com");
  await submit(page, "click");
  await expect(page.getByTestId("request-error-alert"), "aviso visible").toBeVisible();
  const border = "rgb(252, 165, 165)";
  expect((await readAlert(page, "request-error-alert")).style, "Alert danger (maqueta F-003)").toEqual({
    width: ["1px", "1px", "1px", "4px"],
    color: [border, border, border, border],
    borderStyle: "solid",
    radius: "6px",
    padding: ["16px", "16px", "16px", "16px"],
    background: "rgb(254, 242, 242)",
    text: "rgb(185, 28, 28)",
    icon: "20x20",
  });
  const below = await page.evaluate(
    () =>
      document.querySelector('[data-testid="request-error-alert"]')!.getBoundingClientRect().top >=
      document.querySelector('[data-testid="request-code-form"]')!.getBoundingClientRect().bottom,
  );
  expect(below, "el aviso va debajo del formulario (F-003 §5.1)").toBe(true);
}

const INFO_COLORS = {
  light: { background: "rgb(255, 255, 255)", text: "rgb(24, 24, 27)", border: "rgb(228, 228, 231)" },
  dark: { background: "rgb(9, 9, 11)", text: "rgb(250, 250, 250)", border: "rgb(39, 39, 42)" },
};

/** Estado 9 (parte de P-4): Alert info (maqueta .alert-info) en la columna de 480 px. */
export async function scenarioInfoAlertStyle(page: Page, width: number, scheme: Scheme): Promise<void> {
  await page.setViewportSize({ width, height: 800 });
  await page.emulateMedia({ colorScheme: scheme });
  await mockRoute(page, OK_MOCK);
  await openLogin(page);
  await emailInput(page).fill("dueno@gmail.com");
  await submit(page, "click");
  await expectCodeRequested(page);
  const read = await readAlert(page, "code-requested-alert");
  const colors = INFO_COLORS[scheme];
  const accent = "rgb(113, 113, 122)"; // --color-border-input, igual en los dos modos
  expect(read.style, `Alert info en modo ${scheme}: sin color de estado, franja de 4 px, icono de 20 px`).toEqual({
    width: ["1px", "1px", "1px", "4px"],
    color: [colors.border, colors.border, colors.border, accent],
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
}

// ---------------------------------------------------------------------------------------------------------------
// TC-075: encabezados y respuestas de la ruta (con request, sin pantalla)
// ---------------------------------------------------------------------------------------------------------------

function pick(headers: Record<string, string>) {
  return Object.fromEntries(Object.keys(SECURITY_HEADERS).map((name) => [name, headers[name]]));
}

export async function expectRouteResponse(response: APIResponse, status: number): Promise<unknown> {
  expect(response.status(), `POST ${ROUTE} responde ${status} (plan §5.4)`).toBe(status);
  const headers = response.headers();
  expect(pick(headers), "los 4 encabezados de D-026").toEqual(SECURITY_HEADERS);
  expect(headers["cache-control"], "Cache-Control: no-store (plan §5.4)").toBe("no-store");
  expect(headers["content-type"] ?? "", "respuesta JSON").toMatch(/^application\/json/);
  return response.json();
}

export async function scenarioLoginPageHeaders(request: APIRequestContext): Promise<void> {
  const response = await request.get("/login");
  expect(response.status(), "GET /login responde 200").toBe(200);
  expect(pick(response.headers()), "los 4 encabezados de D-026 en la pantalla de entrada").toEqual(SECURITY_HEADERS);
}

export async function scenarioAcceptedAuthorized(request: APIRequestContext): Promise<void> {
  const outboxBefore = await listOutbox();
  const email = authorizedEmail();
  const response = await request.post(ROUTE, { data: { email } });
  const body = (await expectRouteResponse(response, 200)) as { email?: unknown };
  expect(
    { keys: Object.keys(body), sameEmail: body.email === email },
    "cuerpo {email} (plan §5.4; no se muestra el valor)",
  ).toEqual({ keys: ["email"], sameEmail: true });
  await expectOneMailAndPendingCode(outboxBefore);
}

export async function scenarioAcceptedOther(request: APIRequestContext): Promise<void> {
  const outboxBefore = await listOutbox();
  const response = await request.post(ROUTE, { data: { email: " otra.persona@gmail.com " } });
  expect(await expectRouteResponse(response, 200), "respuesta neutra (plan §5.4)").toEqual({
    email: "otra.persona@gmail.com",
  });
  await expectNothingStored(outboxBefore, "otro correo (C-011)");
}

export async function scenarioRejectedInvalidEmail(request: APIRequestContext): Promise<void> {
  const outboxBefore = await listOutbox();
  const response = await request.post(ROUTE, { data: { email: "dueno@gmail" } });
  expect(await expectRouteResponse(response, 400), "cuerpo exacto").toEqual({ error: "INVALID_EMAIL" });
  await expectNothingStored(outboxBefore, "formato inválido");
}

export type BadBody = "textPlain" | "form" | "brokenJson";

/** El cuerpo va como bytes para que Playwright no lo convierta. Lleva el correo autorizado: si se aceptara, enviaría. */
export async function scenarioRejectedBody(request: APIRequestContext, kind: BadBody): Promise<void> {
  const outboxBefore = await listOutbox();
  const email = authorizedEmail();
  const cases = {
    textPlain: { type: "text/plain", body: JSON.stringify({ email }) },
    form: { type: "application/x-www-form-urlencoded", body: `email=${encodeURIComponent(email)}` },
    brokenJson: { type: "application/json", body: JSON.stringify({ email }).slice(0, -1) },
  };
  const { type, body } = cases[kind];
  const response = await request.post(ROUTE, { headers: { "content-type": type }, data: Buffer.from(body) });
  expect(await expectRouteResponse(response, 400), "cuerpo exacto").toEqual({ error: "INVALID_BODY" });
  await expectNothingStored(outboxBefore, `cuerpo rechazado (${kind})`);
}
