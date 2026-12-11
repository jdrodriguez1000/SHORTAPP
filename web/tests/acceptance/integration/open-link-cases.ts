// Casos de prueba de "Abrir la dirección corta" contra openShortLinkHandler (VS-001, lote 7, paso P-9).
// Los corre open-link.test.ts con las funciones reales. Están en un módulo aparte para correrlos también contra una
// referencia y contra daños a propósito (autorrevisión del tester, punto 9), sin repetirlos.
// Los enlaces se preparan con createLinkHandler y generateCode fijo (plan §3 P-9), sobre createTestDb().
// Contrato: plan VS-001 §5.1 (openShortLinkHandler, renderMessagePageHtml), §5.2 (createTestDb y close),
// §5.4 (GET /{shortCode}: 307 + Location + no-store; 404 y 500 con su página), §5.5 (páginas de mensaje sin enlaces)
// y §6.2 (textos exactos); F-002 §4, §5.2 (estados 2 y 3), §6 (CA-16 a CA-18) y §7 (TC-042 a TC-046, TC-057).
// L-002: TC-042 lleva "&" en la dirección; aquí va escrita en el código, nunca insertada con sed.
import { expect } from "vitest";
import {
  type Case,
  type CreateLinkHandler,
  FIXED_NOW,
  type HandlerResult,
  N_TILDE,
  type TestDb,
  call,
  postLink,
  readLinks,
  withDb,
  withOwnDb,
} from "./create-link-support";
import {
  BRAND,
  HTML_CONTENT_TYPE,
  KNOWN_CODE,
  type MessagePageTexts,
  NOT_FOUND_PAGE,
  NO_STORE,
  OPEN_FAILED_PAGE,
} from "../shared/texts-f002";

/** Firma de openShortLinkHandler (plan §5.1). */
export type OpenShortLinkHandler = (shortCode: string, deps: { db: TestDb }) => Promise<Response>;

export type OpenLinkFns = { createLinkHandler: CreateLinkHandler; openShortLinkHandler: OpenShortLinkHandler };

/** Prepara un enlace con un código conocido (plan §3 P-9: createLinkHandler con generateCode fijo). */
async function seed(fns: OpenLinkFns, db: TestDb, longUrl: string, code = KNOWN_CODE): Promise<void> {
  const result = await postLink(
    fns.createLinkHandler,
    db,
    { longUrl, description: "Para abrir" },
    {},
    { now: () => FIXED_NOW, generateCode: () => code },
  );
  expect(result.status, "preparación: el enlace se crea, 201 (plan §5.4)").toBe(201);
  expect((JSON.parse(result.text) as { shortCode: string }).shortCode, "preparación: el enlace tiene el código fijado").toBe(code);
}

function open(fns: OpenLinkFns, db: TestDb, code: string): Promise<HandlerResult> {
  return call(fns.openShortLinkHandler(code, { db }));
}

/**
 * Redirección (plan §5.4, CA-16, CA-18): 307 temporal, Location = la longUrl guardada en su forma estándar,
 * Cache-Control: no-store, cuerpo vacío y sin pedir usuario ni clave (C-012).
 */
export function expectRedirect(result: HandlerResult, location: string): void {
  expect(result.status, "redirección temporal: 307 (plan §5.4, CA-18)").toBe(307);
  expect(result.headers.get("location"), "Location = longUrl guardada en su forma estándar, new URL(longUrl).href (plan §5.4)").toBe(
    location,
  );
  expect(result.headers.get("cache-control"), "Cache-Control: no-store (plan §5.4, CA-18, C-018)").toBe(NO_STORE);
  expect(result.headers.get("www-authenticate"), "la redirección no pide usuario ni clave (plan §5.4, C-012)").toBeNull();
  expect(result.headers.get("set-cookie"), "la redirección no pone cookies (VS-002 CA-39)").toBeNull();
  expect(result.text, "cuerpo vacío de la redirección (plan §5.4)").toBe("");
}

// Lectura del HTML de renderMessagePageHtml sin navegador (el entorno de Vitest es Node).
const ENTITIES: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " };
function decode(text: string): string {
  return text
    .replace(/&#(\d+);/g, (_, n: string) => String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, h: string) => String.fromCodePoint(Number.parseInt(h, 16)))
    .replace(/&([a-z]+);/gi, (m, name: string) => ENTITIES[name.toLowerCase()] ?? m);
}
/** Texto visible de un fragmento: sin etiquetas, con las entidades leídas y los espacios normalizados (plan §6). */
function visibleText(html: string): string {
  return decode(html.replace(/<[^>]*>/g, " ")).replace(/\s+/g, " ").trim();
}
function all(html: string, re: RegExp, group = 1): string[] {
  return Array.from(html.matchAll(re), (m) => visibleText(m[group]));
}

/** Lo que se ve de una página de un solo mensaje (plan §5.1 renderMessagePageHtml y §5.5), leído una sola vez. */
export function readMessagePage(html: string) {
  return {
    lang: /<html\b[^>]*\blang="([^"]*)"/i.exec(html)?.[1] ?? null,
    title: all(html, /<title\b[^>]*>([\s\S]*?)<\/title>/gi),
    h1: all(html, /<h1\b[^>]*>([\s\S]*?)<\/h1>/gi),
    messageText: all(html, /<p\b[^>]*data-testid="message-text"[^>]*>([\s\S]*?)<\/p>/gi),
    brand: all(html, /<([a-z0-9]+)\b[^>]*data-testid="app-brand"[^>]*>([\s\S]*?)<\/\1>/gi, 2),
    section: /data-testid="app-section"/i.test(html),
    links: (html.match(/<a[\s>]/gi) ?? []).length,
    stylesheet: /<link\b[^>]*href="\/styles\.css"/i.test(html),
  };
}

