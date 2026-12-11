// Escenarios de la ronda 1 de la revisión de cierre (VS-001, D-025): BRK-U-1 (paso R1-3) y BRK-U-2 (paso R1-2).
// Los usa review-round-1.spec.ts. Están en un módulo aparte para correrlos también contra una implementación de
// referencia y contra daños a propósito (autorrevisión del tester, punto 9): los ganchos opcionales `afterOpen`
// y `prepareContext` solo existen para eso; las pruebas reales no los pasan.
// Contrato: plan VS-001 §4 (fila "Ronda 1"), §5.4 (POST /api/links: 400 INVALID_BODY si el Content-Type no es
// application/json; 201 al crear), §5.5 (identificadores del panel); reports/clasificacion-9c.md;
// reproducciones BRK-U-1 y BRK-U-2 de reports/breaker-user.md.
// VS-002, lote 8 (P-8): el panel entra con sesión. BRK-U-2 usa la cookie que pone la app (SameSite=Lax, §5.6): el
// envío ajeno ya no la lleva (401), y el rechazo del texto plano (400) se vigila con una petición con sesión.
// Las direcciones que se crean de verdad son únicas por corrida (plan §5.6).
import { expect, type APIRequestContext, type Browser, type BrowserContext, type Page } from "@playwright/test";
import { countLinksWith, sessionCookieHeader, signInThroughApp } from "./session-support";
import { descriptionInput, longUrlInput } from "./shorten-form-checks";
import { openReadyPanel } from "./shorten-checks";

let runCounter = 0;
function unique(base: string): string {
  runCounter += 1;
  return `${base}/${Date.now()}-${process.pid}-${runCounter}`;
}

// ---------------------------------------------------------------------------------------------------------------
// BRK-U-1 — palabra larga sin espacios en la descripción: la página no se desplaza a lo ancho
// ---------------------------------------------------------------------------------------------------------------

export type LongDescriptionCase = { name: string; width: number; height: number; description: string };

/** Los dos casos del reporte del breaker-user (BRK-U-1). La descripción de 150 caracteres es el máximo permitido (A-003). */
export const LONG_DESCRIPTION_CASES: LongDescriptionCase[] = [
  {
    name: "celular 320 px, nombre de archivo de 62 caracteres sin espacios",
    width: 320,
    height: 640,
    description: "Informe_final_presupuesto_2027_version_definitiva_revisada.pdf",
  },
  { name: "portátil 1366 px, 150 caracteres sin espacios", width: 1366, height: 768, description: "x".repeat(150) },
];
if (LONG_DESCRIPTION_CASES[0].description.length !== 62 || LONG_DESCRIPTION_CASES[1].description.length !== 150) {
  throw new Error("Datos de borde mal armados: 62 y 150 caracteres.");
}

/** Crea de verdad un enlace con esa descripción y mide si la página se desplaza a lo ancho (design-system principio 1). */
export async function scenarioLongDescriptionNoOverflow(
  page: Page,
  c: LongDescriptionCase,
  afterOpen?: (page: Page) => Promise<void>,
): Promise<void> {
  await page.setViewportSize({ width: c.width, height: c.height });
  await openReadyPanel(page);
  if (afterOpen) await afterOpen(page);
  await longUrlInput(page).fill(unique("https://ejemplo.com/brk-u-1"));
  await descriptionInput(page).fill(c.description);
  await page.getByTestId("shorten-button").click();
  // Precondición: el enlace sí se creó y la descripción se ve completa (plan §5.5), para que el rojo sea por el ancho.
  await expect(page.getByTestId("short-url-result"), "el enlace se creó y se ve el resultado (plan §5.5)").toBeVisible();
  await expect(page.getByTestId("saved-description"), "la descripción guardada se ve completa (plan §5.5)").toHaveText(
    c.description,
  );
  const m = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    clientWidth: document.documentElement.clientWidth,
    innerWidth: window.innerWidth,
  }));
  expect(m.clientWidth, "la ventana mide lo que pidió la prueba (sin barra de desplazamiento lateral ajena)").toBeLessThanOrEqual(
    c.width,
  );
  expect(
    m.scrollWidth,
    `BRK-U-1: la página no debe desplazarse a lo ancho (design-system principio 1): ancho de la página ${m.scrollWidth} px en una ventana de ${m.clientWidth} px`,
  ).toBeLessThanOrEqual(m.clientWidth);
  // Que no se esconda el desborde: la descripción se parte DENTRO de la tarjeta (clasificacion-9c, plan R1-3), así que
  // la tarjeta del resultado, la descripción, la dirección corta y Copiar quedan enteros dentro de la ventana.
  for (const testId of ["short-url-result", "saved-description", "short-url", "copy-button"]) {
    const box = await page.getByTestId(testId).evaluate((el) => {
      const r = el.getBoundingClientRect();
      return { left: r.left, right: r.right };
    });
    expect(box.left, `BRK-U-1: ${testId} no empieza fuera de la ventana por la izquierda`).toBeGreaterThanOrEqual(0);
    expect(
      box.right,
      `BRK-U-1: ${testId} queda dentro de la ventana (borde derecho ${box.right} px, ventana ${m.clientWidth} px)`,
    ).toBeLessThanOrEqual(m.clientWidth);
  }
  // El texto mismo (no solo su caja) queda dentro de la tarjeta del resultado: la descripción se parte en varias líneas
  // en vez de salirse (un `overflow: hidden` o unos puntos suspensivos la dejarían fuera y esta lectura lo ve).
  // La tarjeta no se ensancha para acomodar el texto: sigue dentro de la columna de 640 px (design-system §1; F-001 §5.5).
  const cardWidth = await page.getByTestId("short-url-result").evaluate((el) => el.getBoundingClientRect().width);
  expect(
    cardWidth,
    `BRK-U-1: la tarjeta del resultado no pasa de la columna de 640 px (mide ${cardWidth} px)`,
  ).toBeLessThanOrEqual(640.5);
  const text = await page.evaluate(() => {
    const card = document.querySelector('[data-testid="short-url-result"]')!.getBoundingClientRect();
    const rightOfText = (id: string) => {
      const range = document.createRange();
      range.selectNodeContents(document.querySelector(`[data-testid="${id}"]`)!);
      return Math.max(...Array.from(range.getClientRects()).map((r) => r.right));
    };
    return {
      cardRight: card.right,
      description: rightOfText("saved-description"),
      shortUrl: rightOfText("short-url"),
    };
  });
  expect(
    text.description,
    `BRK-U-1: el texto de la descripción queda dentro de la tarjeta (borde del texto ${text.description} px, de la tarjeta ${text.cardRight} px)`,
  ).toBeLessThanOrEqual(text.cardRight + 0.5);
  expect(
    text.shortUrl,
    `BRK-U-1: el texto de la dirección corta queda dentro de la tarjeta (borde del texto ${text.shortUrl} px, de la tarjeta ${text.cardRight} px)`,
  ).toBeLessThanOrEqual(text.cardRight + 0.5);
}

