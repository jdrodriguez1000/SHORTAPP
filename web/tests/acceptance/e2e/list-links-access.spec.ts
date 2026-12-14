// El listado en el servidor real (VS-003, lote 1, paso P-1): TC-128 ("pedir el panel" y el listado sin sesión) y
// TC-130 (los 4 encabezados de D-026 en toda respuesta del listado), más la prueba de que GET /api/links está
// conectado de verdad (TC-110 con el servidor real). Con `request`, sin navegador.
// Contrato: plan VS-003 §3 P-1, §5.2 (GET /api/links: 200 y 401 con cuerpos exactos, no-store, sin Set-Cookie, sin
// WWW-Authenticate y sin CORS; GET /admin sin sesión: el 307 a /login de VS-002) y §5.6 (servidor y base reales; si
// hace falta un enlace, se AGREGA uno inventado: nunca se borra ni se cambia nada de `links`).
// Rojo esperado antes del código: GET /api/links responde 405 (la ruta solo exporta POST). Las pruebas de "pedir el
// panel" pasan hoy: protegen lo de VS-002 (plan §3 P-1).
// Nunca corre contra BASE_URL. L-042: los tokens no se muestran en ningún mensaje.
import { randomBytes } from "node:crypto";
import { expect, test, type APIResponse } from "@playwright/test";
import { links } from "@/db/schema";
import { SECURITY_HEADERS } from "./request-code-checks";
import { createTestSession, DAY_MS, e2eDb, SESSION_COOKIE } from "./session-support";
import { withRun } from "./shorten-checks";

test.skip(!!process.env.BASE_URL, "Necesita la base de las E2E (plan VS-003 §5.6).");

const ALPHABET = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";

type Saved = { shortCode: string; longUrl: string; description: string; createdAt: Date };

/** AGREGA un enlace inventado con la hora actual (plan §5.6). No borra ni cambia nada. */
async function addLink(label: string): Promise<Saved> {
  const shortCode = Array.from(randomBytes(6), (byte) => ALPHABET[byte % ALPHABET.length]).join("");
  const longUrl = withRun(`https://ejemplo.com/${label}`);
  const description = `Descripcion ${label} ${shortCode}`;
  const createdAt = new Date();
  await e2eDb()
    .insert(links)
    .values({ shortCode, longUrl, normalizedUrl: longUrl, description, isActive: true, createdAt, updatedAt: createdAt });
  return { shortCode, longUrl, description, createdAt };
}

const cookieOf = (token: string) => ({ Cookie: `${SESSION_COOKIE}=${token}` });
const FORGED = "A".repeat(43);

function pickSecurity(headers: Record<string, string>) {
  return Object.fromEntries(Object.keys(SECURITY_HEADERS).map((name) => [name, headers[name]]));
}

function expectNoSecrets(text: string, saved: Saved): void {
  for (const secret of [saved.description, saved.longUrl, saved.shortCode]) {
    expect(text.includes(secret), "la respuesta no trae datos del enlace guardado (CA-56)").toBe(false);
  }
}

/** El 307 de /admin sin sesión (plan VS-002 §5.4, que VS-003 conserva): a /login, sin usuario y clave ni cookies. */
async function expectToLogin(response: APIResponse, saved: Saved): Promise<void> {
  expect(response.status(), "sin sesión válida: 307 (plan §5.2)").toBe(307);
  const headers = response.headers();
  expect(
    {
      location: new URL(headers.location ?? "", response.url()).href,
      cacheControl: headers["cache-control"],
      wwwAuthenticate: "www-authenticate" in headers,
      setCookie: "set-cookie" in headers,
    },
    "Location a /login, no-store, sin pedir usuario y clave y sin cookie",
  ).toEqual({
    location: new URL("/login", response.url()).href,
    cacheControl: "no-store",
    wwwAuthenticate: false,
    setCookie: false,
  });
  const text = await response.text();
  expect(["", "/login"], "el cuerpo no lleva nada del panel").toContain(text);
  expectNoSecrets(text, saved);
}

