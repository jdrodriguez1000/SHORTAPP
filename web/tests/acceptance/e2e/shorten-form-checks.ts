// Comprobaciones del formulario para acortar en su estado vacío (VS-001, lote 3, paso P-4).
// Las usan shorten-form.spec.ts y shorten-form.captures.spec.ts. Están en un módulo aparte para poder
// probarlas contra una página de referencia sin repetirlas (autorrevisión del tester, punto 9).
// Contrato: plan VS-001 §3 P-4, §5.5 (identificadores y atributos) y §6.1 (textos exactos);
// F-001 §5.1 (campos, Enter), §5.2 (estado 3), §5.5 (anchos), §5.6 (Enter en "Dirección larga");
// design-system §1 (tramos, columna de 640 px, reglas de celular por debajo de 640 px) y §3-§4 (medidas, Card).
// Caracteres especiales por su código (la herramienta de edición convierte los escapes "\u" en el carácter real):
// MIDDLE_DOT = U+00B7 (punto medio, plan §6), O_ACUTE = U+00F3.
import { expect, type Locator, type Page, type Request, type Response } from "@playwright/test";
import { signIn } from "./session-support";

// Textos exactos del encabezado del panel (plan VS-001 §6.1).
export const PANEL_SECTION = "Panel";
export const PANEL_HEADING = "Acortar un enlace";
export const PANEL_LEAD =
  "Escriba la dirección larga y una descripción. ShortApp le entrega una dirección corta para copiar y compartir.";

const MIDDLE_DOT = String.fromCharCode(0x00b7);
const O_ACUTE = String.fromCharCode(0x00f3);

// Textos exactos (plan §6.1).
export const PANEL_TAB_TITLE = `Acortar un enlace ${MIDDLE_DOT} ShortApp`;
export const LONG_URL_LABEL = `Direcci${O_ACUTE}n larga`;
export const LONG_URL_HELP = "Debe empezar por http:// o https://";
export const DESCRIPTION_LABEL = `Descripci${O_ACUTE}n`;
export const DESCRIPTION_HELP = "Obligatoria, hasta 150 caracteres";
export const SHORTEN_BUTTON = "Acortar";

/** Panel con sesión vigente (plan VS-002 §5.4 "GET /admin"; VS-001 §5.5 y §6.1): 200, cabecera, h1 y texto de apoyo. */
export async function expectPanel(page: Page, response: Response): Promise<void> {
  expect(response.status(), "con una sesión vigente: 200 (plan VS-002 §5.4)").toBe(200);
  expect(new URL(response.url()).pathname, "se queda en el panel, sin pasar por la entrada").toBe("/admin");
  await expect(page.locator("html"), "idioma de la página (plan §3 P-1)").toHaveAttribute("lang", "es-CO");
  const brand = page.getByTestId("app-brand");
  await expect(brand, "marca de AppHeader (plan §5.5)").toHaveText("ShortApp");
  await expect(brand, "la marca se ve").toBeVisible();
  const section = page.getByTestId("app-section");
  await expect(section, "sección Panel (plan §5.5 y §6.1)").toHaveText(PANEL_SECTION);
  await expect(section, "la sección se ve").toBeVisible();
  const h1 = page.getByRole("heading", { level: 1 });
  await expect(h1, "un solo h1").toHaveCount(1);
  await expect(h1, "h1 = Acortar un enlace (plan §5.5 y §6.1)").toHaveText(PANEL_HEADING);
  await expect(h1, "el h1 se ve").toBeVisible();
  const lead = page.getByTestId("page-lead");
  await expect(lead, "texto de apoyo (plan §5.5 y §6.1)").toHaveText(PANEL_LEAD);
  await expect(lead, "el texto de apoyo se ve").toBeVisible();
}

/** Entra al panel con una sesión (plan VS-002 §5.8) y comprueba que es el panel. */
export async function openPanel(page: Page): Promise<Response> {
  await signIn(page.context());
  const response = await page.goto("/admin");
  expect(response, "abrir /admin da una respuesta").not.toBeNull();
  await expectPanel(page, response!);
  return response!;
}

export function longUrlInput(page: Page): Locator {
  return page.getByTestId("long-url-input");
}
export function descriptionInput(page: Page): Locator {
  return page.getByTestId("description-input");
}

/**
 * TC-040 (CA-14, C-003): no hay campo para el código corto. En toda la página hay exactamente dos
 * controles donde se puede escribir, y son long-url-input y description-input, dentro de shorten-form.
 */
