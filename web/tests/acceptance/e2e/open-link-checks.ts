// Escenarios de "Abrir la dirección corta" en el navegador (VS-001, lote 7, paso P-9). Los usan open-link.spec.ts y
// duplicate-open.captures.spec.ts. Están en un módulo aparte para correrlos también contra una referencia y contra
// daños a propósito (autorrevisión del tester, punto 9), sin repetirlos.
// Contrato: plan VS-001 §3 P-9, §5.4 (GET /{shortCode}), §5.5 (páginas de mensaje), §5.6 (datos únicos por corrida),
// §6.2 (textos exactos) y §9 R-5 (distinguir "llegó a la app" de "salió de la caché" con CDP: redirectResponse.
// fromDiskCache); F-002 §5.2, §5.5, §5.6 y §6 (CA-16 a CA-18); evidencia preparacion-humo-r4-r5.md.
// El navegador de cada prueba es nuevo y nunca dio usuario ni clave: el contexto de Playwright no tiene
// httpCredentials ni Authorization (la configuración solo agrega el desvío de Vercel, si existe).
// El destino (https://ejemplo.com/...) es externo: la prueba responde por él sin salir a internet con CDP Fetch,
// que no apaga la caché del navegador (page.route sí la apaga, y TC-056 necesita la caché encendida).
import { expect, type APIRequestContext, type Page, type Request } from "@playwright/test";
import { adminCredentials, basicHeader, expectNoHorizontalOverflow } from "./admin-access-checks";
import { withRun } from "./shorten-checks";
import { BRAND, HTML_CONTENT_TYPE, NOT_FOUND_PAGE, NO_STORE } from "../shared/texts-f002";

export type CreatedLink = { shortCode: string; shortUrl: string; longUrl: string; description: string };

/** Crea un enlace con la API real y el usuario y la clave del entorno (plan §5.4 y §5.6). */
export async function createLinkViaApi(request: APIRequestContext, longUrl: string, description: string): Promise<CreatedLink> {
  const { username, password } = adminCredentials();
  const response = await request.post("/api/links", {
    headers: { Authorization: basicHeader(`${username}:${password}`) },
    data: { longUrl, description },
  });
  expect(response.status(), "preparación: el enlace se crea con la API, 201 (plan §5.4)").toBe(201);
  const created = (await response.json()) as CreatedLink;
  expect(created.longUrl, "preparación: la longUrl guardada es la enviada").toBe(longUrl);
  return created;
}

/** Ganchos solo para la referencia temporal del tester: abrir otra dirección en lugar de la shortUrl creada. */
export type OpenHooks = { target?: (created: CreatedLink) => Promise<string> | string };

type Hop = { from: string; to: string; status: number; fromCache: boolean; cacheControl: string | null };

function header(headers: Record<string, unknown>, name: string): string | null {
  const found = Object.entries(headers).find(([k]) => k.toLowerCase() === name);
  return found ? String(found[1]) : null;
}

/**
 * Observa la navegación con CDP: cada redirección (requestWillBeSent con redirectResponse) y cada respuesta, y
 * responde por el destino externo https://ejemplo.com/* con una página mínima.
 */
export async function traceNavigation(page: Page) {
  const hops: Hop[] = [];
  const challenges: string[] = [];
  const cdp = await page.context().newCDPSession(page);
  cdp.on("Network.requestWillBeSent", (e) => {
    const r = e.redirectResponse;
    if (!r) return;
    hops.push({
      from: r.url,
      to: e.request.url,
      status: r.status,
      fromCache: r.fromDiskCache === true || r.fromPrefetchCache === true,
      cacheControl: header(r.headers, "cache-control"),
    });
    if (r.status === 401 || header(r.headers, "www-authenticate") !== null) challenges.push(`${r.status} ${r.url}`);
  });
  cdp.on("Network.responseReceived", (e) => {
    if (e.response.status === 401 || header(e.response.headers, "www-authenticate") !== null) {
      challenges.push(`${e.response.status} ${e.response.url}`);
    }
  });
  cdp.on("Fetch.requestPaused", (e) => {
    void cdp
      .send("Fetch.fulfillRequest", {
        requestId: e.requestId,
        responseCode: 200,
        responseHeaders: [{ name: "Content-Type", value: "text/html; charset=utf-8" }],
        body: Buffer.from("<!doctype html><title>Destino</title><p>Destino externo simulado por la prueba</p>").toString("base64"),
      })
      .catch(() => {});
  });
  await cdp.send("Network.enable");
  await cdp.send("Fetch.enable", { patterns: [{ urlPattern: "https://ejemplo.com/*", requestStage: "Request" }] });
  return { hops, challenges };
}