/** El 401 del listado (plan §5.2): cuerpo exacto, no-store, sin Set-Cookie, sin WWW-Authenticate y sin CORS. */
async function expectListingDenied(response: APIResponse, saved: Saved): Promise<void> {
  const headers = response.headers();
  const text = await response.text();
  expect(
    {
      status: response.status(),
      body: text,
      cacheControl: headers["cache-control"],
      contentType: (headers["content-type"] ?? "").split(";")[0],
      wwwAuthenticate: "www-authenticate" in headers,
      setCookie: "set-cookie" in headers,
      cors: Object.keys(headers).filter((name) => name.startsWith("access-control-")),
    },
    "401 UNAUTHORIZED exacto del listado (plan §5.2)",
  ).toEqual({
    status: 401,
    body: '{"error":"UNAUTHORIZED"}',
    cacheControl: "no-store",
    contentType: "application/json",
    wwwAuthenticate: false,
    setCookie: false,
    cors: [],
  });
  expectNoSecrets(text, saved);
}

test.describe("TC-128 — con 1 enlace guardado, el panel y el listado sin sesión no entregan nada", () => {
  const situations: [string, () => Promise<Record<string, string>>][] = [
    ["sin sesión", async () => ({})],
    ["con un valor de sesión inventado (y una sesión de verdad en la base)", async () => {
      await createTestSession();
      return cookieOf(FORGED);
    }],
    ["con una sesión vencida (abierta hace 8 días)", async () => cookieOf(await createTestSession(new Date(Date.now() - 8 * DAY_MS)))],
  ];

  for (const [name, makeHeaders] of situations) {
    test(`TC-128 — pedir el panel ${name}: el 307 a /login de siempre, sin datos del enlace`, async ({ request }) => {
      const saved = await addLink("tc128-panel");
      const headers = await makeHeaders();
      await expectToLogin(await request.get("/admin", { maxRedirects: 0, headers }), saved);
    });

    test(`TC-128 — pedir el listado ${name}: 401 UNAUTHORIZED exacto, sin datos del enlace`, async ({ request }) => {
      const saved = await addLink("tc128-listado");
      const headers = await makeHeaders();
      await expectListingDenied(await request.get("/api/links?page=1", { maxRedirects: 0, headers }), saved);
    });
  }

  test("TC-128 (orden) — sin sesión y con una página inválida o inexistente: 401, no 200", async ({ request }) => {
    const saved = await addLink("tc128-orden");
    for (const query of ["?page=abc", "?page=2", "?page=99999999999999999999", ""]) {
      await expectListingDenied(await request.get(`/api/links${query}`, { maxRedirects: 0 }), saved);
    }
  });
});