/**
 * Página de un solo mensaje como respuesta (plan §5.4): código, Content-Type y Cache-Control exactos, sin Location ni
 * WWW-Authenticate; el documento de renderMessagePageHtml con los textos exactos de §6.2, sin enlaces y sin nada de la
 * dirección pedida (plan §5.1; F-002 §5.1).
 */
export function expectMessagePage(result: HandlerResult, status: number, page: MessagePageTexts, requested: string): void {
  expect(result.status, `código HTTP ${status} (plan §5.4)`).toBe(status);
  expect(result.headers.get("content-type"), "Content-Type exacto (plan §5.4)").toBe(HTML_CONTENT_TYPE);
  expect(result.headers.get("cache-control"), "Cache-Control: no-store (plan §5.4)").toBe(NO_STORE);
  expect(result.headers.get("location"), "sin Location: no redirige (plan §5.4, CA-17)").toBeNull();
  expect(result.headers.get("www-authenticate"), "no pide usuario ni clave (plan §5.4, C-012)").toBeNull();
  expect(readMessagePage(result.text), `página "${page.heading}" con sus textos exactos (plan §5.1, §5.5 y §6.2)`).toStrictEqual({
    lang: "es-CO",
    title: [page.title],
    h1: [page.heading],
    messageText: [page.text],
    brand: [BRAND],
    section: false,
    links: 0,
    stylesheet: true,
  });
  expect(result.text.includes(requested), "la página no repite nada de la dirección pedida (plan §5.1; F-002 §5.1)").toBe(false);
}

/** Abre `code` con un enlace aB3xY9 guardado: página "Enlace no encontrado" (CA-17) y la tabla sin cambios. */
function notFound(name: string, code: string): Case<OpenLinkFns> {
  return {
    name,
    run: (fns) =>
      withDb(async (db) => {
        await seed(fns, db, "https://ejemplo.com/existente");
        const before = await readLinks(db);
        expectMessagePage(await open(fns, db, code), 404, NOT_FOUND_PAGE, code);
        expect(await readLinks(db), "abrir no cambia nada").toStrictEqual(before);
      }),
  };
}

/** Guarda `longUrl` con el código conocido y lo abre: 307 a `location`; abrir no cambia la tabla. */
function redirects(name: string, longUrl: string, location: string): Case<OpenLinkFns> {
  return {
    name,
    run: (fns) =>
      withDb(async (db) => {
        await seed(fns, db, longUrl);
        const before = await readLinks(db);
        expectRedirect(await open(fns, db, KNOWN_CODE), location);
        expect(await readLinks(db), "abrir no cambia nada (ni updatedAt: edge-cases §4)").toStrictEqual(before);
      }),
  };
}

const TC042_URL = "https://ejemplo.com/Ruta/A?x=1&y=2#parte";