/** El navegador nunca manda usuario ni clave a la dirección corta: nunca los dio (CA-16; plan §3 P-9). */
async function expectNoCredentialsSent(requests: Request[], target: string): Promise<void> {
  const toTarget = requests.filter((r) => r.url() === target);
  expect(toTarget.length, "el navegador pidió la dirección corta").toBeGreaterThan(0);
  for (const r of toTarget) {
    // Se compara "hay o no hay encabezado", nunca su valor: si fallara, el mensaje no muestra usuario ni clave.
    expect("authorization" in (await r.allHeaders()), "el navegador no manda usuario ni clave a la dirección corta").toBe(false);
  }
}

/**
 * TC-041 (CA-16, C-012): crear un enlace a https://ejemplo.com/destino (único por corrida) y abrir su shortUrl en un
 * navegador nuevo, sin clave: una sola redirección 307 a la longUrl guardada, se llega a ella y nunca se pide la clave.
 */
export async function scenarioTc041(page: Page, request: APIRequestContext, hooks: OpenHooks = {}): Promise<void> {
  const longUrl = withRun("https://ejemplo.com/destino");
  const created = await createLinkViaApi(request, longUrl, "Destino TC-041");
  const target = hooks.target ? await hooks.target(created) : created.shortUrl;
  const trace = await traceNavigation(page);
  const requests: Request[] = [];
  page.on("request", (r) => requests.push(r));
  await page.goto(target);
  expect(
    trace.hops.map((h) => ({ from: h.from, to: h.to, status: h.status })),
    "abrir la shortUrl responde una redirección 307 directa a la longUrl guardada (plan §5.4, CA-16)",
  ).toEqual([{ from: target, to: longUrl, status: 307 }]);
  await expect
    .poll(() => page.url(), { message: "el navegador llega a la longUrl guardada, con su ruta y parámetros (CA-16)" })
    .toBe(longUrl);
  await expectNoCredentialsSent(requests, target);
  expect(trace.challenges, "nunca se pide la clave: ninguna respuesta 401 ni WWW-Authenticate (C-012)").toEqual([]);
}

/**
 * TC-056 (CA-18; plan §9 R-5): abrir dos veces la misma shortUrl en el mismo navegador (con otra página en medio):
 * las dos aperturas llegan a la app (la redirección viene de la red, no de la caché del navegador), las dos son 307
 * con Cache-Control: no-store y las dos terminan en la longUrl.
 */
export async function scenarioTc056(page: Page, request: APIRequestContext, hooks: OpenHooks = {}): Promise<void> {
  const longUrl = withRun("https://ejemplo.com/dos-veces");
  const created = await createLinkViaApi(request, longUrl, "Dos aperturas TC-056");
  const target = hooks.target ? await hooks.target(created) : created.shortUrl;
  const trace = await traceNavigation(page);
  const requests: Request[] = [];
  page.on("request", (r) => requests.push(r));
  await page.goto(target);
  const firstUrl = page.url();
  await page.goto("about:blank");
  await page.goto(target);
  const secondUrl = page.url();
  const hops = trace.hops.filter((h) => h.from === target);
  expect(
    hops.map((h) => ({ status: h.status, to: h.to, fromCache: h.fromCache })),
    "las dos aperturas llegan a la app: dos redirecciones 307 servidas por la red, no por la caché del navegador (CA-18, plan R-5)",
  ).toEqual([
    { status: 307, to: longUrl, fromCache: false },
    { status: 307, to: longUrl, fromCache: false },
  ]);
  expect(hops.map((h) => h.cacheControl), "cada redirección dice Cache-Control: no-store (plan §5.4, C-018)").toEqual([
    NO_STORE,
    NO_STORE,
  ]);
  expect([firstUrl, secondUrl], "las dos aperturas terminan en la longUrl (CA-18)").toEqual([longUrl, longUrl]);
  await expectNoCredentialsSent(requests, target);
  expect(trace.challenges, "nunca se pide la clave (C-012)").toEqual([]);
}

