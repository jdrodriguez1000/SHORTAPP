// JOURNEY-1 — recorrido completo de punta a punta (VS-001, lote 8, paso P-10). Lo usa published-journey.spec.ts.
// Está en un módulo aparte para correrlo también con daños a propósito (autorrevisión del tester, punto 9).
// Contrato: plan VS-001 §3 P-10 (JOURNEY-1 y su rojo de control), §5.4 (GET /admin, POST /api/links, GET /{shortCode}),
// §5.5 (identificadores del panel), §5.6 (credenciales de process.env y datos únicos por corrida), §6.1 (textos) y
// §9 R-4 (portapapeles), R-5 (caché), R-13 (origen de la shortUrl); F-001 CA-1, CA-3, CA-4; F-002 CA-16.
// Corre igual en local (sin BASE_URL: la configuración levanta el servidor) y contra la previsualización (BASE_URL).
// Usuario y clave: solo process.env.ADMIN_USER y ADMIN_KEY (adminCredentials); nunca se escriben ni se muestran.
// Cada contexto se crea con browser.newContext(): hereda las opciones de `use` (baseURL, idioma, desvío de Vercel si
// existe), y solo el del panel recibe httpCredentials. El destino https://ejemplo.com/... se responde con CDP Fetch
// (traceNavigation), que no apaga la caché del navegador (L-038), sin salir a internet.
import { expect, test, type Browser, type BrowserContextOptions, type Request } from "@playwright/test";
import { WWW_AUTHENTICATE, adminCredentials } from "./admin-access-checks";
import { traceNavigation } from "./open-link-checks";
import { COPIED_MESSAGE, expectPostSent, trackLinkPosts } from "./shorten-checks";

type Credentials = { username: string; password: string };
type Created = { shortCode: string; shortUrl: string; longUrl: string; description: string };

/** Ganchos solo para los daños a propósito del tester. La prueba real no pasa ninguno. */
export type JourneyHooks = {
  /** Usuario y clave que da el contexto del panel (rojo de control: una clave equivocada). */
  credentials?: (right: Credentials) => Credentials;
  /** Opciones del contexto sin clave del paso 1. */
  noKeyContext?: BrowserContextOptions;
  /** Script que corre en el panel antes de la app. */
  adminInitScript?: () => void;
  /** Opciones del contexto nuevo que abre la dirección corta. */
  publicContext?: BrowserContextOptions;
  /** Dirección que se abre en lugar de la copiada. */
  target?: (copied: string) => string | Promise<string>;
};

export const JOURNEY_DESCRIPTION = "Recorrido JOURNEY-1";

