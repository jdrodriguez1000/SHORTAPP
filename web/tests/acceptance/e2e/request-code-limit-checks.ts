// Escenarios de pantalla y de ruta del límite de envíos (VS-002, lote 5, paso P-5). Los usan request-code.spec.ts y
// request-code.captures.spec.ts.
// Contrato: plan VS-002 §3 P-5, §5.3, §5.4, §5.9 (code-wait-alert, code-hourly-alert, code-daily-alert), §5.10 (puntos
// 1, 3, 4 y 7) y §6.1; F-003 §5.2 (estados 5, 6 y 7); maqueta _project/design/F-003/mockup.html (.alert-warning).
import { expect, type APIRequestContext, type Page } from "@playwright/test";
import { authorizedEmail, listOutbox, newOutboxFiles, readAccessCodes, readCodeRequests } from "./access-support";
import { emailInput, openLogin, requestCodeButton } from "./login-checks";
import {
  expectCodeRequested,
  expectLoginState,
  expectRequestCount,
  expectRouteResponse,
  IDLE_BUTTON,
  INVALID_EMAIL_MOCK,
  invalidEmailState,
  mockRoute,
  OK_MOCK,
  readAlert,
  readLogin,
  requestErrorState,
  SEND_FAILED_MOCK,
  SENDING_BUTTON,
  submit,
  trackCodeRequests,
  type Mock,
} from "./request-code-checks";

const ROUTE = "/api/login/code";
const ROUTE_PATTERN = "**/api/login/code";
const TYPED = "dueno@gmail.com";

function limit(state: number, tc: string, error: string, testId: string, text: string) {
  const mock: Mock = { status: 429, body: { error } };
  return { state, tc, error, testId, text, mock };
}

export const WAIT = limit(
  5,
  "TC-072",
  "CODE_REQUEST_TOO_SOON",
  "code-wait-alert",
  "Ya se pidió un código hace menos de un minuto. Espere un momento antes de pedir otro.",
);
export const HOURLY = limit(
  6,
  "TC-071",
  "HOURLY_CODE_LIMIT",
  "code-hourly-alert",
  "Se pidieron demasiados códigos en la última hora. Inténtelo de nuevo dentro de una hora.",
);
export const DAILY = limit(
  7,
  "TC-102",
  "DAILY_CODE_LIMIT",
  "code-daily-alert",
  "Se alcanzó el máximo de 20 códigos por día. Podrá pedir otro desde las 19:00, hora de Colombia.",
);
export const LIMITS = [WAIT, HOURLY, DAILY];
export type LimitAlert = (typeof LIMITS)[number];

function limitState(alert: LimitAlert, value: string) {
  return {
    value,
    invalid: null,
    describedBy: null,
    error: null,
    alerts: [{ id: alert.testId, role: "status", text: alert.text }],
    button: IDLE_BUTTON,
    focus: "request-code-button",
  };
}

/** Estados 5, 6 y 7: el aviso exacto, en el paso 1, con el correo conservado y el foco en Enviar código. */
export async function scenarioLimitAlert(page: Page, alert: LimitAlert, how: "click" | "enter"): Promise<void> {
  await mockRoute(page, alert.mock);
  await openLogin(page);
  const seen = trackCodeRequests(page);
  const url = page.url();
  await emailInput(page).fill(TYPED);
  await submit(page, how);
  await expect.poll(() => seen.length, { message: "Enviar saca POST /api/login/code" }).toBe(1);
  await expectLoginState(page, limitState(alert, TYPED), `estado ${alert.state}: aviso exacto y foco en el botón`);
  await expect(page.getByTestId(alert.testId), "el aviso se ve").toBeVisible();
  await expect(page.getByTestId("login-lead"), "sigue en el paso 1").toBeVisible();
  await expect(page.getByTestId("code-requested-alert"), "sin mensaje neutro").toHaveCount(0);
  await expect(page.getByTestId("verify-code-form"), "sin pantalla del código").toHaveCount(0);
  await expect(page.getByTestId("access-code-input"), "sin campo del código").toHaveCount(0);
  expect(page.url(), "sigue en la pantalla de entrada").toBe(url);
  await expectRequestCount(page, seen, 1, "una sola petición, sin reintentos");
}