/** Código con un carácter fuera de A-002: nunca existe, aunque la base de desarrollo se reutilice (plan §5.6). */
export const NOT_FOUND_PATH = "/aB3x-9";

/**
 * TC-046 en el navegador (CA-17; F-002 §5.2 estado 2, §5.5 y §5.6): abrir /aB3x-9 sin clave muestra la página
 * "Enlace no encontrado" con sus textos exactos, no redirige (la dirección del navegador sigue siendo la corta), no
 * pide clave, no tiene enlaces, no repite el código y no tiene desplazamiento horizontal en el ancho dado.
 */
export async function scenarioNotFoundInBrowser(page: Page, width: number): Promise<void> {
  await page.setViewportSize({ width, height: 800 });
  const requests: Request[] = [];
  page.on("request", (r) => requests.push(r));
  const response = await page.goto(NOT_FOUND_PATH);
  expect(response, "abrir la dirección da una respuesta").not.toBeNull();
  const headers = await response!.allHeaders();
  expect(
    {
      status: response!.status(),
      contentType: headers["content-type"],
      cacheControl: headers["cache-control"],
      location: headers.location,
      wwwAuthenticate: headers["www-authenticate"],
    },
    "404 con Content-Type y Cache-Control exactos, sin Location ni WWW-Authenticate (plan §5.4)",
  ).toEqual({ status: 404, contentType: HTML_CONTENT_TYPE, cacheControl: NO_STORE, location: undefined, wwwAuthenticate: undefined });
  expect(response!.request().redirectedFrom(), "no hubo redirección").toBeNull();
  const expectedUrl = new URL(NOT_FOUND_PATH, page.url()).href;
  expect(page.url(), "la dirección del navegador sigue siendo la corta (F-002 §5.6)").toBe(expectedUrl);
  await expect(page.locator("html"), "idioma de la página (plan §5.1)").toHaveAttribute("lang", "es-CO");
  await expect.poll(() => page.title(), { message: "título de la pestaña = Enlace no encontrado · ShortApp (plan §6.2)" }).toBe(
    NOT_FOUND_PAGE.title,
  );
  const brand = page.getByTestId("app-brand");
  await expect(brand, "marca de AppHeader (plan §6.2)").toHaveText(BRAND);
  await expect(brand, "la marca se ve").toBeVisible();
  await expect(page.getByTestId("app-section"), "AppHeader sin sección (F-002 §5.4)").toHaveCount(0);
  const h1 = page.getByRole("heading", { level: 1 });
  await expect(h1, "un solo h1").toHaveCount(1);
  await expect(h1, "h1 = Enlace no encontrado (CA-17, plan §6.2)").toHaveText(NOT_FOUND_PAGE.heading);
  await expect(h1, "el h1 se ve").toBeVisible();
  const text = page.getByTestId("message-text");
  await expect(text, "texto de apoyo exacto (plan §6.2)").toHaveText(NOT_FOUND_PAGE.text);
  await expect(text, "el texto se ve").toBeVisible();
  expect(
    await page.evaluate(() => ({
      links: document.querySelectorAll("a").length,
      repeatsCode: document.documentElement.outerHTML.includes("aB3x-9"),
    })),
    "sin enlaces y sin repetir el código pedido (plan §5.5; F-002 §5.1)",
  ).toEqual({ links: 0, repeatsCode: false });
  await expectNoCredentialsSent(requests, expectedUrl);
  await expectNoHorizontalOverflow(page, ['[data-testid="app-brand"]', "h1", '[data-testid="message-text"]']);
}
