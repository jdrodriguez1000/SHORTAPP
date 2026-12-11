// El panel con sesión (VS-002, lote 8, paso P-8): TC-077, TC-078, TC-081 (panel), TC-091, TC-093, TC-096, TC-097,
// TC-098, TC-100 (/admin y /login) y los estados 2, 5, 7 y 8 de F-004.
// Lote 9, paso P-9: el bloqueo (TC-091, TC-100 en el 429 y el estado 6). Rojo esperado: el 5.º equivocado responde
// 400 INVALID_CODE y la pantalla no tiene aviso de bloqueo.
// Contrato: plan VS-002 §3 P-8, §5.4, §5.6 a §5.10, §6.2; F-004 §5.1, §5.2, §5.6 y §6.
// Rojo esperado antes del código: /admin responde 401 y pide usuario y clave, una cookie de sesión no sirve y
// "Entrar" no hace nada. TC-097 pasa antes del código (justificada en el plan): la redirección nunca toca sesiones.
// Nunca corre contra BASE_URL ni llama a Resend. L-042: ni el token ni el correo autorizado se muestran.
import { randomUUID } from "node:crypto";
import { expect, test, type APIResponse, type Page } from "@playwright/test";
import { links } from "@/db/schema";
import { authorizedEmail, listOutbox, readAccessCodes, resetAccessTables } from "./access-support";
import { emailInput, LOGIN_HEADING, openLogin } from "./login-checks";
import { createLinkViaApi, expectNoSessionInvolved, expectSameWithAndWithoutSession, traceNavigation } from "./open-link-checks";
import { flushRequests, SECURITY_HEADERS, submit, trackCodeRequests } from "./request-code-checks";
import { expectStepTwo, LONG_EMAIL_254, reachStepTwo } from "./request-code-step2-checks";
import {
  CODE_FORMAT_TEXT,
  INVALID_CODE_MOCK,
  INVALID_CODE_TEXT,
  SIGNED_IN_MOCK,
  SIGNING_IN,
  type How,
  type VerifyMock,
  changeEmail,
  codeInput,
  expectCodeScreen,
  expectLockedStyle,
  expectSigningIn,
  fieldErrorState,
  generalErrorState,
  LOCKED_MOCK,
  lockedState,
  mockVerify,
  sendCode,
  signInButton,
  trackVerify,
} from "./session-access-checks";
import {
  countLinksWith,
  createTestSession,
  DAY_MS,
  e2eDb,
  putSessionCookie,
  readNewCode,
  readSessions,
  SESSION_COOKIE,
  signInThroughApp,
} from "./session-support";
import { createViaForm, expectSuccessState, withRun } from "./shorten-checks";
import { expectEmptyState, expectPanel } from "./shorten-form-checks";

test.skip(!!process.env.BASE_URL, "Necesita la base y la carpeta de correos de pruebas (plan §5.8).");
test.beforeEach(async () => {
  await resetAccessTables();
});
// La base de las E2E del portátil es la de desarrollo: no se deja bloqueada 15 minutos.
test.afterAll(async () => {
  await resetAccessTables();
});

/** Anota toda respuesta que pida usuario y clave (CA-29). */
function trackChallenges(page: Page): string[] {
  const seen: string[] = [];
  page.on("response", (response) => {
    if (response.status() === 401 || "www-authenticate" in response.headers()) {
      seen.push(`${response.status()} ${new URL(response.url()).pathname}`);
    }
  });
  return seen;
}

async function expectLoginScreen(page: Page): Promise<void> {
  await expect(page.getByRole("heading", { level: 1 }), "h1 de la entrada (CA-29)").toHaveText([LOGIN_HEADING]);
  expect(new URL(page.url()).pathname, "la dirección es /login (plan §5.4)").toBe("/login");
  await expect(emailInput(page), "campo Correo").toBeVisible();
  expect(
    await page.evaluate(() => document.querySelectorAll('[data-testid="shorten-form"], [data-testid="long-url-input"]').length),
    "no existe el formulario para acortar (CA-29)",
  ).toBe(0);
}

/**
 * El 307 de /admin sin sesión (plan §5.4). Next entrega las redirecciones del proxy con Location relativo y con el
 * destino como cuerpo: el Location se resuelve contra la dirección pedida y el cuerpo es vacío o solo ese destino.
 */
