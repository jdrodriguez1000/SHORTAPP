// JOURNEY-2 — recorrido completo de punta a punta (VS-002, lote 9, paso P-10). Lo usa published-journey.spec.ts.
// Reemplaza a JOURNEY-1 (VS-001): entra pidiendo el código, así que vuelve a correr contra la dirección publicada.
// Contrato: plan VS-002 §3 P-10, §5.4, §5.6, §5.7 (cómo se lee el código), §5.9 (identificadores) y §6.3 (el correo);
// F-004 CA-29, CA-31 y CA-39 (TC-077, TC-078 y TC-096).
// Sin BASE_URL: servidor local, el código sale de la carpeta de correos (no se llama a Resend).
// Con BASE_URL: no se toca ninguna base; el código se lee de la API de Resend con RESEND_READ_API_KEY.
// L-042: ni el correo autorizado, ni la clave, ni el código, ni la cookie aparecen en ningún mensaje.
// El destino https://ejemplo.com/... lo responde la propia prueba (traceNavigation), sin salir a internet.
import { expect, test, type APIRequestContext, type Browser, type Request } from "@playwright/test";
import { authorizedEmail, listOutbox, resetAccessTables } from "./access-support";
import { emailInput, LOGIN_HEADING } from "./login-checks";
import { expectNoSessionInvolved, traceNavigation } from "./open-link-checks";
import { submit } from "./request-code-checks";
import { expectStepTwo } from "./request-code-step2-checks";
import { codeInput, signInButton } from "./session-access-checks";
import { readNewCode, SESSION_COOKIE } from "./session-support";
import { expectPostSent, trackLinkPosts } from "./shorten-checks";

export const JOURNEY_DESCRIPTION = "Recorrido JOURNEY-2";

// ---------------------------------------------------------------------------------------------------------------
// El código desde Resend (solo contra BASE_URL, plan §5.7)
// ---------------------------------------------------------------------------------------------------------------

const RESEND_EMAILS = "https://api.resend.com/emails";
const MAIL_SUBJECT = "Su código de acceso a ShortApp";
/** Diferencia de reloj tolerada. Menor que el minuto entre pedidos (A-012): no alcanza al correo anterior. */
const CLOCK_SKEW_MS = 30_000;
const WAIT_FOR_MAIL_MS = 30_000;

type ListedMail = { id: string; to: string[]; subject: string; created_at: string };

/** Resend entrega fechas como "2026-04-03 22:13:42.674981+00". */
function resendTime(value: string): number {
  const time = Date.parse(value.replace(" ", "T").replace(/([+-]\d{2})$/, "$1:00"));
  if (Number.isNaN(time)) throw new Error(`Fecha de Resend que no se entiende: ${value}`);
  return time;
}

/** `null` = respuesta pasajera (demasiadas consultas o error del servidor): se reintenta. */
async function resendGet<T>(path: string, key: string): Promise<T | null> {
  const response = await fetch(`${RESEND_EMAILS}${path}`, {
    headers: { Authorization: `Bearer ${key}` },
    signal: AbortSignal.timeout(10_000),
  });
  const body = (await response.json().catch(() => ({}))) as T & { name?: string };
  if (response.ok) return body;
  if (response.status === 429 || response.status >= 500) return null;
  throw new Error(`Resend rechazó la lectura: ${response.status} ${body.name ?? ""} (¿la clave tiene permiso total?)`);
}

/** El código del correo más nuevo enviado a `recipient` después de `since`, o `null` si todavía no aparece. */
async function findCode(key: string, recipient: string, since: number): Promise<string | null> {
  const list = await resendGet<{ data: ListedMail[] }>("?limit=10", key);
  const [newest] = (list?.data ?? [])
    .filter(
      (mail) =>
        mail.subject === MAIL_SUBJECT &&
        mail.to.some((to) => to.toLowerCase() === recipient) &&
        resendTime(mail.created_at) >= since - CLOCK_SKEW_MS,
    )
    .sort((a, b) => resendTime(b.created_at) - resendTime(a.created_at));
  if (!newest) return null;
  const mail = await resendGet<{ text: string | null }>(`/${newest.id}`, key);
  return /^([0-9]{6})\r?$/m.exec(mail?.text ?? "")?.[1] ?? null;
}