export async function runJourney(browser: Browser, hooks: JourneyHooks = {}): Promise<void> {
  const contexts: { close: () => Promise<void> }[] = [];
  try {
    await test.step("1. sin usuario ni clave, el panel los pide y no muestra el formulario (CA-1, TC-005, TC-039)", async () => {
      const noKey = await browser.newContext(hooks.noKeyContext ?? {});
      contexts.push(noKey);
      const page = await noKey.newPage();
      const response = await page.goto("/admin");
      expect(response, "abrir /admin da una respuesta").not.toBeNull();
      expect(
        { status: response!.status(), wwwAuthenticate: (await response!.allHeaders())["www-authenticate"] },
        "sin usuario ni clave, /admin responde 401 y pide usuario y clave con WWW-Authenticate exacto (plan §5.4)",
      ).toEqual({ status: 401, wwwAuthenticate: WWW_AUTHENTICATE });
      expect(
        await page.evaluate(() => document.querySelectorAll('[data-testid="shorten-form"]').length),
        "sin usuario ni clave no aparece shorten-form (CA-1)",
      ).toBe(0);
    });

    const right = adminCredentials();
    const credentials = hooks.credentials ? hooks.credentials(right) : right;
    const admin = await browser.newContext({ httpCredentials: credentials });
    contexts.push(admin);
    if (hooks.adminInitScript) await admin.addInitScript(hooks.adminInitScript);
    const page = await admin.newPage();

    await test.step("2. entrar al panel con ADMIN_USER y ADMIN_KEY: el navegador responde al 401 con ellos y aparece el formulario (CA-1, TC-006, TC-039)", async () => {
      const response = await page.goto("/admin");
      expect(response, "abrir /admin da una respuesta").not.toBeNull();
      expect(
        response!.status(),
        "JOURNEY-1, entrada al panel con ADMIN_USER y ADMIN_KEY del entorno: se espera 200 (plan §5.4). Un 401 aquí es el rojo de control: el usuario o la clave no son los configurados en el entorno publicado",
      ).toBe(200);
      await expect(page.getByTestId("shorten-form"), "con usuario y clave aparece shorten-form (CA-1, plan §5.5)").toBeVisible();
      // React listo (sin peticiones pendientes) antes de escribir y pulsar.
      await page.waitForLoadState("networkidle");
    });

    const origin = new URL(page.url()).origin;
    const longUrl = `https://ejemplo.com/e2e/${Date.now()}`;
    let created!: Created;

    await test.step("3. acortar una dirección única por corrida: 201 y la shortUrl = dirección de la app + / + 6 caracteres (CA-3, TC-001)", async () => {
      await admin.grantPermissions(["clipboard-read", "clipboard-write"], { origin });
      const tracker = trackLinkPosts(page);
      await page.getByTestId("long-url-input").fill(longUrl);
      await page.getByTestId("description-input").fill(JOURNEY_DESCRIPTION);
      await page.getByTestId("shorten-button").click();
      const request = await expectPostSent(tracker);
      const response = await request.response();
      expect(response, "el POST a /api/links tiene respuesta").not.toBeNull();
      expect(response!.status(), "el servidor publicado crea el enlace: 201 (plan §5.4)").toBe(201);
      created = (await response!.json()) as Created;
      expect(
        { longUrl: created.longUrl, description: created.description },
        "la respuesta trae la dirección y la descripción escritas (plan §5.4)",
      ).toEqual({ longUrl, description: JOURNEY_DESCRIPTION });
      expect(created.shortCode, "shortCode de 6 caracteres de a-z, A-Z, 0-9 (A-001, A-002)").toMatch(/^[A-Za-z0-9]{6}$/);
      expect(created.shortUrl, "shortUrl = origen de la app + / + shortCode (CA-3, plan R-13)").toBe(`${origin}/${created.shortCode}`);
      await expect
        .poll(() => page.evaluate(() => document.querySelector('[data-testid="short-url"]')?.textContent ?? null), {
          message: "en pantalla, short-url = shortUrl de la respuesta, exacto (plan §5.5)",
        })
        .toBe(created.shortUrl);
    });

    let copied = "";
    await test.step("4. copiar: el portapapeles tiene exactamente la shortUrl y aparece la confirmación (CA-4, TC-004)", async () => {
      await page.getByTestId("copy-button").click();
      await expect
        .poll(() => page.evaluate(() => navigator.clipboard.readText()), {
          message: "el portapapeles contiene exactamente la shortUrl mostrada (CA-4)",
        })
        .toBe(created.shortUrl);
      await expect(page.getByTestId("copy-status"), "confirmación exacta (plan §6.1)").toHaveText(COPIED_MESSAGE);
      copied = await page.evaluate(() => navigator.clipboard.readText());
    });

    await test.step("5. abrir lo copiado en un navegador nuevo, sin clave: 307 a la longUrl, se llega a ella y nunca se pide la clave (CA-16, TC-041, TC-056)", async () => {
      const publicContext = await browser.newContext(hooks.publicContext ?? {});
      contexts.push(publicContext);
      const visitor = await publicContext.newPage();
      const trace = await traceNavigation(visitor);
      const requests: Request[] = [];
      visitor.on("request", (r) => requests.push(r));
      const target = hooks.target ? await hooks.target(copied) : copied;
      await visitor.goto(target);
      expect(
        trace.hops.map((h) => ({ from: h.from, to: h.to, status: h.status, fromCache: h.fromCache })),
        "abrir la dirección copiada responde una sola redirección 307, servida por la app (no por la caché), directa a la longUrl (plan §5.4, CA-16)",
      ).toEqual([{ from: copied, to: longUrl, status: 307, fromCache: false }]);
      await expect
        .poll(() => visitor.url(), { message: "el navegador nuevo llega a la longUrl (CA-16)" })
        .toBe(longUrl);
      const toShort = requests.filter((r) => r.url() === copied);
      expect(toShort.length, "el navegador nuevo pidió la dirección copiada").toBeGreaterThan(0);
      for (const r of toShort) {
        // Se compara "hay o no hay encabezado", nunca su valor: si fallara, el mensaje no muestra usuario ni clave.
        expect("authorization" in (await r.allHeaders()), "el navegador nuevo no manda usuario ni clave a la dirección corta (C-012)").toBe(false);
      }
      expect(trace.challenges, "nunca se pide la clave: ninguna respuesta 401 ni WWW-Authenticate (C-012)").toEqual([]);
    });
  } finally {
    for (const c of contexts) await c.close();
  }
}