export async function expectOnlyTwoTextFields(page: Page): Promise<void> {
  const form = page.getByTestId("shorten-form");
  await expect(form, "formulario visible (plan §5.5)").toBeVisible();
  // Cualquier cosa donde se pueda escribir: input (menos ocultos, botones, casillas), textarea, select o contenteditable.
  // Se busca con document.querySelectorAll (solo el DOM de la página): los locators de Playwright entran en el
  // shadow DOM, donde viven las herramientas de desarrollo de Next.js, que no son parte del panel.
  const writable = await page.evaluate(() =>
    Array.from(
      document.querySelectorAll(
        [
          'input:not([type="hidden"]):not([type="submit"]):not([type="button"]):not([type="reset"]):not([type="checkbox"]):not([type="radio"]):not([type="image"])',
          "textarea",
          "select",
          '[contenteditable]:not([contenteditable="false"])',
        ].join(", "),
      ),
    ).map((el) => ({
      testId: el.getAttribute("data-testid"),
      insideForm: el.closest('[data-testid="shorten-form"]') !== null,
    })),
  );
  expect(writable, "exactamente dos campos para escribir en el panel (TC-040), los dos dentro de shorten-form").toEqual([
    { testId: "long-url-input", insideForm: true },
    { testId: "description-input", insideForm: true },
  ]);
  // Ningún control, ni siquiera oculto, con nombre de código corto: el servidor lo ignora igual (TC-037), pero la pantalla no lo ofrece.
  await expect(
    page.locator('[name="shortCode"], [id="shortCode"], [data-testid="short-code-input"]'),
    "sin control de código corto (CA-14)",
  ).toHaveCount(0);
}

/** Textos exactos del formulario (plan §6.1), etiquetas asociadas a su campo y título de la pestaña. */
export async function expectFormTexts(page: Page): Promise<void> {
  await expect
    .poll(() => page.title(), { message: "título de la pestaña = Acortar un enlace · ShortApp (plan §3 P-4, §6.1)" })
    .toBe(PANEL_TAB_TITLE);
  await expect(page.locator('label[for="longUrl"]'), "etiqueta del campo 1 (plan §6.1)").toHaveText(LONG_URL_LABEL);
  await expect(page.locator('label[for="description"]'), "etiqueta del campo 2 (plan §6.1)").toHaveText(
    DESCRIPTION_LABEL,
  );
  // La etiqueta nombra a su campo (rol y nombre accesible exactos).
  await expect(
    page.getByRole("textbox", { name: LONG_URL_LABEL, exact: true }),
    "Dirección larga se llama por su etiqueta",
  ).toHaveAttribute("data-testid", "long-url-input");
  await expect(
    page.getByRole("textbox", { name: DESCRIPTION_LABEL, exact: true }),
    "Descripción se llama por su etiqueta",
  ).toHaveAttribute("data-testid", "description-input");
  const longHelp = page.getByTestId("long-url-help");
  await expect(longHelp, "ayuda del campo 1 (plan §6.1)").toHaveText(LONG_URL_HELP);
  await expect(longHelp, "id de la ayuda del campo 1 (plan §5.5)").toHaveAttribute("id", "longUrl-help");
  await expect(longHelp, "la ayuda 1 se ve").toBeVisible();
  const descHelp = page.getByTestId("description-help");
  await expect(descHelp, "ayuda del campo 2 (plan §6.1)").toHaveText(DESCRIPTION_HELP);
  await expect(descHelp, "id de la ayuda del campo 2 (plan §5.5)").toHaveAttribute("id", "description-help");
  await expect(descHelp, "la ayuda 2 se ve").toBeVisible();
  const button = page.getByTestId("shorten-button");
  await expect(button, "botón = Acortar (plan §6.1)").toHaveText(SHORTEN_BUTTON);
  await expect(button, "el botón se ve").toBeVisible();
  await expect(page.getByRole("button", { name: SHORTEN_BUTTON, exact: true }), "un solo botón Acortar").toHaveCount(1);
}