/** El código enviado al autorizado después de `since`. Reintenta hasta 30 s. */
export async function readCodeFromResend(since: number): Promise<string> {
  const key = (process.env.RESEND_READ_API_KEY ?? "").trim();
  if (!key) throw new Error("RESEND_READ_API_KEY_MISSING");
  const recipient = authorizedEmail().toLowerCase();
  const deadline = Date.now() + WAIT_FOR_MAIL_MS;
  for (;;) {
    const code = await findCode(key, recipient, since);
    if (code) return code;
    if (Date.now() >= deadline) throw new Error("RESEND_CODE_NOT_FOUND: en 30 s no apareció el correo con el código.");
    await new Promise((resolve) => setTimeout(resolve, 2_000));
  }
}

// ---------------------------------------------------------------------------------------------------------------
// El recorrido
// ---------------------------------------------------------------------------------------------------------------

type Created = { shortCode: string; shortUrl: string; longUrl: string; description: string };

async function readRedirect(request: APIRequestContext, url: string) {
  const response = await request.get(url, { maxRedirects: 0 });
  const headers = response.headers();
  return {
    status: response.status(),
    location: headers.location ?? null,
    cacheControl: headers["cache-control"] ?? null,
    setsSession: (headers["set-cookie"] ?? "").includes(`${SESSION_COOKIE}=`),
  };
}

