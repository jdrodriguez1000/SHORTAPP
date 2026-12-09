// Escenarios de "Ver la dirección corta y copiarla" (VS-001, lote 6, paso P-7). Los usan shorten.spec.ts y
// shorten.captures.spec.ts. Están en un módulo aparte para correrlos también contra una página de referencia y
// contra daños a propósito (autorrevisión del tester, punto 9), sin repetirlos.
// Contrato: plan VS-001 §3 P-7, §5.4 (POST /api/links), §5.5 (identificadores y "Comportamiento del envío") y §6.1
// (textos exactos); F-001 §5.1, §5.2 (estados 4 a 9, 11, 12 y 13), §5.5 (anchos) y §5.6 (transiciones);
// maqueta aprobada _project/design/F-001/mockup.html (.input[aria-invalid], .field-error, .alert-danger, .short-url,
// reglas de celular por debajo de 640 px).
// Caracteres especiales por su código (la herramienta de edición convierte los escapes "\u" en el carácter real):
// A_ACUTE = U+00E1, E_ACUTE = U+00E9, I_ACUTE = U+00ED, O_ACUTE = U+00F3, ELLIPSIS = U+2026 (plan §6: un solo carácter).
// Datos: cada dirección que se crea de verdad es única por corrida (plan §5.6); ninguna prueba supone la base vacía.
import { expect, type Page, type Request, type Route } from "@playwright/test";
import { DESCRIPTION_LABEL, SHORTEN_BUTTON, descriptionInput, longUrlInput, openPanel } from "./shorten-form-checks";

const A_ACUTE = String.fromCharCode(0x00e1);
const E_ACUTE = String.fromCharCode(0x00e9);
const I_ACUTE = String.fromCharCode(0x00ed);
const O_ACUTE = String.fromCharCode(0x00f3);
const ELLIPSIS = String.fromCharCode(0x2026);

// Textos exactos (plan §6.1).
export const SENDING_BUTTON = `Acortando${ELLIPSIS}`;
export const MSG_LONG_URL_INVALID = `La direcci${O_ACUTE}n larga no es v${A_ACUTE}lida. Debe empezar por http:// o https://, tener un dominio como ejemplo.com y no tener espacios.`;
export const MSG_LONG_URL_TOO_LONG = `La direcci${O_ACUTE}n larga es demasiado larga. El m${A_ACUTE}ximo es 2048 caracteres.`;
export const MSG_DESCRIPTION_REQUIRED = `La descripci${O_ACUTE}n es obligatoria.`;
export const MSG_DESCRIPTION_TOO_LONG = `La descripci${O_ACUTE}n es demasiado larga. El m${A_ACUTE}ximo es 150 caracteres.`;
export const MSG_GENERAL_ERROR = `No se pudo crear el enlace. Revise su conexi${O_ACUTE}n e int${E_ACUTE}ntelo de nuevo.`;
export const RESULT_TITLE = "Enlace creado";
export const SHORT_URL_LABEL = `Direcci${O_ACUTE}n corta`;
export const COPY_BUTTON = "Copiar";
export const COPIED_MESSAGE = `Direcci${O_ACUTE}n corta copiada.`;

// Datos de los casos.
export const TC001_DESCRIPTION = `Art${I_ACUTE}culo de prueba`;
const URL_PREFIX = "https://ejemplo.com/";
/** 2049 caracteres con formato válido (A-009 + 1). */
export const LONG_URL_2049 = `${URL_PREFIX}${"a".repeat(2049 - URL_PREFIX.length)}`;
const DESCRIPTION_PREFIX = `Notas de la reuni${O_ACUTE}n `;
/** 151 caracteres, contados como puntos de código, sin espacios al inicio ni al final (A-003 + 1; plan §5.1.1). */
export const DESCRIPTION_151 = `${DESCRIPTION_PREFIX}${"x".repeat(151 - Array.from(DESCRIPTION_PREFIX).length)}`;
if (LONG_URL_2049.length !== 2049 || Array.from(DESCRIPTION_151).length !== 151) {
  throw new Error("Datos de borde mal armados: la dirección debe tener 2049 caracteres y la descripción 151.");
}

let runCounter = 0;
/** Dirección única por corrida (plan §5.6): la base de desarrollo y la de previsualización se reutilizan. */
export function withRun(base: string): string {
  runCounter += 1;
  return `${base}?run=${Date.now()}-${process.pid}-${runCounter}`;
}

// ---------------------------------------------------------------------------------------------------------------
// Peticiones a POST /api/links
// ---------------------------------------------------------------------------------------------------------------

function isLinkPost(req: Request): boolean {
  return req.method() === "POST" && new URL(req.url()).pathname === "/api/links";
}

export type PostTracker = { requests: Request[]; count: () => number };

/** Registra cada POST a /api/links desde este momento. */
export function trackLinkPosts(page: Page): PostTracker {
  const requests: Request[] = [];
  page.on("request", (req) => {
    if (isLinkPost(req)) requests.push(req);
  });
  return { requests, count: () => requests.length };
}

/** Espera la primera petición del envío. Si el envío no hace nada, este es el rojo (plan §3 P-7). */
export async function expectPostSent(tracker: PostTracker, expected = 1): Promise<Request> {
  await expect
    .poll(() => tracker.count(), { message: "el envío hace una petición POST a /api/links (plan §5.5)" })
    .toBe(expected);
  return tracker.requests[expected - 1];
}

let sentinelCounter = 0;
/**
 * Cierra una ventana de tiempo con una petición centinela: cualquier petición hecha antes (por un clic o una tecla)
 * ya quedó registrada cuando llega la centinela. Después compara el total de POST a /api/links.
 */