export const openLinkCases: Case<OpenLinkFns>[] = [
  // ---- Redirección (CA-16, CA-18) ----
  redirects(
    "TC-042 — enlace guardado con https://ejemplo.com/Ruta/A?x=1&y=2#parte: la redirección apunta exactamente a esa dirección",
    TC042_URL,
    TC042_URL,
  ),
  {
    name: "TC-057 — la respuesta de la redirección es la temporal y sin guardar del contrato: 307 (no 301, 302 ni 308) con Cache-Control: no-store exacto",
    run: (fns) =>
      withDb(async (db) => {
        await seed(fns, db, "https://ejemplo.com/temporal");
        const result = await open(fns, db, KNOWN_CODE);
        expect([301, 302, 303, 308].includes(result.status), "no es una redirección permanente ni otra temporal (plan §5.4)").toBe(false);
        expectRedirect(result, "https://ejemplo.com/temporal");
        // Una segunda apertura responde igual: la redirección no depende de aperturas anteriores (CA-18).
        expectRedirect(await open(fns, db, KNOWN_CODE), "https://ejemplo.com/temporal");
      }),
  },
  redirects(
    "Contrato §5.4 — Location en su forma estándar: con HTTPS://EJEMPLO.COM/Forma guardada, Location = https://ejemplo.com/Forma",
    "HTTPS://EJEMPLO.COM/Forma",
    "https://ejemplo.com/Forma",
  ),
  redirects(
    "Contrato §5.4 — Location en su forma estándar: con https://ejemplo.com guardada (sin ruta), Location = https://ejemplo.com/",
    "https://ejemplo.com",
    "https://ejemplo.com/",
  ),
  redirects(
    "Contrato §5.4 — Location en su forma estándar: una ruta con ñ va codificada (https://ejemplo.com/a%C3%B1o)",
    `https://ejemplo.com/a${N_TILDE}o`,
    "https://ejemplo.com/a%C3%B1o",
  ),
  redirects(
    "CA-16 — con ' https://ejemplo.com/recortada ' guardada (se guarda sin los espacios), Location = https://ejemplo.com/recortada",
    " https://ejemplo.com/recortada ",
    "https://ejemplo.com/recortada",
  ),
  {
    name: "CA-16 — cada código lleva a su propio enlace: aB3xY9 a /uno y Zz9Yy8 a /dos",
    run: (fns) =>
      withDb(async (db) => {
        await seed(fns, db, "https://ejemplo.com/uno", KNOWN_CODE);
        await seed(fns, db, "https://ejemplo.com/dos", "Zz9Yy8");
        expectRedirect(await open(fns, db, "Zz9Yy8"), "https://ejemplo.com/dos");
        expectRedirect(await open(fns, db, KNOWN_CODE), "https://ejemplo.com/uno");
      }),
  },

  // ---- Enlace no encontrado (CA-17, C-007) ----
  notFound("TC-043 — abrir un código de 6 caracteres válidos sin enlace (Qw7Er5): página Enlace no encontrado, sin redirigir y sin pedir clave", "Qw7Er5"),
  {
    name: "TC-043 — variante: sin ningún enlace guardado, abrir Qw7Er5: página Enlace no encontrado",
    run: (fns) =>
      withDb(async (db) => {
        expectMessagePage(await open(fns, db, "Qw7Er5"), 404, NOT_FOUND_PAGE, "Qw7Er5");
      }),
  },
  {
    name: "TC-044 — con un enlace de código aB3xY9, abrir ab3xy9: página Enlace no encontrado (y aB3xY9 sí redirige)",
    run: (fns) =>
      withDb(async (db) => {
        await seed(fns, db, "https://ejemplo.com/mayusculas");
        expectMessagePage(await open(fns, db, "ab3xy9"), 404, NOT_FOUND_PAGE, "ab3xy9");
        expectRedirect(await open(fns, db, KNOWN_CODE), "https://ejemplo.com/mayusculas");
      }),
  },
  notFound("TC-044 — variante: con un enlace de código aB3xY9, abrir AB3XY9: página Enlace no encontrado", "AB3XY9"),
  notFound("TC-045 — con un enlace de código aB3xY9, abrir aB3xY (5 caracteres): página Enlace no encontrado", "aB3xY"),
  notFound("TC-045 — con un enlace de código aB3xY9, abrir aB3xY9z (7 caracteres): página Enlace no encontrado", "aB3xY9z"),
  notFound("TC-046 — abrir aB3x-9 (carácter fuera de A-002): página Enlace no encontrado", "aB3x-9"),
  notFound("TC-046 — variante: aB3x_9 (guion bajo): página Enlace no encontrado", "aB3x_9"),
  notFound("TC-046 — variante: aB3x.9 (punto): página Enlace no encontrado", "aB3x.9"),
  notFound("TC-046 — variante: aB3x'9 (comilla): página Enlace no encontrado", "aB3x'9"),
  notFound("TC-046 — variante: aB3x%9 (porcentaje): página Enlace no encontrado", "aB3x%9"),
  notFound("TC-046 — variante: aB3x 9 (espacio): página Enlace no encontrado", "aB3x 9"),
  notFound(`TC-046 — variante: aB3x${N_TILDE}9 (letra con tilde, fuera de A-002): página Enlace no encontrado`, `aB3x${N_TILDE}9`),

  // ---- No se pudo abrir el enlace (F-002 estado 3) ----
  {
    name: "Estado 3 — la base falla (cerrada con close()) al abrir aB3xY9: 500 con la página No se pudo abrir el enlace, sin lanzar",
    run: (fns) =>
      withOwnDb(async (db, close) => {
        await seed(fns, db, "https://ejemplo.com/caida");
        await close();
        let result: HandlerResult | null = null;
        let thrown: unknown = null;
        try {
          result = await open(fns, db, KNOWN_CODE);
        } catch (error) {
          thrown = error;
        }
        expect(thrown, "openShortLinkHandler nunca lanza (plan §5.1)").toBeNull();
        expectMessagePage(result!, 500, OPEN_FAILED_PAGE, KNOWN_CODE);
      }),
  },
  {
    name: "Estado 3 — variante: la base falla al abrir un código válido sin enlace (Qw7Er5): 500 con la página No se pudo abrir el enlace",
    run: (fns) =>
      withOwnDb(async (db, close) => {
        await close();
        let result: HandlerResult | null = null;
        let thrown: unknown = null;
        try {
          result = await open(fns, db, "Qw7Er5");
        } catch (error) {
          thrown = error;
        }
        expect(thrown, "openShortLinkHandler nunca lanza (plan §5.1)").toBeNull();
        expectMessagePage(result!, 500, OPEN_FAILED_PAGE, "Qw7Er5");
      }),
  },
];
