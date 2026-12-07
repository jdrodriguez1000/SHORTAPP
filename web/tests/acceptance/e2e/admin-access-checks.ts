// Comprobaciones del acceso al panel (TC-005, TC-006), compartidas por admin-access.spec.ts
// y admin-access.captures.spec.ts. Contrato: plan VS-001 §3 P-3, §5.1 (isAuthorized y
// renderMessagePageHtml), §5.4 "GET /admin", §5.5 (identificadores y páginas de mensaje)
// y §6.1 (textos exactos). Están en un módulo aparte para poder comprobarlas contra una
// página de referencia sin repetirlas (autorrevisión del tester, punto 9).
import { expect, type Page, type Response } from "@playwright/test";

/** Usuario y clave del panel: siempre de las variables de entorno (plan §2.4 y §5.6). Nunca valores escritos aquí. */
export function adminCredentials(): { username: string; password: string } {
  const username = process.env.ADMIN_USER;
  const password = process.env.ADMIN_KEY;
  if (!username || !password) {
    throw new Error(
      "Faltan ADMIN_USER o ADMIN_KEY en el entorno de las pruebas (plan §2.4 y §5.6: web/.env.local en el portátil, el workflow en la CI).",
    );
  }
  return { username, password };
}

/** Encabezado Authorization de la autenticación básica: "Basic " + base64("usuario:clave") (plan §5.1). */
export function basicHeader(userAndKey: string, scheme = "Basic"): string {
  return `${scheme} ${Buffer.from(userAndKey, "utf8").toString("base64")}`;
}

/** Cambia mayúsculas por minúsculas y al revés (para el borde "distingue mayúsculas", plan §5.1). */
export function swapCase(text: string): string {
  return Array.from(text)
    .map((ch) => (ch === ch.toUpperCase() ? ch.toLowerCase() : ch.toUpperCase()))
    .join("");
}

// Textos exactos (plan §6.1). "·" es el punto medio (U+00B7), con un espacio normal a cada lado.
export const BRAND_TEXT = "ShortApp";
export const DENIED_TAB_TITLE = "Acceso restringido · ShortApp";
export const DENIED_HEADING = "Acceso restringido";
export const DENIED_TEXT =
  "Para entrar al panel se necesitan el usuario y la clave. Recargue la página para volver a intentarlo.";
export const PANEL_SECTION = "Panel";
export const PANEL_HEADING = "Acortar un enlace";
export const PANEL_LEAD =
  "Escriba la dirección larga y una descripción. ShortApp le entrega una dirección corta para copiar y compartir.";

// Encabezados exactos de la respuesta 401 (plan §5.4).
export const WWW_AUTHENTICATE = 'Basic realm="ShortApp", charset="UTF-8"';
export const HTML_CONTENT_TYPE = "text/html; charset=utf-8";
export const NO_STORE = "no-store";

/** Abre una ruta y devuelve la respuesta (nunca nula). */
export async function open(page: Page, path: string): Promise<Response> {
  const response = await page.goto(path);
  expect(response, `abrir ${path} debe dar una respuesta`).not.toBeNull();
  return response as Response;
}

/**
 * Acceso negado (plan §5.4 "GET /admin" sin usuario y clave válidos, y §5.1 renderMessagePageHtml):
 * 401 con WWW-Authenticate (el navegador vuelve a pedir usuario y clave, CA-1) y, como cuerpo,
 * la página "Acceso restringido" (lo que se ve al pulsar Cancelar), sin el formulario ni el panel.
 */