export async function expectPostCount(page: Page, tracker: PostTracker, expected: number, why: string): Promise<void> {
  sentinelCounter += 1;
  const mark = `post-sentinel=${sentinelCounter}`;
  const sentinel = page.waitForRequest((req) => req.url().includes(mark));
  await page.evaluate((m) => {
    void fetch(`/styles.css?${m}`, { cache: "no-store" });
  }, mark);
  await sentinel;
  expect(tracker.count(), why).toBe(expected);
}

/** Retiene cada POST a /api/links hasta que la prueba lo libera (plan §3 P-7, lección: sin esperas fijas). */
export async function holdLinkPosts(page: Page): Promise<{ release: () => void }> {
  let release: () => void = () => {};
  const released = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route("**/api/links", async (route: Route) => {
    if (route.request().method() !== "POST") return route.fallback();
    await released;
    await route.fallback();
  });
  return { release: () => release() };
}

export type RouteOutcome =
  | { kind: "abort" }
  | { kind: "fulfill"; status: number; body: unknown; headers?: Record<string, string> };

/** Respuestas de error del contrato (plan §5.4) o una petición cortada, para la próxima petición solamente. */
export async function answerNextPost(page: Page, outcome: RouteOutcome): Promise<void> {
  await page.route(
    "**/api/links",
    async (route: Route) => {
      if (route.request().method() !== "POST") return route.fallback();
      if (outcome.kind === "abort") return route.abort("failed");
      await route.fulfill({
        status: outcome.status,
        contentType: "application/json",
        headers: { "cache-control": "no-store", ...(outcome.headers ?? {}) },
        body: JSON.stringify(outcome.body),
      });
    },
    { times: 1 },
  );
}

// ---------------------------------------------------------------------------------------------------------------
// Lectura del estado de la pantalla
// ---------------------------------------------------------------------------------------------------------------

export type UiState = {
  longUrlValue: string | null;
  descriptionValue: string | null;
  longUrlError: string | null;
  longUrlErrorId: string | null;
  longUrlInvalid: string | null;
  longUrlDescribedBy: string | null;
  descriptionError: string | null;
  descriptionErrorId: string | null;
  descriptionInvalid: string | null;
  descriptionDescribedBy: string | null;
  generalError: string | null;
  generalErrorRole: string | null;
  duplicateAlert: number;
  result: boolean;
  busy: boolean;
  buttonText: string | null;
  focus: string | null;
};

/** Todo lo que cambia entre estados, leído en una sola vez (document.querySelector: sin el shadow DOM de Next). */
export async function readUi(page: Page): Promise<UiState> {
  return page.evaluate(() => {
    const q = (sel: string) => document.querySelector(sel);
    const text = (sel: string) => {
      const el = q(sel);
      return el ? (el.textContent ?? "").replace(/\s+/g, " ").trim() : null;
    };
    const attr = (sel: string, name: string) => q(sel)?.getAttribute(name) ?? null;
    const value = (sel: string) => (q(sel) as HTMLInputElement | null)?.value ?? null;
    const button = q('[data-testid="shorten-button"]');
    const active = document.activeElement;
    return {
      longUrlValue: value('[data-testid="long-url-input"]'),
      descriptionValue: value('[data-testid="description-input"]'),
      longUrlError: text('[data-testid="long-url-error"]'),
      longUrlErrorId: attr('[data-testid="long-url-error"]', "id"),
      longUrlInvalid: attr('[data-testid="long-url-input"]', "aria-invalid"),
      longUrlDescribedBy: attr('[data-testid="long-url-input"]', "aria-describedby"),
      descriptionError: text('[data-testid="description-error"]'),
      descriptionErrorId: attr('[data-testid="description-error"]', "id"),
      descriptionInvalid: attr('[data-testid="description-input"]', "aria-invalid"),
      descriptionDescribedBy: attr('[data-testid="description-input"]', "aria-describedby"),
      generalError: text('[data-testid="general-error-alert"]'),
      generalErrorRole: attr('[data-testid="general-error-alert"]', "role"),
      duplicateAlert: document.querySelectorAll('[data-testid="duplicate-alert"]').length,
      result: q('[data-testid="short-url-result"]') !== null,
      busy: button?.getAttribute("aria-busy") === "true",
      buttonText: button ? (button.textContent ?? "").replace(/\s+/g, " ").trim() : null,
      focus: active ? (active.getAttribute("data-testid") ?? active.tagName) : null,
    };
  });
}

/** Estado en reposo: sin errores, sin aviso, sin error general, sin resultado, botón "Acortar" (plan §5.5). */
export function idleUi(values: { longUrl: string; description: string }, focus: string | null): UiState {
  return {
    longUrlValue: values.longUrl,
    descriptionValue: values.description,
    longUrlError: null,
    longUrlErrorId: null,
    longUrlInvalid: null,
    longUrlDescribedBy: "longUrl-help",
    descriptionError: null,
    descriptionErrorId: null,
    descriptionInvalid: null,
    descriptionDescribedBy: "description-help",
    generalError: null,
    generalErrorRole: null,
    duplicateAlert: 0,
    result: false,
    busy: false,
    buttonText: SHORTEN_BUTTON,
    focus,
  };
}

/** Error de campo (plan §5.5): mensaje con su id, aria-invalid="true" y aria-describedby con la ayuda y el error. */
export function withFieldErrors(
  base: UiState,
  errors: { longUrl?: string; description?: string },
): UiState {
  const next = { ...base };
  if (errors.longUrl !== undefined) {
    next.longUrlError = errors.longUrl;
    next.longUrlErrorId = "longUrl-error";
    next.longUrlInvalid = "true";
    next.longUrlDescribedBy = "longUrl-help longUrl-error";
  }
  if (errors.description !== undefined) {
    next.descriptionError = errors.description;
    next.descriptionErrorId = "description-error";
    next.descriptionInvalid = "true";
    next.descriptionDescribedBy = "description-help description-error";
  }
  return next;
}

export async function expectUi(page: Page, expected: UiState, why: string): Promise<void> {
  await expect.poll(() => readUi(page), { message: why }).toEqual(expected);
}