/** Atributos del formulario, los campos y el botón (plan §5.5; F-001 §5.1). Se leen juntos y se comparan una vez. */
export async function expectFormAttributes(page: Page): Promise<void> {
  const read = await page.evaluate(() => {
    const attrs = (sel: string, names: string[]) => {
      const el = document.querySelector(sel);
      if (!el) return null;
      return Object.fromEntries(names.map((n) => [n, el.getAttribute(n)]));
    };
    return {
      form: attrs('[data-testid="shorten-form"]', ["novalidate"]),
      formTag: document.querySelector('[data-testid="shorten-form"]')?.tagName ?? null,
      longUrl: attrs('[data-testid="long-url-input"]', [
        "id",
        "name",
        "type",
        "inputmode",
        "autocomplete",
        "autocapitalize",
        "spellcheck",
        "enterkeyhint",
        "maxlength",
      ]),
      description: attrs('[data-testid="description-input"]', ["id", "name", "type", "enterkeyhint", "maxlength"]),
      button: attrs('[data-testid="shorten-button"]', ["type", "disabled", "aria-disabled"]),
    };
  });
  expect(read, "atributos de §5.5").toEqual({
    form: { novalidate: "" },
    formTag: "FORM",
    longUrl: {
      id: "longUrl",
      name: "longUrl",
      type: "text",
      inputmode: "url",
      autocomplete: "off",
      autocapitalize: "none",
      spellcheck: "false",
      enterkeyhint: "next",
      maxlength: null,
    },
    description: { id: "description", name: "description", type: "text", enterkeyhint: "go", maxlength: null },
    button: { type: "submit", disabled: null, "aria-disabled": null },
  });
}

/**
 * Estado 3 "Vacío" (F-001 §5.2): los dos campos sin valor, sin errores, sin aviso, sin error general,
 * sin resultado, el botón en reposo y el foco en "Dirección larga".
 */
export async function expectEmptyState(page: Page): Promise<void> {
  await expect(longUrlInput(page), "foco inicial en Dirección larga (F-001 §5.2 estado 3)").toBeFocused();
  await expect(longUrlInput(page), "Dirección larga vacía").toHaveValue("");
  await expect(descriptionInput(page), "Descripción vacía").toHaveValue("");
  const read = await page.evaluate(() => {
    const q = (sel: string) => document.querySelector(sel);
    const a = (sel: string, n: string) => q(sel)?.getAttribute(n) ?? null;
    return {
      longUrlInvalid: a('[data-testid="long-url-input"]', "aria-invalid"),
      longUrlDescribedBy: a('[data-testid="long-url-input"]', "aria-describedby"),
      descriptionInvalid: a('[data-testid="description-input"]', "aria-invalid"),
      descriptionDescribedBy: a('[data-testid="description-input"]', "aria-describedby"),
      longUrlError: document.querySelectorAll('[data-testid="long-url-error"], #longUrl-error').length,
      descriptionError: document.querySelectorAll('[data-testid="description-error"], #description-error').length,
      duplicateAlert: document.querySelectorAll('[data-testid="duplicate-alert"]').length,
      generalError: document.querySelectorAll('[data-testid="general-error-alert"]').length,
      result: document.querySelectorAll('[data-testid="short-url-result"]').length,
      roleAlert: document.querySelectorAll('[role="alert"]').length,
      buttonBusy: a('[data-testid="shorten-button"]', "aria-busy"),
    };
  });
  expect(read, "estado 3: sin errores, sin aviso, sin resultado (F-001 §5.2; plan §5.5)").toEqual({
    longUrlInvalid: null,
    longUrlDescribedBy: "longUrl-help",
    descriptionInvalid: null,
    descriptionDescribedBy: "description-help",
    longUrlError: 0,
    descriptionError: 0,
    duplicateAlert: 0,
    generalError: 0,
    result: 0,
    roleAlert: 0,
    buttonBusy: null,
  });
  await expect(page.getByTestId("shorten-button"), "botón en reposo: Acortar").toHaveText(SHORTEN_BUTTON);
}

/**
 * Desde P-3, abrir el panel pide el listado (plan VS-003 §5.9, cruce 1). Espera a que se vea `link-list` o
 * `link-list-empty`: ese estado solo existe DESPUÉS de la respuesta, y todas las peticiones de apertura (2 en
 * `next dev`) salen antes de la primera respuesta. Si aparece `link-list-error-alert` o se queda en
 * `link-list-loading`, FALLA con un mensaje que lo dice. Toda prueba que cuente peticiones GET a /api/links la llama
 * antes de contar; `networkidle` solo no basta (React puede tardar más de 500 ms en arrancar).
 */