test.describe("TC-130 — los 4 encabezados de D-026 en toda respuesta que entrega el listado", () => {
  test("TC-130 — 200 con sesión: los 4 encabezados, no-store y JSON", async ({ request }) => {
    const token = await createTestSession();
    const response = await request.get("/api/links?page=1", { maxRedirects: 0, headers: cookieOf(token) });
    expect(response.status(), "GET /api/links con sesión: 200").toBe(200);
    const headers = response.headers();
    expect(pickSecurity(headers), "los 4 encabezados de D-026 en el 200").toEqual(SECURITY_HEADERS);
    expect(headers["cache-control"], "Cache-Control: no-store (plan §5.2)").toBe("no-store");
    expect(headers["content-type"] ?? "", "JSON").toMatch(/^application\/json/);
    await response.body();
  });

  test("TC-130 — 200 con una página inválida (page=abc): los 4 encabezados", async ({ request }) => {
    const token = await createTestSession();
    const response = await request.get("/api/links?page=abc", { maxRedirects: 0, headers: cookieOf(token) });
    expect(response.status(), "page=abc: 200 con la página 1").toBe(200);
    expect(pickSecurity(response.headers()), "los 4 encabezados de D-026").toEqual(SECURITY_HEADERS);
    await response.body();
  });

  test("TC-130 — 401 sin sesión: los 4 encabezados", async ({ request }) => {
    const response = await request.get("/api/links?page=1", { maxRedirects: 0 });
    expect(response.status(), "sin sesión: 401").toBe(401);
    expect(pickSecurity(response.headers()), "los 4 encabezados de D-026 en el 401").toEqual(SECURITY_HEADERS);
    await response.body();
  });

  test("TC-130 — 401 con un valor de sesión inventado: los 4 encabezados", async ({ request }) => {
    const response = await request.get("/api/links?page=1", { maxRedirects: 0, headers: cookieOf(FORGED) });
    expect(response.status(), "token inventado: 401").toBe(401);
    expect(pickSecurity(response.headers()), "los 4 encabezados de D-026 en el 401").toEqual(SECURITY_HEADERS);
    await response.body();
  });
});

test.describe("TC-110 (servidor real) — GET /api/links está conectado y entrega el enlace más reciente de primero", () => {
  test("TC-110 — agregar 1 enlace ahora: la página 1 trae esa fila de primera, con sus 5 campos exactos, y el cuerpo solo tiene links, page y pageCount", async ({
    request,
    baseURL,
  }) => {
    const saved = await addLink("tc110-real");
    const token = await createTestSession();
    const response = await request.get("/api/links?page=1", { maxRedirects: 0, headers: cookieOf(token) });
    expect(response.status(), "GET /api/links con sesión: 200 (plan §5.2)").toBe(200);
    const body = (await response.json()) as { links: unknown[]; page: unknown; pageCount: unknown };
    expect(Object.keys(body).sort(), "el cuerpo solo trae links, page y pageCount").toEqual(["links", "page", "pageCount"]);
    expect(body.page, "page es el número 1").toBe(1);
    expect(typeof body.pageCount === "number" && body.pageCount >= 1, "pageCount es un número de 1 o más").toBe(true);
    expect(body.links.length >= 1 && body.links.length <= 10, "de 1 a 10 enlaces").toBe(true);
    expect(body.links[0], "la primera fila es el enlace recién guardado, con solo los 5 campos").toStrictEqual({
      shortCode: saved.shortCode,
      shortUrl: `${new URL(baseURL!).origin}/${saved.shortCode}`,
      longUrl: saved.longUrl,
      description: saved.description,
      createdAt: saved.createdAt.toISOString(),
    });
  });

  test("TC-110 — ninguna petición del listado pone permiso para otros sitios, ni siquiera con un Origin ajeno", async ({
    request,
  }) => {
    const token = await createTestSession();
    const response = await request.get("/api/links?page=1", {
      maxRedirects: 0,
      headers: { ...cookieOf(token), Origin: "https://sitio-ajeno.example" },
    });
    expect(response.status(), "200").toBe(200);
    expect(
      Object.keys(response.headers()).filter((name) => name.startsWith("access-control-")),
      "sin encabezados de CORS (plan §5.2)",
    ).toEqual([]);
    await response.body();
  });

  test("TC-110 — el tipo de contenido de la petición no importa: con Content-Type de texto la respuesta es la misma 200", async ({
    request,
  }) => {
    const token = await createTestSession();
    const plain = await request.get("/api/links?page=1", { maxRedirects: 0, headers: cookieOf(token) });
    const typed = await request.get("/api/links?page=1", {
      maxRedirects: 0,
      headers: { ...cookieOf(token), "Content-Type": "text/plain" },
    });
    expect(typed.status(), "con Content-Type text/plain: 200").toBe(200);
    expect(await typed.text(), "el mismo cuerpo que sin Content-Type").toBe(await plain.text());
  });
});