async function expectToLogin(response: APIResponse): Promise<void> {
  expect(response.status(), "sin sesión válida: 307 (plan §5.4)").toBe(307);
  const headers = response.headers();
  expect(
    {
      location: new URL(headers.location ?? "", response.url()).href,
      cacheControl: headers["cache-control"],
      wwwAuthenticate: "www-authenticate" in headers,
      setCookie: "set-cookie" in headers,
    },
    "Location a /login, no-store, sin pedir usuario y clave y sin cookie (plan §5.4)",
  ).toEqual({
    location: new URL("/login", response.url()).href,
    cacheControl: "no-store",
    wwwAuthenticate: false,
    setCookie: false,
  });
  expect(["", "/login"], "el cuerpo no lleva nada del panel").toContain(await response.text());
}

// ---------------------------------------------------------------------------------------------------------------
// Recorrido y panel sin sesión
// ---------------------------------------------------------------------------------------------------------------

test("TC-077 — abrir el panel sin sesión, pedir el código, escribirlo, ver Acortar un enlace y acortar (estado 8)", async ({
  page,
}) => {
  const challenges = trackChallenges(page);
  await page.goto("/admin");
  await expectLoginScreen(page);
  await page.waitForLoadState("networkidle");

  const before = await listOutbox();
  await emailInput(page).fill(authorizedEmail());
  await submit(page, "click");
  await expectStepTwo(page, authorizedEmail());
  const code = await readNewCode(before);
  await codeInput(page).fill(code);
  await signInButton(page).click();

  await expect(page.getByRole("heading", { level: 1 }), "se ve el panel (CA-31)").toHaveText(["Acortar un enlace"]);
  // La página nueva tiene que estar cargada del todo antes de escribir y pulsar Acortar.
  await page.waitForURL((url) => url.pathname === "/admin", { waitUntil: "networkidle" });
  await expectEmptyState(page);
  expect((await readSessions()).length, "1 sesión abierta").toBe(1);
  expect(
    (await readAccessCodes()).map((row) => row.used_at !== null),
    "el código queda usado (CA-31)",
  ).toEqual([true]);

  const longUrl = withRun("https://ejemplo.com/vs002");
  const { body } = await createViaForm(page, { longUrl, description: "Recorrido VS-002" });
  await expectSuccessState(page, body);
  await expect(page.getByTestId("short-url"), "se ve su dirección corta").toHaveText(body.shortUrl);
  expect(await countLinksWith(longUrl), "1 enlace guardado").toBe(1);
  expect(challenges, "ninguna respuesta pide usuario y clave en todo el recorrido (CA-29)").toEqual([]);
});

test("TC-078 — GET /admin y /admin/algo sin cookie: 307 a /login, sin pedir usuario y clave", async ({ request }) => {
  for (const path of ["/admin", "/admin/algo"]) {
    await expectToLogin(await request.get(path, { maxRedirects: 0 }));
  }
});

test("TC-078 — en el navegador sin sesión, abrir el panel muestra la pantalla de entrada", async ({ page }) => {
  const challenges = trackChallenges(page);
  await page.goto("/admin");
  await expectLoginScreen(page);
  expect(challenges, "ninguna respuesta pide usuario y clave (CA-29)").toEqual([]);
});

test("TC-078 — con un valor de sesión inventado: el mismo 307 a /login", async ({ request }) => {
  await createTestSession(); // hay una sesión de verdad en la base: no basta con que exista alguna
  const response = await request.get("/admin", {
    maxRedirects: 0,
    headers: { Cookie: `${SESSION_COOKIE}=${"A".repeat(43)}` },
  });
  await expectToLogin(response);
});

test("TC-081 — GET /admin con Authorization Basic de prueba y sin cookie: lo mismo que sin nada (CA-38)", async ({
  request,
}) => {
  const authorization = `Basic ${Buffer.from("test-user:test-key-not-secret").toString("base64")}`;
  await expectToLogin(await request.get("/admin", { maxRedirects: 0, headers: { Authorization: authorization } }));
});