export async function expectAccessDenied(page: Page, response: Response): Promise<void> {
  expect(response.status(), "sin usuario y clave válidos: 401 (plan §5.4)").toBe(401);
  const headers = await response.allHeaders();
  expect(headers["www-authenticate"], "WWW-Authenticate exacto: el navegador vuelve a pedir usuario y clave (plan §5.4)").toBe(
    WWW_AUTHENTICATE,
  );
  expect(headers["content-type"], "Content-Type exacto (plan §5.4)").toBe(HTML_CONTENT_TYPE);
  expect(headers["cache-control"], "Cache-Control exacto (plan §5.4)").toBe(NO_STORE);

  // Documento de renderMessagePageHtml (plan §5.1).
  await expect(page.locator("html"), "idioma de la página (plan §5.1)").toHaveAttribute("lang", "es-CO");
  await expect(page.locator('meta[name="viewport"]'), "meta viewport (plan §5.1)").toHaveAttribute(
    "content",
    "width=device-width, initial-scale=1",
  );
  await expect(
    page.locator('link[rel="stylesheet"][href="/styles.css"]'),
    "enlace a /styles.css (plan §5.1)",
  ).toHaveCount(1);
  await expect
    .poll(() => page.title(), { message: "título de la pestaña = Acceso restringido · ShortApp (plan §6.1)" })
    .toBe(DENIED_TAB_TITLE);
  const brand = page.getByTestId("app-brand");
  await expect(brand, "marca de AppHeader (plan §5.1 y §5.5)").toHaveText(BRAND_TEXT);
  await expect(brand, "la marca se ve").toBeVisible();
  await expect(page.getByTestId("app-section"), "AppHeader sin sección (plan §5.1)").toHaveCount(0);
  const h1 = page.getByRole("heading", { level: 1 });
  await expect(h1, "un solo h1").toHaveCount(1);
  await expect(h1, "h1 = Acceso restringido (plan §6.1)").toHaveText(DENIED_HEADING);
  await expect(h1, "el h1 se ve").toBeVisible();
  const text = page.getByTestId("message-text");
  await expect(text, "texto de Acceso restringido (plan §6.1)").toHaveText(DENIED_TEXT);
  await expect(text, "el texto se ve").toBeVisible();
  await expect(page.locator("a"), "páginas de mensaje sin enlaces (plan §5.5)").toHaveCount(0);

  // No ve el panel ni el formulario (CA-1).
  await expect(page.getByTestId("shorten-form"), "sin formulario (CA-1)").toHaveCount(0);
  await expect(page.getByTestId("page-lead"), "sin el texto de apoyo del panel").toHaveCount(0);
  await expect(page.getByText(PANEL_HEADING), "sin el título del panel").toHaveCount(0);
}

/** Panel con usuario y clave válidos en P-3 (plan §3 P-3, §5.4, §5.5 y §6.1): AppHeader con sección, h1 y texto de apoyo. */
export async function expectPanel(page: Page, response: Response): Promise<void> {
  expect(response.status(), "con usuario y clave válidos: 200 (plan §5.4)").toBe(200);
  await expect(page.locator("html"), "idioma de la página (plan §3 P-1)").toHaveAttribute("lang", "es-CO");
  const brand = page.getByTestId("app-brand");
  await expect(brand, "marca de AppHeader (plan §5.5)").toHaveText(BRAND_TEXT);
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
  // No es la página de acceso negado.
  await expect(page.getByTestId("message-text"), "sin el texto de Acceso restringido").toHaveCount(0);
  await expect(page.getByText(DENIED_HEADING), "sin Acceso restringido").toHaveCount(0);
}

/** Sin desplazamiento horizontal y con cada elemento dado entero dentro de la ventana (design-system, principio 1; F-001 §5.5). */
export async function expectNoHorizontalOverflow(page: Page, testIdsOrSelectors: string[]): Promise<void> {
  const sizes = await page.evaluate((selectors) => {
    const root = document.documentElement;
    return {
      scrollWidth: root.scrollWidth,
      clientWidth: root.clientWidth,
      boxes: selectors.map((sel) => {
        const el = document.querySelector(sel);
        const box = el?.getBoundingClientRect();
        return {
          sel,
          left: box?.left ?? null,
          right: box?.right ?? null,
          scrollWidth: el instanceof HTMLElement ? el.scrollWidth : null,
          clientWidth: el instanceof HTMLElement ? el.clientWidth : null,
        };
      }),
    };
  }, testIdsOrSelectors);
  expect(sizes.scrollWidth, `sin desplazamiento horizontal: ${JSON.stringify(sizes)}`).toBeLessThanOrEqual(
    sizes.clientWidth,
  );
  for (const box of sizes.boxes) {
    expect(box.left, `${box.sel} existe`).not.toBeNull();
    expect(box.left as number, `${box.sel} empieza dentro de la ventana`).toBeGreaterThanOrEqual(0);
    expect(box.right as number, `${box.sel} termina dentro de la ventana`).toBeLessThanOrEqual(sizes.clientWidth);
    expect(box.scrollWidth as number, `${box.sel} no se corta`).toBeLessThanOrEqual(box.clientWidth as number);
  }
}