// ---------------------------------------------------------------------------------------------------------------
// Acciones
// ---------------------------------------------------------------------------------------------------------------

/** Entra al panel y espera a que React tenga sus manejadores (sin peticiones pendientes). */
export async function openReadyPanel(page: Page): Promise<void> {
  await openPanel(page);
  await page.waitForLoadState("networkidle");
}

export type Submit = "click" | "enter";

export async function fillForm(page: Page, values: { longUrl: string; description: string }): Promise<void> {
  await longUrlInput(page).fill(values.longUrl);
  await descriptionInput(page).fill(values.description);
}

/** Pulsar Acortar, o Enter en "Descripción" (F-001 §5.1: envía igual que Acortar). */
export async function submitForm(page: Page, how: Submit): Promise<void> {
  if (how === "click") await page.getByTestId("shorten-button").click();
  else await descriptionInput(page).press("Enter");
}

type Created = { shortCode: string; shortUrl: string; longUrl: string; description: string };

/** Envía el formulario y espera la respuesta 201 del servidor real (plan §5.4). */
export async function createViaForm(
  page: Page,
  values: { longUrl: string; description: string },
  how: Submit = "click",
): Promise<{ body: Created; request: Request; tracker: PostTracker }> {
  const tracker = trackLinkPosts(page);
  await fillForm(page, values);
  await submitForm(page, how);
  const request = await expectPostSent(tracker);
  const response = await request.response();
  expect(response, "el POST a /api/links tiene respuesta").not.toBeNull();
  expect(response!.status(), "el servidor crea el enlace: 201 (plan §5.4)").toBe(201);
  const body = (await response!.json()) as Created;
  return { body, request, tracker };
}

// ---------------------------------------------------------------------------------------------------------------
// Estados
// ---------------------------------------------------------------------------------------------------------------

/**
 * Estado 12 "Éxito" (F-001 §5.2; plan §5.5): resultado con la shortUrl y la descripción de la respuesta 201,
 * los dos campos vacíos, sin texto seleccionado y el foco en Copiar. Sin confirmación de copiado todavía.
 */
export async function expectSuccessState(page: Page, body: Created): Promise<void> {
  const result = page.getByTestId("short-url-result");
  await expect(result, "aparece el resultado (plan §5.5)").toBeVisible();
  const h2 = result.getByRole("heading", { level: 2 });
  await expect(h2, "h2 = Enlace creado (plan §6.1)").toHaveText(RESULT_TITLE);
  await expect(h2, "el h2 se ve").toBeVisible();
  await expect(result.getByText(SHORT_URL_LABEL, { exact: true }), "etiqueta Dirección corta (plan §6.1)").toBeVisible();
  await expect(result.getByText(DESCRIPTION_LABEL, { exact: true }), "etiqueta Descripción (plan §6.1)").toBeVisible();
  const shortUrl = page.getByTestId("short-url");
  await expect(shortUrl, "la dirección corta se ve").toBeVisible();
  expect(
    await shortUrl.evaluate((el) => el.textContent),
    "short-url = shortUrl de la respuesta 201, exacto y sin espacios (plan §5.5)",
  ).toBe(body.shortUrl);
  const saved = page.getByTestId("saved-description");
  await expect(saved, "descripción guardada = description de la respuesta 201 (plan §5.5)").toHaveText(body.description);
  await expect(saved, "la descripción guardada se ve").toBeVisible();
  const copy = page.getByTestId("copy-button");
  await expect(copy, "botón Copiar (plan §6.1)").toHaveText(COPY_BUTTON);
  await expect(copy, "foco en Copiar (F-001 §5.2 estado 12)").toBeFocused();
  expect(
    await page.evaluate(() => {
      const el = document.querySelector('[data-testid="copy-status"]');
      return el ? (el.textContent ?? "").trim() : "";
    }),
    "sin confirmación de copiado antes de pulsar Copiar (plan §5.5)",
  ).toBe("");
  await expectUi(page, { ...idleUi({ longUrl: "", description: "" }, "copy-button"), result: true }, "estado 12: campos vacíos, sin errores ni avisos, botón en reposo (plan §5.5)");
  expect(
    await page.evaluate(() => {
      const inputs = Array.from(document.querySelectorAll("input")) as HTMLInputElement[];
      return {
        selection: window.getSelection()?.toString() ?? "",
        collapsed: inputs.every((i) => i.selectionStart === i.selectionEnd),
      };
    }),
    "no queda texto seleccionado (plan §3 P-7)",
  ).toEqual({ selection: "", collapsed: true });
}

/** Rechazo de validación (plan §5.4 y §5.5 punto 3): 400 exacto, mensajes bajo cada campo, foco en el primero. */
export async function expectValidationRejected(
  page: Page,
  values: { longUrl: string; description: string },
  how: Submit,
  expected: { fields: { longUrl?: string; description?: string }; messages: { longUrl?: string; description?: string } },
): Promise<void> {
  const tracker = trackLinkPosts(page);
  await fillForm(page, values);
  await submitForm(page, how);
  const request = await expectPostSent(tracker);
  const response = await request.response();
  expect(response, "el POST a /api/links tiene respuesta").not.toBeNull();
  expect(response!.status(), "rechazo de validación: 400 (plan §5.4)").toBe(400);
  expect(await response!.json(), "cuerpo exacto del 400 (plan §5.4); no se guarda nada").toStrictEqual({
    error: "VALIDATION_FAILED",
    fields: expected.fields,
  });
  const focus = expected.messages.longUrl !== undefined ? "long-url-input" : "description-input";
  await expectUi(
    page,
    withFieldErrors(idleUi(values, focus), expected.messages),
    "mensajes exactos bajo cada campo, campos con lo escrito, foco en el primer campo con error y sin resultado (plan §5.5; F-001 §5.2)",
  );
  if (expected.messages.longUrl !== undefined) {
    await expect(page.getByTestId("long-url-error"), "el error de Dirección larga se ve").toBeVisible();
  }
  if (expected.messages.description !== undefined) {
    await expect(page.getByTestId("description-error"), "el error de Descripción se ve").toBeVisible();
  }
  await expectPostCount(page, tracker, 1, "un solo POST por envío");
}