test("TC-093 — sesión de hace 8 días: el panel muestra la entrada y crear da 401 sin guardar nada", async ({
  page,
}) => {
  const token = await createTestSession(new Date(Date.now() - 8 * DAY_MS));
  await putSessionCookie(page.context(), token);
  const sessionsBefore = await readSessions();
  await expectToLogin(await page.context().request.get("/admin", { maxRedirects: 0 }));
  await page.goto("/admin");
  await expectLoginScreen(page);

  const longUrl = withRun("https://ejemplo.com/vencida");
  const response = await page.context().request.post("/api/links", { data: { longUrl, description: "Vencida" } });
  expect(
    { status: response.status(), body: await response.text(), challenge: "www-authenticate" in response.headers() },
    "crear con la sesión vencida: 401 UNAUTHORIZED (plan §5.4)",
  ).toEqual({ status: 401, body: '{"error":"UNAUTHORIZED"}', challenge: false });
  expect(await countLinksWith(longUrl), "0 enlaces").toBe(0);
  expect(await readSessions(), "la sesión vencida no cambió").toEqual(sessionsBefore);
});

test("TC-093 (control) — sesión abierta hace 7 días menos 5 minutos: el panel abre y usarlo no la alarga", async ({
  page,
}) => {
  await putSessionCookie(page.context(), await createTestSession(new Date(Date.now() - 7 * DAY_MS + 5 * 60_000)));
  const sessionsBefore = await readSessions();
  const response = await page.goto("/admin");
  await expectPanel(page, response!);
  const reloaded = await page.reload();
  await expectPanel(page, reloaded!); // recargar lo sigue mostrando
  expect(await readSessions(), "usar el panel no cambia el vencimiento (CA-35)").toEqual(sessionsBefore);
});

// ---------------------------------------------------------------------------------------------------------------
// La redirección sigue pública
// ---------------------------------------------------------------------------------------------------------------

test("TC-096 — un enlace recién creado se abre en un navegador nuevo sin sesión, sin pasar por la entrada", async ({
  browser,
  request,
}) => {
  const longUrl = withRun("https://ejemplo.com/publico");
  const created = await createLinkViaApi(request, longUrl, "Publico TC-096");
  const context = await browser.newContext();
  try {
    expect((await context.cookies()).length, "el navegador nuevo no tiene cookies (L-044)").toBe(0);
    const page = await context.newPage();
    const trace = await traceNavigation(page);
    const requests: Parameters<typeof expectNoSessionInvolved>[0] = [];
    page.on("request", (r) => requests.push(r));
    await page.goto(created.shortUrl);
    expect(
      trace.hops.map((hop) => ({ to: hop.to, status: hop.status })),
      "una sola redirección 307 directa a la dirección larga: no pasa por /login (CA-39)",
    ).toEqual([{ to: longUrl, status: 307 }]);
    await expect.poll(() => page.url(), { message: "llega a la dirección larga" }).toBe(longUrl);
    await expectNoSessionInvolved(requests, created.shortUrl);
    expect((await context.cookies()).length, "abrir el enlace no deja cookies").toBe(0);
  } finally {
    await context.close();
  }
});

test("TC-097 — la redirección responde igual con y sin sesión y no abre ni alarga ninguna (comportamiento vigente)", async ({
  page,
  request,
  baseURL,
}) => {
  // El enlace se guarda directo en la base: esta prueba no depende de cómo se entra al panel.
  const shortCode = randomUUID().replace(/-/g, "").slice(0, 6);
  const longUrl = withRun("https://ejemplo.com/publico-directo");
  const now = new Date();
  await e2eDb()
    .insert(links)
    .values({ shortCode, longUrl, normalizedUrl: longUrl, description: "TC-097", isActive: true, createdAt: now, updatedAt: now });
  const token = await createTestSession(new Date(Date.now() - 6 * DAY_MS));
  const sessionsBefore = await readSessions();
  const url = new URL(`/${shortCode}`, baseURL).href;

  const response = await request.get(url, { maxRedirects: 0 });
  expect(
    { status: response.status(), location: response.headers().location, cacheControl: response.headers()["cache-control"] },
    "307 a la dirección larga, sin guardarla (C-018)",
  ).toEqual({ status: 307, location: longUrl, cacheControl: "no-store" });
  await expectSameWithAndWithoutSession(request, url);

  await putSessionCookie(page.context(), token);
  await traceNavigation(page);
  await page.goto(url);
  await expect.poll(() => page.url()).toBe(longUrl);

  const after = await readSessions();
  // expectSameWithAndWithoutSession abre una sesión de prueba propia: la que había no cambia y no aparece ninguna más.
  expect(after[0], "la sesión que había no cambió").toEqual(sessionsBefore[0]);
  expect(after.length, "solo la sesión que abrió la propia prueba para comparar").toBe(sessionsBefore.length + 1);
});