export async function expectLinkListSettled(page: Page): Promise<void> {
  const read = () =>
    page.evaluate(() => {
      const has = (id: string) => document.querySelector(`[data-testid="${id}"]`) !== null;
      if (has("link-list") || has("link-list-empty")) return "settled";
      if (has("link-list-error-alert")) return "error";
      if (has("link-list-loading")) return "loading";
      return "none";
    });
  const deadline = Date.now() + 10_000;
  let state = await read();
  while (state !== "settled" && state !== "error" && Date.now() < deadline) {
    await page.waitForTimeout(50);
    state = await read();
  }
  if (state === "error") {
    throw new Error("El listado no se cargó: se ve link-list-error-alert en vez de link-list o link-list-empty (plan VS-003 §5.9).");
  }
  if (state === "loading") {
    throw new Error("El listado no respondió: se quedó en link-list-loading (Cargando…) sin llegar a link-list ni link-list-empty (plan VS-003 §5.9).");
  }
  if (state === "none") {
    throw new Error("El panel no muestra el listado: no hay link-list, link-list-empty, link-list-error-alert ni link-list-loading (el panel aún no pide los enlaces, plan VS-003 §3 P-3).");
  }
}

/**
 * Enter en "Dirección larga" (F-001 §5.1 y §5.6; plan §5.5): no se envía nada y el foco pasa a "Descripción".
 * Lo escrito se conserva. Registra las peticiones desde que el panel está listo y cierra la ventana con una
 * petición centinela: cualquier petición hecha al pulsar Enter queda registrada antes que la centinela.
 * VS-003 (§5.9, cruce 1): el panel está listo cuando también respondió el listado; la cuenta empieza ahí.
 */
export async function expectEnterOnLongUrlMovesFocus(
  page: Page,
  values: { longUrl: string; description: string },
): Promise<void> {
  // El panel debe estar listo (sin peticiones pendientes y con el listado ya respondido) antes de pulsar Enter.
  await page.waitForLoadState("networkidle");
  await expectLinkListSettled(page);
  await expect(longUrlInput(page), "existe Dirección larga (plan §5.5)").toBeVisible();
  await expect(descriptionInput(page), "existe Descripción (plan §5.5)").toBeVisible();
  const urlBefore = page.url();
  const seen: Request[] = [];
  const navigations: string[] = [];
  const onRequest = (req: Request) => seen.push(req);
  const onNavigated = (frame: { url(): string }) => {
    if (frame === page.mainFrame()) navigations.push(frame.url());
  };
  page.on("request", onRequest);
  page.on("framenavigated", onNavigated);
  try {
    const longUrl = longUrlInput(page);
    const description = descriptionInput(page);
    await description.fill(values.description);
    await longUrl.fill(values.longUrl);
    await expect(longUrl, "el foco está en Dirección larga antes de Enter").toBeFocused();
    await longUrl.press("Enter");
    await expect(description, "Enter en Dirección larga pasa el foco a Descripción (F-001 §5.6)").toBeFocused();
    const sentinel = page.waitForRequest((req) => req.url().includes("enter-sentinel=1"));
    await page.evaluate(() => {
      void fetch("/styles.css?enter-sentinel=1", { cache: "no-store" });
    });
    await sentinel;
  } finally {
    page.off("request", onRequest);
    page.off("framenavigated", onNavigated);
  }
  const sentinelIndex = seen.findIndex((req) => req.url().includes("enter-sentinel=1"));
  const beforeSentinel = seen.slice(0, sentinelIndex === -1 ? seen.length : sentinelIndex);
  const forbidden = beforeSentinel
    .filter(
      (req) =>
        new URL(req.url()).pathname.startsWith("/api/links") || req.method() !== "GET" || req.isNavigationRequest(),
    )
    .map((req) => `${req.method()} ${req.url()}`);
  expect(forbidden, "Enter en Dirección larga no envía nada: ni /api/links, ni POST, ni navegación").toEqual([]);
  expect(navigations, "la página no navegó").toEqual([]);
  expect(page.url(), "la dirección de la página no cambió").toBe(urlBefore);
  await expect(longUrlInput(page), "Dirección larga conserva lo escrito").toHaveValue(values.longUrl);
  await expect(descriptionInput(page), "Descripción conserva lo escrito").toHaveValue(values.description);
}

/** Tramo de ancho (design-system §1): celular por debajo de 640 px. */
export function isPhoneWidth(width: number): boolean {
  return width < 640;
}