/** Estado 11 "Error general" (plan §5.5 punto 5): aviso danger con role=alert, foco en Acortar, campos con lo escrito. */
export async function expectGeneralError(page: Page, values: { longUrl: string; description: string }): Promise<void> {
  await expectUi(
    page,
    { ...idleUi(values, "shorten-button"), generalError: MSG_GENERAL_ERROR, generalErrorRole: "alert" },
    "error general exacto con role=alert, foco en Acortar, campos con lo escrito, sin resultado (plan §5.5; F-001 §5.2 estado 11)",
  );
  await expect(page.getByTestId("general-error-alert"), "el error general se ve").toBeVisible();
}

/** Estado 4 "Enviando" (plan §5.5): Acortando…, rueda aria-hidden, aria-busy y aria-disabled, sin disabled. */
export async function expectSendingState(page: Page, values: { longUrl: string; description: string }): Promise<void> {
  const button = page.getByTestId("shorten-button");
  await expect(button, "el botón dice Acortando… mientras envía (plan §5.5 y §6.1)").toHaveText(SENDING_BUTTON);
  expect(
    await button.evaluate((el) => ({
      ariaBusy: el.getAttribute("aria-busy"),
      ariaDisabled: el.getAttribute("aria-disabled"),
      disabled: el.hasAttribute("disabled"),
      hiddenSpinner: el.querySelector('[aria-hidden="true"]') !== null,
    })),
    "botón enviando: aria-busy y aria-disabled en true, sin el atributo disabled, rueda aria-hidden (plan §5.5)",
  ).toEqual({ ariaBusy: "true", ariaDisabled: "true", disabled: false, hiddenSpinner: true });
  const ui = await readUi(page);
  expect(
    { ...ui, focus: null },
    "enviando: sin errores, aviso, error general ni resultado anteriores; los campos conservan lo escrito (plan §5.5 punto 1)",
  ).toEqual({ ...idleUi(values, null), busy: true, buttonText: SENDING_BUTTON });
}

// ---------------------------------------------------------------------------------------------------------------
// Escenarios (cada prueba de shorten.spec.ts llama a uno)
// ---------------------------------------------------------------------------------------------------------------

export async function scenarioTc001(page: Page): Promise<void> {
  await openReadyPanel(page);
  const longUrl = withRun("https://ejemplo.com/articulo");
  const { body, request, tracker } = await createViaForm(page, { longUrl, description: TC001_DESCRIPTION });
  expect(request.headers()["content-type"] ?? "", "petición JSON (plan §5.4)").toMatch(/^application\/json/);
  expect(request.postDataJSON(), "cuerpo de la petición = lo escrito (plan §5.4)").toStrictEqual({
    longUrl,
    description: TC001_DESCRIPTION,
  });
  const origin = new URL(page.url()).origin;
  expect(body.shortUrl, "shortUrl = dirección de la app + / + 6 caracteres de a-z, A-Z, 0-9 (CA-3, A-001, A-002)").toMatch(
    new RegExp(`^${origin.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}/[A-Za-z0-9]{6}$`),
  );
  await expectSuccessState(page, body);
  expect(
    await page.getByTestId("short-url").textContent(),
    "en pantalla: dirección de la app + / + 6 caracteres (TC-001)",
  ).toMatch(/^https?:\/\/[^/\s]+\/[A-Za-z0-9]{6}$/);
  await expect(page.getByTestId("saved-description"), "la descripción guardada es la escrita (TC-001)").toHaveText(
    TC001_DESCRIPTION,
  );
  await expectPostCount(page, tracker, 1, "un solo POST por envío (edge-cases §7: doble envío)");
}

export const CLIPBOARD_SENTINEL = "centinela-del-portapapeles";

async function readClipboard(page: Page): Promise<string> {
  return page.evaluate(() => navigator.clipboard.readText());
}

/** Da permiso de portapapeles al origen de la app (plan R-4) y deja un texto centinela, comprobando que se lee. */
export async function prepareClipboard(page: Page): Promise<void> {
  const origin = new URL(page.url()).origin;
  await page.context().grantPermissions(["clipboard-read", "clipboard-write"], { origin });
  await page.evaluate((t) => navigator.clipboard.writeText(t), CLIPBOARD_SENTINEL);
  expect(await readClipboard(page), "el portapapeles de la prueba funciona (plan R-4)").toBe(CLIPBOARD_SENTINEL);
}

/** TC-004 (CA-4) y estado 13: Copiar deja exactamente la shortUrl mostrada, con la confirmación y el foco en Copiar. */
export async function expectCopied(page: Page, shortUrl: string): Promise<void> {
  await expect
    .poll(() => readClipboard(page), { message: "el portapapeles contiene exactamente la shortUrl mostrada (CA-4)" })
    .toBe(shortUrl);
  const status = page.getByTestId("copy-status");
  await expect(status, "confirmación exacta (plan §6.1)").toHaveText(COPIED_MESSAGE);
  await expect(status, "la confirmación se ve").toBeVisible();
  await expect(status, "la confirmación tiene role=status (plan §5.5)").toHaveAttribute("role", "status");
  const copy = page.getByTestId("copy-button");
  await expect(copy, "el foco se queda en Copiar (F-001 §5.2 estado 13)").toBeFocused();
  await expect(copy, "el botón sigue diciendo Copiar (F-001 §5.2 estado 13)").toHaveText(COPY_BUTTON);
  await expect(page.getByTestId("short-url-result"), "el resultado sigue a la vista").toBeVisible();
}