// ---------------------------------------------------------------------------------------------------------------
// Envío desde otro sitio y encabezados
// ---------------------------------------------------------------------------------------------------------------

const FOREIGN = "https://sitio-ajeno.example/";

// Solo con formulario: Chrome no deja salir un fetch de un sitio simulado hacia localhost, y la prueba no podría pasar.
test("TC-098 — con sesión, un formulario de otro sitio manda crear un enlace: 401 UNAUTHORIZED y 0 enlaces", async ({
  browser,
  baseURL,
}) => {
  const origin = new URL(baseURL!).origin;
  const context = await browser.newContext();
  try {
    await signInThroughApp(context); // la cookie con los atributos que pone la app (SameSite=Lax)
    const page = await context.newPage();
    const panel = await page.goto("/admin");
    await expectPanel(page, panel!); // precondición: la sesión de verdad sirve en este navegador

    const target = withRun("https://ejemplo.com/otro-sitio");
    const json = JSON.stringify({ longUrl: target, description: "Creado por otro sitio" });
    const prefix = json.slice(0, -1) + ',"x":"';
    const script = `<form id="f" method="POST" action="${origin}/api/links" enctype="text/plain"><input name='${prefix}' value='"}'></form><script>document.getElementById("f").submit()</script>`;
    await page.route(FOREIGN, (route) => route.fulfill({ contentType: "text/html", body: script }));
    const posted = page.waitForResponse((r) => r.url() === `${origin}/api/links` && r.request().method() === "POST");
    await page.goto(FOREIGN);
    const response = await posted;

    const sent = await response.request().allHeaders();
    expect((sent.cookie ?? "").includes(`${SESSION_COOKIE}=`), "la cookie de sesión no viaja desde otro sitio").toBe(false);
    expect(response.status(), "desde otro sitio: 401 (CA-40)").toBe(401);
    expect("www-authenticate" in response.headers(), "sin pedir usuario y clave").toBe(false);
    await expect(page.locator("body"), "cuerpo exacto (plan §5.4)").toHaveText('{"error":"UNAUTHORIZED"}');
    expect(await countLinksWith(target), "0 enlaces nuevos").toBe(0);
  } finally {
    await context.close();
  }
});

test("TC-100 — /login, y /admin sin y con sesión, llevan los 4 encabezados de seguridad", async ({ request }) => {
  const cookie = `${SESSION_COOKIE}=${await createTestSession()}`;
  const cases = [
    { what: "GET /login (pantalla de entrada y del código)", status: 200, response: await request.get("/login", { maxRedirects: 0 }) },
    { what: "GET /admin sin sesión", status: 307, response: await request.get("/admin", { maxRedirects: 0 }) },
    {
      what: "GET /admin con sesión",
      status: 200,
      response: await request.get("/admin", { maxRedirects: 0, headers: { Cookie: cookie } }),
    },
  ];
  for (const { what, status, response } of cases) {
    expect(response.status(), `${what}: código HTTP`).toBe(status);
    const headers = response.headers();
    expect(
      Object.fromEntries(Object.keys(SECURITY_HEADERS).map((name) => [name, headers[name]])),
      `${what}: los 4 encabezados de D-026`,
    ).toEqual(SECURITY_HEADERS);
  }
});

// ---------------------------------------------------------------------------------------------------------------
// TC-091: código no válido y forma inválida, con el servidor real
// ---------------------------------------------------------------------------------------------------------------

async function expectRedFieldBorder(page: Page): Promise<void> {
  const read = await codeInput(page).evaluate((el) => {
    const cs = getComputedStyle(el);
    return `${cs.borderTopWidth} ${cs.borderTopStyle} ${cs.borderTopColor}`;
  });
  expect(read, "borde rojo de 2 px (F-004 §5.2, estados 3 y 4)").toBe("2px solid rgb(185, 28, 28)");
}