/**
 * Medidas del formulario en un ancho (design-system §1, §3, §4 Card; F-001 §5.5):
 * - Card: relleno space-5 = 24 px (space-4 = 16 px en celular), esquinas radius-lg = 8 px, dentro de la columna
 *   centrada de 640 px como máximo (portátil e intermedio).
 * - Campos y botón: alto mínimo size-control = 44 px; letra de los campos text-base = 16 px.
 * - Botón Acortar: ancho natural, a la izquierda (portátil e intermedio); a todo el ancho en celular.
 * - Nunca hay desplazamiento horizontal.
 * Tolerancia: 0,5 px para posiciones y anchos (redondeo de subpíxeles del navegador).
 */
export async function expectFormLayout(page: Page, width: number): Promise<void> {
  const m = await page.evaluate(() => {
    const rect = (sel: string) => document.querySelector(sel)!.getBoundingClientRect();
    const form = document.querySelector('[data-testid="shorten-form"]') as HTMLElement;
    const cs = getComputedStyle(form);
    const px = (v: string) => Number.parseFloat(v);
    const f = form.getBoundingClientRect();
    const contentLeft = f.left + px(cs.borderLeftWidth) + px(cs.paddingLeft);
    const contentWidth = form.clientWidth - px(cs.paddingLeft) - px(cs.paddingRight);
    const b = rect('[data-testid="shorten-button"]');
    const li = rect('[data-testid="long-url-input"]');
    const di = rect('[data-testid="description-input"]');
    const root = document.documentElement;
    return {
      padding: [cs.paddingTop, cs.paddingRight, cs.paddingBottom, cs.paddingLeft],
      radius: cs.borderTopLeftRadius,
      formLeft: f.left,
      formRight: f.right,
      formWidth: f.width,
      contentLeft,
      contentWidth,
      buttonLeft: b.left,
      buttonWidth: b.width,
      buttonHeight: b.height,
      longUrlHeight: li.height,
      descriptionHeight: di.height,
      longUrlFont: getComputedStyle(document.querySelector('[data-testid="long-url-input"]')!).fontSize,
      descriptionFont: getComputedStyle(document.querySelector('[data-testid="description-input"]')!).fontSize,
      scrollWidth: root.scrollWidth,
      clientWidth: root.clientWidth,
    };
  });
  const info = JSON.stringify(m);
  const phone = isPhoneWidth(width);
  const pad = phone ? "16px" : "24px";
  // Valores fijos, leídos juntos y comparados una vez.
  expect(
    {
      padding: m.padding,
      radius: m.radius,
      longUrlFont: m.longUrlFont,
      descriptionFont: m.descriptionFont,
    },
    `Card y campos a ${width} px (design-system: relleno ${pad}, radius-lg 8 px, text-base 16 px)`,
  ).toEqual({ padding: [pad, pad, pad, pad], radius: "8px", longUrlFont: "16px", descriptionFont: "16px" });
  expect(m.longUrlHeight, `alto mínimo 44 px de Dirección larga: ${info}`).toBeGreaterThanOrEqual(44);
  expect(m.descriptionHeight, `alto mínimo 44 px de Descripción: ${info}`).toBeGreaterThanOrEqual(44);
  expect(m.buttonHeight, `alto mínimo 44 px del botón: ${info}`).toBeGreaterThanOrEqual(44);
  expect(m.scrollWidth, `sin desplazamiento horizontal a ${width} px: ${info}`).toBeLessThanOrEqual(m.clientWidth);
  expect(m.formLeft, `la tarjeta empieza dentro de la ventana: ${info}`).toBeGreaterThanOrEqual(0);
  expect(m.formRight, `la tarjeta termina dentro de la ventana: ${info}`).toBeLessThanOrEqual(m.clientWidth);
  expect(Math.abs(m.buttonLeft - m.contentLeft), `Acortar alineado a la izquierda: ${info}`).toBeLessThanOrEqual(0.5);
  if (phone) {
    expect(
      Math.abs(m.buttonWidth - m.contentWidth),
      `a ${width} px (celular) Acortar va a todo el ancho de la tarjeta: ${info}`,
    ).toBeLessThanOrEqual(0.5);
  } else {
    expect(m.formWidth, `columna de 640 px como máximo: ${info}`).toBeLessThanOrEqual(640.5);
    expect(
      Math.abs((m.formLeft + m.formRight) / 2 - m.clientWidth / 2),
      `columna centrada: ${info}`,
    ).toBeLessThanOrEqual(0.5);
    expect(m.buttonWidth, `a ${width} px Acortar tiene su ancho natural, no todo el ancho: ${info}`).toBeLessThan(
      m.contentWidth - 0.5,
    );
  }
}