export async function scenarioTc004Copy(page: Page): Promise<void> {
  await openReadyPanel(page);
  await prepareClipboard(page);
  const { body } = await createViaForm(page, { longUrl: withRun("https://ejemplo.com/copiar"), description: "Copiar" });
  await expectSuccessState(page, body);
  const shown = await page.getByTestId("short-url").evaluate((el) => el.textContent ?? "");
  await page.getByTestId("copy-button").click();
  await expectCopied(page, shown);
  expect(shown, "lo mostrado es la shortUrl de la respuesta").toBe(body.shortUrl);
}

export async function scenarioTc004CopyTwice(page: Page): Promise<void> {
  await openReadyPanel(page);
  await prepareClipboard(page);
  const { body } = await createViaForm(page, { longUrl: withRun("https://ejemplo.com/copiar-dos"), description: "Dos" });
  await expectSuccessState(page, body);
  await page.getByTestId("copy-button").click();
  await expectCopied(page, body.shortUrl);
  // Se vuelve a pulsar: el portapapeles se vuelve a llenar y la confirmación sigue visible (F-001 §5.2 estado 13).
  await page.evaluate((t) => navigator.clipboard.writeText(t), CLIPBOARD_SENTINEL);
  expect(await readClipboard(page), "centinela antes del segundo clic").toBe(CLIPBOARD_SENTINEL);
  await page.getByTestId("copy-button").click();
  await expectCopied(page, body.shortUrl);
  await expect(page.getByTestId("copy-status"), "una sola confirmación").toHaveCount(1);
}

/** Si el portapapeles rechaza la escritura, no aparece la confirmación (plan §5.5; F-001 §5.2). */
export async function scenarioCopyFails(page: Page): Promise<void> {
  await openReadyPanel(page);
  const { body } = await createViaForm(page, { longUrl: withRun("https://ejemplo.com/copiar-falla"), description: "Falla" });
  await expectSuccessState(page, body);
  await page.evaluate(() => {
    const w = window as unknown as { __writes: string[] };
    w.__writes = [];
    navigator.clipboard.writeText = (t: string) => {
      w.__writes.push(t);
      return Promise.reject(new DOMException("bloqueado por la prueba", "NotAllowedError"));
    };
  });
  await page.getByTestId("copy-button").click();
  await expect
    .poll(() => page.evaluate(() => (window as unknown as { __writes: string[] }).__writes), {
      message: "Copiar llama a navigator.clipboard.writeText con la shortUrl (plan §5.5)",
    })
    .toEqual([body.shortUrl]);
  // Deja pasar el rechazo y dos cuadros de pintura antes de mirar.
  await page.evaluate(
    () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(resolve, 0)))),
  );
  expect(
    await page.evaluate(() => {
      const el = document.querySelector('[data-testid="copy-status"]');
      return el ? (el.textContent ?? "").trim() : "";
    }),
    "si copiar falla no aparece la confirmación (plan §5.5)",
  ).toBe("");
  await expect(page.getByText(COPIED_MESSAGE), "ningún texto de confirmación en la página").toHaveCount(0);
  await expect(page.getByTestId("short-url-result"), "el resultado sigue a la vista").toBeVisible();
}

export type RejectCase = {
  name: string;
  values: () => { longUrl: string; description: string };
  fields: { longUrl?: string; description?: string };
  messages: { longUrl?: string; description?: string };
};

export const REJECT_CASES: Record<string, RejectCase> = {
  tc013: {
    name: "TC-013 — Dirección vacía",
    values: () => ({ longUrl: "", description: "Prueba TC-013" }),
    fields: { longUrl: "INVALID_FORMAT" },
    messages: { longUrl: MSG_LONG_URL_INVALID },
  },
  tc017: {
    name: "TC-017 — Descripción vacía",
    values: () => ({ longUrl: withRun("https://ejemplo.com/tc017"), description: "" }),
    fields: { description: "REQUIRED" },
    messages: { description: MSG_DESCRIPTION_REQUIRED },
  },
  state5: {
    name: "estado 5 — Dirección sin esquema",
    values: () => ({ longUrl: "ejemplo.com/pagina", description: "Prueba estado 5" }),
    fields: { longUrl: "INVALID_FORMAT" },
    messages: { longUrl: MSG_LONG_URL_INVALID },
  },
  state6: {
    name: "estado 6 — Dirección de 2049 caracteres",
    values: () => ({ longUrl: LONG_URL_2049, description: "Prueba estado 6" }),
    fields: { longUrl: "TOO_LONG" },
    messages: { longUrl: MSG_LONG_URL_TOO_LONG },
  },
  state7: {
    name: "estado 7 — Descripción de solo espacios",
    values: () => ({ longUrl: withRun("https://ejemplo.com/estado7"), description: "   " }),
    fields: { description: "REQUIRED" },
    messages: { description: MSG_DESCRIPTION_REQUIRED },
  },
  state8: {
    name: "estado 8 — Descripción de 151 caracteres",
    values: () => ({ longUrl: withRun("https://ejemplo.com/estado8"), description: DESCRIPTION_151 }),
    fields: { description: "TOO_LONG" },
    messages: { description: MSG_DESCRIPTION_TOO_LONG },
  },
  state9: {
    name: "estado 9 — los dos campos vacíos",
    values: () => ({ longUrl: "", description: "" }),
    fields: { longUrl: "INVALID_FORMAT", description: "REQUIRED" },
    messages: { longUrl: MSG_LONG_URL_INVALID, description: MSG_DESCRIPTION_REQUIRED },
  },
};

export async function scenarioReject(page: Page, key: keyof typeof REJECT_CASES, how: Submit = "click"): Promise<void> {
  const c = REJECT_CASES[key];
  await openReadyPanel(page);
  await expectValidationRejected(page, c.values(), how, { fields: c.fields, messages: c.messages });
  await expect(page.getByTestId("short-url-result"), "sin resultado: no se creó nada").toHaveCount(0);
}