for (const how of ["click", "enter"] as const) {
  test(`TC-091 — código no válido y forma inválida con ${how}: textos exactos; luego el código bueno entra`, async ({
    page,
  }) => {
    await page.emulateMedia({ colorScheme: "light" });
    await openLogin(page);
    const before = await listOutbox();
    await emailInput(page).fill(authorizedEmail());
    await submit(page, "click");
    await expectStepTwo(page, authorizedEmail());
    const code = await readNewCode(before);
    const wrong = String((Number(code) + 1) % 1_000_000).padStart(6, "0");

    await codeInput(page).fill(wrong);
    await sendCode(page, how);
    await expectCodeScreen(page, fieldErrorState(wrong, INVALID_CODE_TEXT), "estado 3: código no válido (CA-32)");
    await expectRedFieldBorder(page);

    await codeInput(page).press("End");
    await codeInput(page).press("Backspace");
    await expectCodeScreen(
      page,
      fieldErrorState(wrong.slice(0, 5), INVALID_CODE_TEXT),
      "el mensaje sigue mientras se corrige: no hay validación al escribir (plan §5.10, 7)",
    );

    await sendCode(page, how);
    await expectCodeScreen(
      page,
      fieldErrorState(wrong.slice(0, 5), CODE_FORMAT_TEXT),
      "estado 4: forma inválida, que reemplaza al anterior (CA-33)",
    );
    await expectRedFieldBorder(page);
    expect((await readSessions()).length, "ningún rechazo abre sesión").toBe(0);
    expect((await readAccessCodes()).map((row) => row.used_at), "el código sigue pendiente").toEqual([null]);

    await codeInput(page).fill(code);
    await sendCode(page, how);
    await expect(page.getByRole("heading", { level: 1 }), "el código bueno entra").toHaveText(["Acortar un enlace"]);
  });
}

// ---------------------------------------------------------------------------------------------------------------
// P-9: bloqueo tras 5 equivocados (TC-091, TC-100 y estado 6)
// ---------------------------------------------------------------------------------------------------------------

const otherCode = (code: string) => String((Number(code) + 1) % 1_000_000).padStart(6, "0");

/** Envía lo escrito y devuelve el código HTTP y el cuerpo de la respuesta real. */
async function sendAndRead(page: Page, typed: string, how: How): Promise<{ status: number; body: unknown }> {
  await codeInput(page).fill(typed);
  const answered = page.waitForResponse((r) => new URL(r.url()).pathname === "/api/login/verify");
  await sendCode(page, how);
  const response = await answered;
  return { status: response.status(), body: (await response.json()) as unknown };
}

for (const how of ["click", "enter"] as const) {
  test(`TC-091 — 5 equivocados con ${how}: aviso de bloqueo exacto, foco en Entrar, campo sin aria-invalid; el bueno no entra`, async ({
    page,
  }) => {
    await openLogin(page);
    const before = await listOutbox();
    await emailInput(page).fill(authorizedEmail());
    await submit(page, "click");
    await expectStepTwo(page, authorizedEmail());
    const code = await readNewCode(before);
    const wrong = otherCode(code);

    for (const n of [1, 2, 3, 4]) {
      expect(await sendAndRead(page, wrong, how), `equivocado n.º ${n}`).toEqual({
        status: 400,
        body: { error: "INVALID_CODE" },
      });
      await expectCodeScreen(page, fieldErrorState(wrong, INVALID_CODE_TEXT), `equivocado n.º ${n}: estado 3`);
    }

    expect(await sendAndRead(page, wrong, how), "el 5.º equivocado: 429 (plan §5.4)").toEqual({
      status: 429,
      body: { error: "LOGIN_LOCKED" },
    });
    await expectCodeScreen(page, lockedState(wrong), "estado 6: reemplaza al error del campo (CA-36)");

    expect(await sendAndRead(page, code, how), "bloqueado, el código bueno tampoco entra").toEqual({
      status: 429,
      body: { error: "LOGIN_LOCKED" },
    });
    await expectCodeScreen(page, lockedState(code), "estado 6 con el código bueno: se conserva y no se marca en rojo");
    expect(new URL(page.url()).pathname, "sigue en /login").toBe("/login");
    expect((await readSessions()).length, "no abre sesión").toBe(0);
    expect((await readAccessCodes()).map((row) => row.used_at), "el código sigue sin usar").toEqual([null]);
  });
}