// ---------------------------------------------------------------------------------------------------------------
// BRK-U-2 — envío desde otro sitio (formulario text/plain) con el navegador con sesión
// ---------------------------------------------------------------------------------------------------------------

/**
 * Un formulario `enctype="text/plain"` de otro sitio arma un JSON y lo envía a /api/links mientras el navegador del
 * dueño tiene sesión. Debe rechazarse (401 UNAUTHORIZED: la cookie no viaja desde otro sitio, VS-002 CA-40) y no
 * guardarse nada. Además, el mismo cuerpo en texto plano CON sesión se rechaza (400 INVALID_BODY, plan §5.4). Después
 * el dueño acorta esa misma dirección y recibe 201 (la dirección sigue libre).
 */
export async function scenarioCrossSiteFormRejected(
  browser: Browser,
  request: APIRequestContext,
  baseURL: string,
  prepareContext?: (ctx: BrowserContext) => Promise<void>,
): Promise<void> {
  const origin = new URL(baseURL).origin;
  const ctx = await browser.newContext({ baseURL: origin });
  try {
    // El dueño ya entró a su panel: el navegador tiene la cookie de sesión que puso la app.
    await signInThroughApp(ctx);
    if (prepareContext) await prepareContext(ctx);
    const page = await ctx.newPage();
    await page.goto("/admin");
    await expect(page.getByTestId("shorten-form"), "el dueño está dentro del panel (plan §5.4 GET /admin)").toBeVisible();

    // Luego abre una página ajena que envía sola un formulario a /api/links, con el cuerpo como texto plano.
    const target = unique("https://ejemplo.com/brk-u-2");
    const fieldName = `{"longUrl":"${target}","description":"Creado por otro sitio","x":"`;
    const evil = "https://sitio-ajeno.example/";
    await page.route(evil, (route) =>
      route.fulfill({
        contentType: "text/html",
        body: `<form id="f" method="POST" action="${origin}/api/links" enctype="text/plain"><input name='${fieldName}' value='"}'></form><script>document.getElementById("f").submit()</script>`,
      }),
    );
    const posted = page.waitForResponse((r) => r.url() === `${origin}/api/links` && r.request().method() === "POST");
    await page.goto(evil);
    const response = await posted;
    // La petición que salió realmente era texto plano (si no, la prueba no ejercitaría lo que dice).
    expect(
      response.request().headers()["content-type"] ?? "",
      "el envío ajeno sale como text/plain (así lo arma enctype=text/plain)",
    ).toMatch(/^text\/plain/);
    const crossSiteStatus = response.status();
    let crossSiteBody = "";
    try {
      crossSiteBody = await response.text();
    } catch {
      // Si el navegador no deja leer el cuerpo de la navegación, solo se comprueba el código.
    }

    expect(crossSiteStatus, `BRK-U-2: desde otro sitio no viaja la sesión: 401 (CA-40); cuerpo: ${crossSiteBody}`).toBe(401);
    expect(crossSiteBody, "cuerpo exacto del rechazo (plan §5.4)").toBe('{"error":"UNAUTHORIZED"}');
    expect(await countLinksWith(target), "el envío ajeno no guardó nada").toBe(0);

    // El borde que vigilaba BRK-U-2: texto plano con sesión válida tampoco crea nada.
    const cookie = await sessionCookieHeader();
    const plain = await request.post("/api/links", {
      headers: { Cookie: cookie, "content-type": "text/plain" },
      data: Buffer.from(JSON.stringify({ longUrl: target, description: "texto plano" })),
    });
    expect(
      { status: plain.status(), body: await plain.text() },
      "un Content-Type que no es application/json da 400 (plan §5.4)",
    ).toEqual({ status: 400, body: '{"error":"INVALID_BODY"}' });
    expect(await countLinksWith(target), "el texto plano no guardó nada").toBe(0);

    // ¿Quedó guardada? Si la dirección sigue libre, el dueño puede acortarla él mismo (201).
    const owner = await request.post("/api/links", {
      headers: { Cookie: cookie },
      data: { longUrl: target, description: "control del dueño" },
    });
    const ownerStatus = owner.status();
    const ownerBody = await owner.text();
    expect(
      ownerStatus,
      `BRK-U-2: no se guardó nada: la dirección sigue libre para el dueño (201); respuesta: ${ownerBody}`,
    ).toBe(201);
  } finally {
    await ctx.close();
  }
}