/** Estado 4 con la respuesta retenida: Acortando…, foco en el botón, y ni otro clic ni Enter envían otra petición. */
export async function scenarioSending(page: Page): Promise<void> {
  await openReadyPanel(page);
  const values = { longUrl: withRun("https://ejemplo.com/enviando"), description: "Enviando" };
  const hold = await holdLinkPosts(page);
  const tracker = trackLinkPosts(page);
  await fillForm(page, values);
  await submitForm(page, "click");
  await expectPostSent(tracker);
  await expectSendingState(page, values);
  await expect(page.getByTestId("shorten-button"), "el foco se queda en el botón (F-001 §5.2 estado 4)").toBeFocused();
  // Otro clic (force: el botón tiene aria-disabled y la prueba hace el clic igual, como una persona).
  await page.getByTestId("shorten-button").click({ force: true });
  await expectPostCount(page, tracker, 1, "mientras envía, otro clic no manda otra petición (plan §5.5)");
  await descriptionInput(page).press("Enter");
  await expectPostCount(page, tracker, 1, "mientras envía, Enter en Descripción no manda otra petición (plan §5.5)");
  await expectSendingState(page, values);
  hold.release();
  const response = await tracker.requests[0].response();
  expect(response!.status(), "al liberarla, el servidor crea el enlace").toBe(201);
  await expectSuccessState(page, (await response!.json()) as Created);
  await expectPostCount(page, tracker, 1, "al final, un solo POST");
}

export const GENERAL_ERROR_CASES: Record<string, { name: string; outcome: RouteOutcome }> = {
  abort: { name: "sin respuesta (la petición se corta)", outcome: { kind: "abort" } },
  internal: { name: "500 INTERNAL_ERROR", outcome: { kind: "fulfill", status: 500, body: { error: "INTERNAL_ERROR" } } },
  unauthorized: {
    name: "401 UNAUTHORIZED",
    outcome: {
      kind: "fulfill",
      status: 401,
      body: { error: "UNAUTHORIZED" },
      headers: { "www-authenticate": 'Basic realm="ShortApp", charset="UTF-8"' },
    },
  },
  invalidBody: { name: "400 INVALID_BODY", outcome: { kind: "fulfill", status: 400, body: { error: "INVALID_BODY" } } },
};

export async function scenarioGeneralError(page: Page, key: keyof typeof GENERAL_ERROR_CASES): Promise<void> {
  await openReadyPanel(page);
  const values = { longUrl: withRun("https://ejemplo.com/error-general"), description: "Error general" };
  await answerNextPost(page, GENERAL_ERROR_CASES[key].outcome);
  const tracker = trackLinkPosts(page);
  await fillForm(page, values);
  await submitForm(page, "click");
  await expectPostSent(tracker);
  await expectGeneralError(page, values);
  await expectPostCount(page, tracker, 1, "un solo POST por envío");
}

/** Nuevo envío tras un resultado: el resultado desaparece al enviar (F-001 §5.6), antes de la respuesta. */
export async function scenarioNewSubmitClearsResult(page: Page, copyFirst: boolean): Promise<void> {
  await openReadyPanel(page);
  if (copyFirst) await prepareClipboard(page);
  const { body } = await createViaForm(page, { longUrl: withRun("https://ejemplo.com/nuevo-envio"), description: "Primero" });
  await expectSuccessState(page, body);
  if (copyFirst) {
    await page.getByTestId("copy-button").click();
    await expectCopied(page, body.shortUrl);
  }
  const hold = await holdLinkPosts(page);
  const tracker = trackLinkPosts(page);
  await submitForm(page, "click");
  await expectPostSent(tracker);
  await expectSendingState(page, { longUrl: "", description: "" });
  await expect(page.getByText(COPIED_MESSAGE), "la confirmación de copiado desaparece con el envío (F-001 §5.2 estado 13)").toHaveCount(0);
  hold.release();
  await expectUi(
    page,
    withFieldErrors(idleUi({ longUrl: "", description: "" }, "long-url-input"), {
      longUrl: MSG_LONG_URL_INVALID,
      description: MSG_DESCRIPTION_REQUIRED,
    }),
    "tras la respuesta: los dos errores y sin el resultado anterior",
  );
}

/** Nuevo envío tras el error general: el aviso desaparece al enviar (F-001 §5.6). */
export async function scenarioNewSubmitClearsGeneralError(page: Page): Promise<void> {
  await openReadyPanel(page);
  const values = { longUrl: withRun("https://ejemplo.com/tras-error"), description: "Tras error" };
  await answerNextPost(page, { kind: "abort" });
  const tracker = trackLinkPosts(page);
  await fillForm(page, values);
  await submitForm(page, "click");
  await expectPostSent(tracker);
  await expectGeneralError(page, values);
  const hold = await holdLinkPosts(page);
  await submitForm(page, "click");
  await expectPostSent(tracker, 2);
  await expectSendingState(page, values);
  hold.release();
  const response = await tracker.requests[1].response();
  expect(response!.status(), "el segundo envío crea el enlace").toBe(201);
  await expectSuccessState(page, (await response!.json()) as Created);
}

/** Nuevo envío tras errores de campo: los mensajes desaparecen al enviar (plan §5.5 punto 1). */
export async function scenarioNewSubmitClearsFieldErrors(page: Page): Promise<void> {
  await openReadyPanel(page);
  const longUrl = withRun("https://ejemplo.com/corrige");
  await expectValidationRejected(page, { longUrl, description: "" }, "click", {
    fields: { description: "REQUIRED" },
    messages: { description: MSG_DESCRIPTION_REQUIRED },
  });
  const values = { longUrl, description: "Corregida" };
  await descriptionInput(page).fill(values.description);
  const hold = await holdLinkPosts(page);
  const tracker = trackLinkPosts(page);
  await submitForm(page, "click");
  await expectPostSent(tracker);
  await expectSendingState(page, values);
  hold.release();
  const response = await tracker.requests[0].response();
  expect(response!.status(), "el envío corregido crea el enlace").toBe(201);
  await expectSuccessState(page, (await response!.json()) as Created);
}