export async function runJourney(browser: Browser): Promise<void> {
  const published = !!process.env.BASE_URL;
  const email = authorizedEmail();
  const contexts: { close: () => Promise<void> }[] = [];
  try {
    const owner = await browser.newContext();
    contexts.push(owner);
    const page = await owner.newPage();
    const challenges: string[] = [];
    page.on("response", (response) => {
      if (response.status() === 401 || "www-authenticate" in response.headers()) {
        challenges.push(`${response.status()} ${new URL(response.url()).pathname}`);
      }
    });

    await test.step("1. sin cookie, abrir el panel lleva a la entrada (CA-29, TC-078)", async () => {
      expect((await owner.cookies()).filter((c) => c.name === SESSION_COOKIE).length, "sin sesión (L-044)").toBe(0);
      const response = await page.goto("/admin");
      expect(response, "abrir /admin da una respuesta").not.toBeNull();
      const first = await response!.request().redirectedFrom()?.response();
      expect(
        { redirect: first?.status() ?? null, path: new URL(page.url()).pathname },
        "sin sesión, /admin responde 307 hacia /login (plan §5.4)",
      ).toEqual({ redirect: 307, path: "/login" });
      await expect(page.getByRole("heading", { level: 1 }), "h1 de la entrada").toHaveText([LOGIN_HEADING]);
      expect(
        await page.evaluate(() => document.querySelectorAll('[data-testid="shorten-form"]').length),
        "sin sesión no aparece el formulario para acortar",
      ).toBe(0);
      await page.waitForLoadState("networkidle");
    });

    let outboxBefore: string[] = [];
    let askedAt = 0;
    await test.step("2. pedir el código con el correo autorizado", async () => {
      if (!published) {
        await resetAccessTables(); // sin esto, una corrida anterior deja la espera de un minuto
        outboxBefore = await listOutbox();
      }
      await emailInput(page).fill(email);
      askedAt = Date.now();
      const answered = page.waitForResponse((r) => new URL(r.url()).pathname === "/api/login/code");
      await submit(page, "click");
      expect(
        (await answered).status(),
        "el pedido se acepta: 200 (con 429, espere más de un minuto desde el último pedido, A-012)",
      ).toBe(200);
      await expectStepTwo(page, email);
    });

    let code = "";
    await test.step("3. leer el código (plan §5.7)", async () => {
      code = published ? await readCodeFromResend(askedAt) : await readNewCode(outboxBefore);
    });

    await test.step("4. escribirlo y ver Acortar un enlace (CA-31, TC-077)", async () => {
      await codeInput(page).fill(code);
      const answered = page.waitForResponse((r) => new URL(r.url()).pathname === "/api/login/verify");
      await signInButton(page).click();
      expect((await answered).status(), "el código abre la sesión: 200").toBe(200);
      await page.waitForURL((url) => url.pathname === "/admin", { waitUntil: "networkidle" });
      await expect(page.getByRole("heading", { level: 1 }), "se ve el panel").toHaveText(["Acortar un enlace"]);
      await expect(page.getByTestId("long-url-input"), "con el foco en Dirección larga (F-004 §5.1)").toBeFocused();
      const cookies = (await owner.cookies()).filter((c) => c.name === SESSION_COOKIE);
      expect(
        cookies.map((c) => ({ httpOnly: c.httpOnly, sameSite: c.sameSite, secure: c.secure })),
        "una cookie de sesión HttpOnly y SameSite=Lax; Secure cuando se llega por https (plan §5.6)",
      ).toEqual([{ httpOnly: true, sameSite: "Lax", secure: new URL(page.url()).protocol === "https:" }]);
    });

    const origin = new URL(page.url()).origin;
    const longUrl = `https://ejemplo.com/e2e/${Date.now()}`;
    let created!: Created;

    await test.step("5. acortar una dirección única por corrida (F-001 CA-3)", async () => {
      const tracker = trackLinkPosts(page);
      await page.getByTestId("long-url-input").fill(longUrl);
      await page.getByTestId("description-input").fill(JOURNEY_DESCRIPTION);
      await page.getByTestId("shorten-button").click();
      const response = await (await expectPostSent(tracker)).response();
      expect(response?.status(), "el enlace se crea: 201").toBe(201);
      created = (await response!.json()) as Created;
      expect(
        { longUrl: created.longUrl, description: created.description },
        "la respuesta trae lo escrito",
      ).toEqual({ longUrl, description: JOURNEY_DESCRIPTION });
      expect(created.shortCode, "shortCode de 6 caracteres (A-001, A-002)").toMatch(/^[A-Za-z0-9]{6}$/);
      expect(created.shortUrl, "shortUrl = dirección de la app + / + shortCode").toBe(`${origin}/${created.shortCode}`);
      await expect(page.getByTestId("short-url"), "se ve la dirección corta").toHaveText(created.shortUrl);
    });

    await test.step("6. abrirla en un navegador sin cookie: 307 directo a la dirección larga (CA-39, TC-096)", async () => {
      const visitorContext = await browser.newContext();
      contexts.push(visitorContext);
      expect((await visitorContext.cookies()).length, "el navegador nuevo no tiene cookies (L-044)").toBe(0);
      const visitor = await visitorContext.newPage();
      const trace = await traceNavigation(visitor);
      const requests: Request[] = [];
      visitor.on("request", (r) => requests.push(r));
      await visitor.goto(created.shortUrl);
      expect(
        trace.hops.map((h) => ({ from: h.from, to: h.to, status: h.status })),
        "una sola redirección 307 a la longUrl: no pasa por la entrada",
      ).toEqual([{ from: created.shortUrl, to: longUrl, status: 307 }]);
      await expect.poll(() => visitor.url(), { message: "llega a la dirección larga" }).toBe(longUrl);
      await expectNoSessionInvolved(requests, created.shortUrl);
      const without = await readRedirect(visitorContext.request, created.shortUrl);
      expect(
        await readRedirect(owner.request, created.shortUrl),
        "con la sesión de verdad responde lo mismo (C-018)",
      ).toEqual(without);
      expect(without, "respuesta exacta de la redirección").toEqual({
        status: 307,
        location: longUrl,
        cacheControl: "no-store",
        setsSession: false,
      });
      expect(trace.challenges, "ninguna respuesta pide usuario y clave").toEqual([]);
    });
    expect(challenges, "en todo el recorrido no se pide usuario y clave (CA-29)").toEqual([]);
  } finally {
    for (const context of contexts) await context.close();
  }
}