test("TC-100 — bloqueo: 429 LOGIN_LOCKED con los 4 encabezados, sin cookie, sin sesión y sin usar el código", async ({
  request,
}) => {
  const before = await listOutbox();
  const asked = await request.post("/api/login/code", { data: { email: authorizedEmail() } });
  expect(asked.status(), "preparación: el pedido del código se acepta").toBe(200);
  await asked.body();
  const code = await readNewCode(before);
  for (const n of [1, 2, 3, 4]) {
    const response = await request.post("/api/login/verify", { data: { code: otherCode(code) } });
    expect(response.status(), `equivocado n.º ${n}`).toBe(400);
    await response.body();
  }
  for (const [what, typed] of [
    ["el 5.º equivocado", otherCode(code)],
    ["el código bueno durante el bloqueo", code],
  ]) {
    const response = await request.post("/api/login/verify", { data: { code: typed } });
    const headers = response.headers();
    expect(response.status(), `${what}: 429 (plan §5.4)`).toBe(429);
    expect(
      Object.fromEntries(Object.keys(SECURITY_HEADERS).map((name) => [name, headers[name]])),
      `${what}: los 4 encabezados de D-026`,
    ).toEqual(SECURITY_HEADERS);
    expect(
      { cache: headers["cache-control"], cookie: "set-cookie" in headers, body: await response.text() },
      `${what}: no-store, sin cookie y cuerpo exacto`,
    ).toEqual({ cache: "no-store", cookie: false, body: '{"error":"LOGIN_LOCKED"}' });
  }
  expect((await readSessions()).length, "0 sesiones").toBe(0);
  expect((await readAccessCodes()).map((row) => row.used_at), "el código sigue sin usar").toEqual([null]);
});

for (const [width, scheme] of [
  [1366, "light"],
  [320, "dark"],
] as const) {
  test(`TC-091 — estado 6 a ${width} px (${scheme}): aviso de advertencia bajo el formulario y el campo sin borde rojo`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.emulateMedia({ colorScheme: scheme });
    await reachStepTwo(page, "dueno@gmail.com");
    await mockVerify(page, LOCKED_MOCK);
    await codeInput(page).fill("012345");
    await sendCode(page, "enter");
    await expectCodeScreen(page, lockedState("012345"), "estado 6");
    await expectLockedStyle(page, width, scheme);
  });
}

test("TC-091 — el aviso de bloqueo sigue al escribir y borrar, desaparece al volver a enviar y nunca va con otro mensaje", async ({
  page,
}) => {
  await reachStepTwo(page, "dueno@gmail.com");
  await mockVerify(page, LOCKED_MOCK);
  const seen = trackVerify(page);
  await codeInput(page).fill("012345");
  await sendCode(page, "click");
  await expectCodeScreen(page, lockedState("012345"), "preparación: bloqueo a la vista");

  const typing = (value: string) => ({ ...lockedState(value), focus: "access-code-input" });
  await codeInput(page).press("End");
  await codeInput(page).pressSequentially("6");
  await expectCodeScreen(page, typing("0123456"), "escribir no quita el aviso (plan §5.10, 7)");
  await codeInput(page).press("ControlOrMeta+a");
  await codeInput(page).press("Backspace");
  await expectCodeScreen(page, typing(""), "borrar no quita el aviso");
  await flushRequests(page);
  expect(seen.length, "escribir y borrar no envían").toBe(1);

  await codeInput(page).fill("012345");
  const { release } = await mockVerify(page, INVALID_CODE_MOCK, true);
  await sendCode(page, "click");
  await expectSigningIn(page, "012345"); // sin aviso mientras envía
  release();
  await expectCodeScreen(page, fieldErrorState("012345", INVALID_CODE_TEXT), "el error del campo reemplaza al bloqueo");
  await mockVerify(page, LOCKED_MOCK);
  await sendCode(page, "click");
  await expectCodeScreen(page, lockedState("012345"), "el bloqueo reemplaza al error del campo");
  await mockVerify(page, "abort");
  await sendCode(page, "click");
  await expectCodeScreen(page, generalErrorState("012345"), "el error general reemplaza al bloqueo");
  await mockVerify(page, LOCKED_MOCK);
  await sendCode(page, "click");
  await expectCodeScreen(page, lockedState("012345"), "el bloqueo reemplaza al error general");
});

// ---------------------------------------------------------------------------------------------------------------
// Estado 2: entrando
// ---------------------------------------------------------------------------------------------------------------