export const WARNING_COLORS = {
  light: { background: "rgb(255, 251, 235)", text: "rgb(146, 64, 14)", border: "rgb(245, 158, 11)" },
  dark: { background: "rgb(66, 32, 6)", text: "rgb(252, 211, 77)", border: "rgb(180, 83, 9)" },
};

/** Alert warning (maqueta .alert-warning), debajo del formulario y en la columna de 480 px. */
export async function scenarioLimitAlertStyle(
  page: Page,
  alert: LimitAlert,
  width: number,
  scheme: "light" | "dark",
): Promise<void> {
  await page.setViewportSize({ width, height: 800 });
  await page.emulateMedia({ colorScheme: scheme });
  await mockRoute(page, alert.mock);
  await openLogin(page);
  await emailInput(page).fill(TYPED);
  await submit(page, "click");
  await expect(page.getByTestId(alert.testId), "aviso visible").toBeVisible();
  const read = await readAlert(page, alert.testId);
  const colors = WARNING_COLORS[scheme];
  expect(read.style, `Alert warning en modo ${scheme}: franja de 4 px e icono de 20 px`).toEqual({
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
  const below = await page.evaluate(
    (id) =>
      document.querySelector(`[data-testid="${id}"]`)!.getBoundingClientRect().top >=
      document.querySelector('[data-testid="request-code-form"]')!.getBoundingClientRect().bottom,
    alert.testId,
  );
  expect(below, "el aviso va debajo del formulario (F-003 §5.1)").toBe(true);
}

/** §5.10 punto 7: el aviso sigue visible mientras se escribe y se borra. */
export async function scenarioLimitStaysWhileTyping(page: Page, alert: LimitAlert): Promise<void> {
  await mockRoute(page, alert.mock);
  await openLogin(page);
  const seen = trackCodeRequests(page);
  await emailInput(page).fill(TYPED);
  await submit(page, "click");
  await expectLoginState(page, limitState(alert, TYPED), "aviso visible");
  await emailInput(page).press("End");
  await emailInput(page).pressSequentially(".co");
  await expectLoginState(
    page,
    { ...limitState(alert, `${TYPED}.co`), focus: "email-input" },
    "escribir no quita el aviso",
  );
  await emailInput(page).press("ControlOrMeta+a");
  await emailInput(page).press("Backspace");
  await expectLoginState(page, { ...limitState(alert, ""), focus: "email-input" }, "borrar no quita el aviso");
  await expectRequestCount(page, seen, 1, "escribir y borrar no envían");
}

/** §5.10 punto 1: al enviar otra vez desaparece el aviso; si se acepta, se pasa al paso 2. */
export async function scenarioLimitResubmit(page: Page, alert: LimitAlert): Promise<void> {
  await mockRoute(page, alert.mock);
  await openLogin(page);
  const seen = trackCodeRequests(page);
  await emailInput(page).fill(TYPED);
  await submit(page, "click");
  await expect(page.getByTestId(alert.testId), "primero se ve el aviso").toBeVisible();
  await page.unroute(ROUTE_PATTERN);
  const { release } = await mockRoute(page, OK_MOCK, true);
  await submit(page, "click");
  await expect.poll(() => seen.length, { message: "segundo envío" }).toBe(2);
  await expect
    .poll(async () => ({ ...(await readLogin(page)), focus: undefined }), {
      message: "mientras envía otra vez no queda el aviso",
    })
    .toEqual({
      value: TYPED,
      invalid: null,
      describedBy: null,
      error: null,
      alerts: [],
      button: { text: SENDING_BUTTON, busy: "true", ariaDisabled: "true", disabled: false },
    });
  release();
  await expectCodeRequested(page);
}

/** §5.10 punto 7: un mensaje a la vez; cada respuesta reemplaza el anterior, también entre avisos y errores. */
export async function scenarioOneMessageAtATime(page: Page): Promise<void> {
  await openLogin(page);
  await emailInput(page).fill(TYPED);
  const steps: { mock: Mock; state: object; name: string }[] = [
    { name: "error de correo", mock: INVALID_EMAIL_MOCK, state: invalidEmailState(TYPED) },
    { name: "aviso de espera", mock: WAIT.mock, state: limitState(WAIT, TYPED) },
    { name: "máximo por hora", mock: HOURLY.mock, state: limitState(HOURLY, TYPED) },
    { name: "máximo por día", mock: DAILY.mock, state: limitState(DAILY, TYPED) },
    { name: "error general", mock: SEND_FAILED_MOCK, state: requestErrorState(TYPED) },
    { name: "otra vez el aviso de espera", mock: WAIT.mock, state: limitState(WAIT, TYPED) },
    { name: "otra vez el error de correo", mock: INVALID_EMAIL_MOCK, state: invalidEmailState(TYPED) },
  ];
  for (const step of steps) {
    await page.unroute(ROUTE_PATTERN);
    await mockRoute(page, step.mock);
    await requestCodeButton(page).click();
    await expectLoginState(page, step.state, `solo se ve: ${step.name}`);
  }
}

// ---------------------------------------------------------------------------------------------------------------
// Contra el servidor real (necesitan las tablas vacías). L-042: el correo autorizado no se muestra.
// ---------------------------------------------------------------------------------------------------------------

/** Lo que no debe cambiar con un pedido rechazado por el límite: 1 correo, el mismo código pendiente, 1 pedido. */
async function expectOnlyFirstRequestStored(outboxBefore: string[], codesBefore: object[]): Promise<void> {
  expect(await newOutboxFiles(outboxBefore), "ningún correo más: solo el del primer pedido").toHaveLength(1);
  const codes = await readAccessCodes();
  expect(codes, "los códigos no cambian").toEqual(codesBefore);
  expect(
    codes.map((row) => ({ used: row.used_at, voided: row.voided_at })),
    "el código del primer pedido sigue pendiente",
  ).toEqual([{ used: null, voided: null }]);
  expect(await readCodeRequests(), "solo el pedido aceptado queda registrado (plan §5.3)").toHaveLength(1);
}

/**
 * TC-072: dos pedidos seguidos con el correo autorizado. Tras el primero la pantalla está en el paso 2, así que la
 * segunda vez se vuelve a abrir /login (en P-5 no hay otra forma de volver).
 */
export async function scenarioSecondRequestTooSoon(page: Page, how: "click" | "enter"): Promise<void> {
  const email = authorizedEmail();
  const outboxBefore = await listOutbox();
  await openLogin(page);
  await emailInput(page).fill(email);
  await submit(page, how);
  await expectCodeRequested(page);
  const codesBefore = await readAccessCodes();
  expect(codesBefore, "preparación: 1 código del primer pedido").toHaveLength(1);

  await openLogin(page);
  const seen = trackCodeRequests(page);
  await emailInput(page).fill(email);
  await submit(page, how);
  await expect.poll(() => seen.length, { message: "segundo pedido" }).toBe(1);
  const response = await seen[0].response();
  expect(response?.status(), "segundo pedido inmediato: 429 (plan §5.4)").toBe(429);
  expect(await response!.json(), "cuerpo exacto").toEqual({ error: WAIT.error });
  await expect(page.getByTestId(WAIT.testId), "aviso de espera exacto (CA-24)").toHaveText(WAIT.text);
  await expect
    .poll(
      async () => {
        const read = await readLogin(page);
        return { ...read, value: read.value === email };
      },
      { message: "estado 5: solo el aviso, correo conservado y foco en el botón" },
    )
    .toEqual({ ...limitState(WAIT, ""), value: true });
  await expect(page.getByTestId("code-requested-alert"), "sin mensaje neutro").toHaveCount(0);
  await expectOnlyFirstRequestStored(outboxBefore, codesBefore);
}

/** TC-075 (aviso de espera): los 4 encabezados y la respuesta exacta del 429. */
export async function scenarioTooSoonHeaders(request: APIRequestContext): Promise<void> {
  const email = authorizedEmail();
  const outboxBefore = await listOutbox();
  const first = await request.post(ROUTE, { data: { email } });
  expect(first.status(), "primer pedido aceptado").toBe(200);
  await first.body(); // L-075: se lee para no dejar la respuesta abierta.
  const codesBefore = await readAccessCodes();

  const second = await request.post(ROUTE, { data: { email } });
  expect(await expectRouteResponse(second, 429), "cuerpo exacto").toEqual({ error: WAIT.error });
  await expectOnlyFirstRequestStored(outboxBefore, codesBefore);
}