/** Los mensajes de campo siguen visibles mientras se escribe y se borra; no hay validación al escribir (plan §5.5 punto 6). */
export async function scenarioFieldErrorsPersistWhileTyping(page: Page): Promise<void> {
  await openReadyPanel(page);
  const tracker = trackLinkPosts(page);
  await submitForm(page, "click");
  await expectPostSent(tracker);
  const errors = { longUrl: MSG_LONG_URL_INVALID, description: MSG_DESCRIPTION_REQUIRED };
  await expectUi(page, withFieldErrors(idleUi({ longUrl: "", description: "" }, "long-url-input"), errors), "estado 9");
  await longUrlInput(page).pressSequentially("https://ejemplo.com/escribe");
  await descriptionInput(page).pressSequentially("Escribe");
  await expectUi(
    page,
    withFieldErrors(idleUi({ longUrl: "https://ejemplo.com/escribe", description: "Escribe" }, "description-input"), errors),
    "al escribir, los dos mensajes siguen visibles (plan §5.5 punto 6)",
  );
  await descriptionInput(page).press("Backspace");
  await longUrlInput(page).focus();
  await longUrlInput(page).press("End");
  await longUrlInput(page).press("Backspace");
  await expectUi(
    page,
    withFieldErrors(idleUi({ longUrl: "https://ejemplo.com/escrib", description: "Escrib" }, "long-url-input"), errors),
    "al borrar, los dos mensajes siguen visibles (plan §5.5 punto 6)",
  );
  await expectPostCount(page, tracker, 1, "escribir y borrar no envían nada");
}

/** El error general sigue visible mientras se escribe y se borra (plan §5.5 punto 6; F-001 §5.2). */
export async function scenarioGeneralErrorPersistsWhileTyping(page: Page): Promise<void> {
  await openReadyPanel(page);
  const values = { longUrl: withRun("https://ejemplo.com/sigue"), description: "Sigue" };
  await answerNextPost(page, { kind: "abort" });
  const tracker = trackLinkPosts(page);
  await fillForm(page, values);
  await submitForm(page, "click");
  await expectPostSent(tracker);
  await expectGeneralError(page, values);
  await descriptionInput(page).focus();
  await descriptionInput(page).press("End");
  await descriptionInput(page).pressSequentially(" mas");
  await expectUi(
    page,
    { ...idleUi({ ...values, description: "Sigue mas" }, "description-input"), generalError: MSG_GENERAL_ERROR, generalErrorRole: "alert" },
    "al escribir, el error general sigue visible (plan §5.5 punto 6)",
  );
  await descriptionInput(page).press("Backspace");
  await expectUi(
    page,
    { ...idleUi({ ...values, description: "Sigue ma" }, "description-input"), generalError: MSG_GENERAL_ERROR, generalErrorRole: "alert" },
    "al borrar, el error general sigue visible (plan §5.5 punto 6)",
  );
  await expectPostCount(page, tracker, 1, "escribir y borrar no envían nada");
}

/** Enter en "Descripción" envía igual que Acortar (F-001 §5.1; plan §5.5): pasa por "Enviando" y crea el enlace. */
export async function scenarioEnterOnDescriptionCreates(page: Page): Promise<void> {
  await openReadyPanel(page);
  const values = { longUrl: withRun("https://ejemplo.com/enter-descripcion"), description: "  Enter con espacios  " };
  const hold = await holdLinkPosts(page);
  const tracker = trackLinkPosts(page);
  await fillForm(page, values);
  await expect(descriptionInput(page), "el foco está en Descripción antes de Enter").toBeFocused();
  await submitForm(page, "enter");
  await expectPostSent(tracker);
  await expectSendingState(page, values);
  hold.release();
  const response = await tracker.requests[0].response();
  expect(response!.status(), "Enter en Descripción crea el enlace: 201").toBe(201);
  const body = (await response!.json()) as Created;
  await expectSuccessState(page, body);
  await expect(page.getByTestId("saved-description"), "se muestra la descripción guardada, sin los espacios (plan §5.1.1)").toHaveText(
    "Enter con espacios",
  );
  expect(
    await page.getByTestId("saved-description").evaluate((el) => el.textContent),
    "descripción guardada exacta, sin espacios alrededor (plan §5.5)",
  ).toBe("Enter con espacios");
  await expectPostCount(page, tracker, 1, "Enter envía una sola vez");
}

// ---------------------------------------------------------------------------------------------------------------
// Estilos (maqueta aprobada; design-system "Grafito", modo claro)
// ---------------------------------------------------------------------------------------------------------------

const DANGER_LIGHT = "rgb(185, 28, 28)"; // --color-danger #B91C1C
const DANGER_SURFACE_LIGHT = "rgb(254, 242, 242)"; // --color-danger-surface #FEF2F2
const DANGER_BORDER_LIGHT = "rgb(252, 165, 165)"; // --color-danger-border #FCA5A5
const BORDER_INPUT = "rgb(113, 113, 122)"; // --color-border-input #71717A