for (const how of ["click", "enter", "keyboard"] as const satisfies readonly How[]) {
  test(`F-004 estado 2 con ${how} — Entrando…: una sola petición con lo escrito y Cambiar correo sin responder`, async ({
    page,
  }) => {
    await reachStepTwo(page, "dueno@gmail.com");
    const typed = " 012345\t";
    await codeInput(page).fill(typed);

    // Primero un error, para comprobar que el siguiente envío lo quita.
    await mockVerify(page, INVALID_CODE_MOCK);
    await signInButton(page).click();
    await expectCodeScreen(page, fieldErrorState(typed, INVALID_CODE_TEXT), "preparación: hay un error anterior");

    const { release } = await mockVerify(page, INVALID_CODE_MOCK, true);
    const seen = trackVerify(page);
    const codeRequests = trackCodeRequests(page);
    await sendCode(page, how);
    await expectSigningIn(page, typed);
    if (how !== "enter") await expect(signInButton(page), "el foco se queda en el botón").toBeFocused();

    await signInButton(page).click({ force: true });
    await codeInput(page).press("Enter");
    await signInButton(page).press("Enter");
    await changeEmail(page).click({ force: true });
    await changeEmail(page).press("Enter");
    await flushRequests(page);

    expect(seen.length, "sale una sola petición (plan §5.10, 6)").toBe(1);
    expect(codeRequests.length, "no sale ningún pedido de código").toBe(0);
    expect(
      {
        method: seen[0].method(),
        type: (await seen[0].allHeaders())["content-type"],
        body: seen[0].postDataJSON() as unknown,
      },
      "POST JSON con lo escrito, tal cual (plan §5.10, 6)",
    ).toEqual({ method: "POST", type: "application/json", body: { code: typed } });
    await expectSigningIn(page, typed);

    release();
    await expectCodeScreen(
      page,
      fieldErrorState(typed, INVALID_CODE_TEXT),
      "con la respuesta, Entrar y Cambiar correo vuelven a responder",
    );
  });
}

test("F-004 estado 8 — con 200 se abre /admin como página nueva y el botón sigue en Entrando… hasta que cambia", async ({
  page,
}) => {
  await reachStepTwo(page, "dueno@gmail.com");
  await mockVerify(page, SIGNED_IN_MOCK);
  const navigations: string[] = [];
  await page.route("**/admin", async (route) => {
    navigations.push(new URL(route.request().url()).pathname);
    // El panel tarda en llegar: da tiempo a que una pantalla equivocada vuelva a "Entrar".
    await new Promise((resolve) => setTimeout(resolve, 1000));
    await route.fulfill({ contentType: "text/html", body: "<!doctype html><title>Panel simulado</title><h1>Panel</h1>" });
  });
  // Con una navegación pendiente no se puede leer la página: ella misma anota el botón en el momento de irse.
  const historyLength = await page.evaluate(() => {
    window.addEventListener("pagehide", () => {
      const button = document.querySelector('[data-testid="sign-in-button"]');
      sessionStorage.setItem(
        "al-salir",
        JSON.stringify([button?.textContent?.trim(), button?.getAttribute("aria-busy"), button?.getAttribute("aria-disabled")]),
      );
    });
    return history.length;
  });
  await codeInput(page).fill("012345");
  await signInButton(page).click();

  await expect(page, "con 200 se ve la página del panel (plan §5.10, 6)").toHaveTitle("Panel simulado");
  expect(navigations, "/admin se abre una vez").toEqual(["/admin"]);
  expect(
    await page.evaluate(() => ({ leaving: sessionStorage.getItem("al-salir"), length: history.length })),
    "al irse, el botón seguía en Entrando…; y /admin es una entrada nueva del historial (location.assign)",
  ).toEqual({ leaving: JSON.stringify([SIGNING_IN, "true", "true"]), length: historyLength + 1 });
});

// ---------------------------------------------------------------------------------------------------------------
// Estado 7: error general; y lo que borra cada envío o "Cambiar correo"
// ---------------------------------------------------------------------------------------------------------------

const GENERAL_CASES: { name: string; mock: VerifyMock }[] = [
  { name: "500 INTERNAL_ERROR", mock: { status: 500, body: { error: "INTERNAL_ERROR" } } },
  { name: "400 INVALID_BODY", mock: { status: 400, body: { error: "INVALID_BODY" } } },
  { name: "503 sin cuerpo conocido", mock: { status: 503, body: {} } },
  { name: "sin conexión", mock: "abort" },
];

for (const { name, mock } of GENERAL_CASES) {
  for (const how of ["click", "enter"] as const) {
    test(`F-004 estado 7 — ${name} con ${how}: aviso general exacto, foco en Entrar y el campo sin marcar`, async ({
      page,
    }) => {
      await reachStepTwo(page, "dueno@gmail.com");
      await mockVerify(page, mock);
      await codeInput(page).fill("012345");
      await sendCode(page, how);
      await expectCodeScreen(page, generalErrorState("012345"), "estado 7 (plan §5.10, 6)");
      expect(new URL(page.url()).pathname, "sigue en /login").toBe("/login");
    });
  }
}

test("F-004 §5.2 — un mensaje a la vez: cada respuesta reemplaza lo anterior", async ({ page }) => {
  await reachStepTwo(page, "dueno@gmail.com");
  await codeInput(page).fill("012345");

  await mockVerify(page, "abort");
  await sendCode(page, "click");
  await expectCodeScreen(page, generalErrorState("012345"), "aviso general");
  await mockVerify(page, INVALID_CODE_MOCK);
  await sendCode(page, "click");
  await expectCodeScreen(page, fieldErrorState("012345", INVALID_CODE_TEXT), "el error del campo quita el aviso");
  await mockVerify(page, "abort");
  await sendCode(page, "click");
  await expectCodeScreen(page, generalErrorState("012345"), "el aviso quita el error del campo");
});

for (const [name, mock, state] of [
  ["código no válido", INVALID_CODE_MOCK, fieldErrorState("012345", INVALID_CODE_TEXT)],
  ["error general", "abort", generalErrorState("012345")],
  ["bloqueo", LOCKED_MOCK, lockedState("012345")],
] as const) {
  test(`F-004 §5.1 — Cambiar correo tras ${name}: paso 1 sin mensajes y, al volver, el campo del código vacío`, async ({
    page,
  }) => {
    await reachStepTwo(page, "dueno@gmail.com");
    await codeInput(page).fill("012345");
    await mockVerify(page, mock);
    await sendCode(page, "click");
    await expectCodeScreen(page, state, "preparación: hay un mensaje");

    await changeEmail(page).click();
    await expect(emailInput(page), "vuelve el paso 1 con el correo").toHaveValue("dueno@gmail.com");
    const leftovers = () =>
      page.evaluate(
        () =>
          document.querySelectorAll(
            '[data-testid="access-code-error"], [data-testid="verify-error-alert"], [data-testid="login-locked-alert"]',
          ).length,
      );
    expect(await leftovers(), "sin mensajes del paso 2").toBe(0);

    await submit(page, "enter");
    await expectStepTwo(page, "dueno@gmail.com"); // exige el campo del código vacío y con el foco
    expect(await leftovers(), "el mensaje anterior no reaparece").toBe(0);
  });
}

// ---------------------------------------------------------------------------------------------------------------
// Estado 5: texto largo
// ---------------------------------------------------------------------------------------------------------------

for (const width of [320, 640, 1024, 1366]) {
  test(`F-004 estado 5 a ${width} px — 200 dígitos y un correo de 254: mensaje de forma y sin desplazamiento horizontal`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 768 });
    await reachStepTwo(page, LONG_EMAIL_254);
    const digits = "0123456789".repeat(20);
    await codeInput(page).fill(digits);
    await sendCode(page, "enter");
    await expectCodeScreen(page, fieldErrorState(digits, CODE_FORMAT_TEXT), "200 dígitos: forma inválida, sin recorte");
    const m = await page.evaluate(() => {
      const q = (id: string) => document.querySelector(`[data-testid="${id}"]`) as HTMLElement;
      const form = q("verify-code-form");
      const cs = getComputedStyle(form);
      const root = document.documentElement;
      const range = document.createRange();
      range.selectNodeContents(q("sent-to-email-value"));
      return {
        scrollWidth: root.scrollWidth,
        clientWidth: root.clientWidth,
        inputWidth: q("access-code-input").getBoundingClientRect().width,
        contentWidth: form.clientWidth - Number.parseFloat(cs.paddingLeft) - Number.parseFloat(cs.paddingRight),
        emailLines: range.getClientRects().length,
      };
    });
    const info = JSON.stringify(m);
    expect(m.scrollWidth, `sin desplazamiento horizontal: ${info}`).toBeLessThanOrEqual(width);
    expect(Math.abs(m.inputWidth - m.contentWidth), `el campo no se ensancha: ${info}`).toBeLessThanOrEqual(0.5);
    expect(m.emailLines, `el correo se parte en líneas: ${info}`).toBeGreaterThan(1);
    expect((await readSessions()).length, "no abre sesión").toBe(0);
  });
}