/** Campo con error: borde rojo de 2 px (F-001 §5.2 estados 5 a 9); el campo sin error conserva su borde de 1 px. */
export async function scenarioFieldErrorStyle(page: Page): Promise<void> {
  await page.emulateMedia({ colorScheme: "light" });
  await scenarioReject(page, "tc013");
  const read = await page.evaluate(() => {
    const border = (sel: string) => {
      const cs = getComputedStyle(document.querySelector(sel)!);
      return {
        width: [cs.borderTopWidth, cs.borderRightWidth, cs.borderBottomWidth, cs.borderLeftWidth],
        style: [cs.borderTopStyle, cs.borderRightStyle, cs.borderBottomStyle, cs.borderLeftStyle],
        color: [cs.borderTopColor, cs.borderRightColor, cs.borderBottomColor, cs.borderLeftColor],
      };
    };
    return {
      withError: border('[data-testid="long-url-input"]'),
      withoutError: border('[data-testid="description-input"]'),
      messageColor: getComputedStyle(document.querySelector('[data-testid="long-url-error"]')!).color,
    };
  });
  const four = <T>(v: T) => [v, v, v, v];
  expect(read, "campo con error: borde 2 px sólido color-danger; sin error: 1 px color-border-input; mensaje en color-danger (maqueta)").toEqual({
    withError: { width: four("2px"), style: four("solid"), color: four(DANGER_LIGHT) },
    withoutError: { width: four("1px"), style: four("solid"), color: four(BORDER_INPUT) },
    messageColor: DANGER_LIGHT,
  });
}

/** Error general: Alert danger (maqueta .alert-danger): fondo y texto de peligro, borde de 1 px con el izquierdo de 4 px. */
export async function scenarioGeneralErrorStyle(page: Page): Promise<void> {
  await page.emulateMedia({ colorScheme: "light" });
  await scenarioGeneralError(page, "abort");
  const read = await page.evaluate(() => {
    const cs = getComputedStyle(document.querySelector('[data-testid="general-error-alert"]')!);
    return {
      width: [cs.borderTopWidth, cs.borderRightWidth, cs.borderBottomWidth, cs.borderLeftWidth],
      style: [cs.borderTopStyle, cs.borderRightStyle, cs.borderBottomStyle, cs.borderLeftStyle],
      color: [cs.borderTopColor, cs.borderRightColor, cs.borderBottomColor, cs.borderLeftColor],
      background: cs.backgroundColor,
      text: cs.color,
    };
  });
  expect(read, "Alert danger (maqueta): borde 1 px con el izquierdo de 4 px, color-danger-border, fondo danger-surface, texto danger").toEqual({
    width: ["1px", "1px", "1px", "4px"],
    style: ["solid", "solid", "solid", "solid"],
    color: [DANGER_BORDER_LIGHT, DANGER_BORDER_LIGHT, DANGER_BORDER_LIGHT, DANGER_BORDER_LIGHT],
    background: DANGER_SURFACE_LIGHT,
    text: DANGER_LIGHT,
  });
}

/**
 * Resultado en un ancho (F-001 §5.5; maqueta .short-url y reglas de celular):
 * - dirección corta en letra monoespaciada (primera de la lista: Cascadia Mono), seminegrita; 22 px desde 640, 18 px por debajo;
 * - por debajo de 640, Copiar va a todo el ancho (igual que Acortar, en una tarjeta del mismo ancho) y debajo de la dirección;
 * - nunca hay desplazamiento horizontal y la dirección corta no se corta (se parte en líneas).
 * Tolerancia: 0,5 px (subpíxeles).
 */
export async function scenarioResultLayout(page: Page, width: number): Promise<void> {
  await page.setViewportSize({ width, height: 800 });
  await openReadyPanel(page);
  const { body } = await createViaForm(page, { longUrl: withRun("https://ejemplo.com/medidas"), description: "Medidas" });
  await expectSuccessState(page, body);
  await page.evaluate(() => window.scrollTo(0, 0));
  const m = await page.evaluate(() => {
    const el = (id: string) => document.querySelector(`[data-testid="${id}"]`) as HTMLElement;
    const short = el("short-url");
    const cs = getComputedStyle(short);
    const s = short.getBoundingClientRect();
    const c = el("copy-button").getBoundingClientRect();
    const b = el("shorten-button").getBoundingClientRect();
    const root = document.documentElement;
    return {
      fontFamily: cs.fontFamily,
      fontSize: cs.fontSize,
      fontWeight: cs.fontWeight,
      shortRight: s.right,
      shortLeft: s.left,
      shortBottom: s.bottom,
      shortScroll: short.scrollWidth,
      shortClient: short.clientWidth,
      copyTop: c.top,
      copyLeft: c.left,
      copyWidth: c.width,
      shortenLeft: b.left,
      shortenWidth: b.width,
      scrollWidth: root.scrollWidth,
      clientWidth: root.clientWidth,
    };
  });
  const info = JSON.stringify(m);
  const phone = width < 640;
  expect(
    { family: m.fontFamily.split(",")[0].trim().replace(/["']/g, ""), size: m.fontSize, weight: m.fontWeight },
    `letra de la dirección corta a ${width} px (maqueta .short-url): ${info}`,
  ).toEqual({ family: "Cascadia Mono", size: phone ? "18px" : "22px", weight: "600" });
  expect(m.scrollWidth, `sin desplazamiento horizontal a ${width} px: ${info}`).toBeLessThanOrEqual(m.clientWidth);
  expect(m.shortScroll, `la dirección corta no se corta a ${width} px: ${info}`).toBeLessThanOrEqual(m.shortClient);
  expect(m.shortRight, `la dirección corta termina dentro de la ventana: ${info}`).toBeLessThanOrEqual(m.clientWidth);
  if (phone) {
    expect(Math.abs(m.copyWidth - m.shortenWidth), `a ${width} px Copiar va a todo el ancho, como Acortar: ${info}`).toBeLessThanOrEqual(0.5);
    expect(Math.abs(m.copyLeft - m.shortenLeft), `a ${width} px Copiar empieza donde empieza Acortar: ${info}`).toBeLessThanOrEqual(0.5);
    expect(m.copyTop, `a ${width} px Copiar va debajo de la dirección corta: ${info}`).toBeGreaterThanOrEqual(m.shortBottom - 0.5);
  } else {
    // F-001 §5.5: "el botón Copiar (unos 100 px)" desde 640; la tarjeta deja unos 542 px. Cota amplia: 200 px.
    expect(m.copyWidth, `a ${width} px Copiar tiene su ancho natural (unos 100 px), no todo el ancho: ${info}`).toBeLessThan(200);
  }
}
