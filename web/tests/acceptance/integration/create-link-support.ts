// Apoyo de las pruebas de integración de "Acortar y guardar" (VS-001, lote 5, paso P-6).
// Lo usan create-link-cases.ts y short-code-cases.ts. Las pruebas se escriben como una lista de casos que
// reciben las funciones a probar, para poder correrlas contra una referencia y contra daños a propósito
// (autorrevisión del tester, puntos 7 y 9) sin repetirlas.
// Contrato (lo único que se usa): plan VS-001 §5.1 (createLinkHandler, generateShortCode,
// generateUniqueShortCode), §5.1.1 (reglas de validación), §5.2 (createTestDb), §5.3 (tabla links) y
// §5.4 (POST /api/links: códigos, encabezados y cuerpos exactos).
// VS-002, lote 8 (P-8): el acceso es una sesión creada con createSession (plan VS-002 §5.1 y §5.4).
import { expect } from "vitest";
import { createTestDb } from "@/db/test-db";
import { links } from "@/db/schema";
import { createSession } from "@/server/auth/session";

export type TestDb = Awaited<ReturnType<typeof createTestDb>>["db"];

/** Firma de createLinkHandler (plan §5.1). */
export type CreateLinkHandler = (
  request: Request,
  deps: {
    db: TestDb;
    hashSecret: string | undefined;
    now?: () => Date;
    generateCode?: () => string;
  },
) => Promise<Response>;

/** Firmas de short-code.ts (plan §5.1). */
export type GenerateShortCode = () => string;
export type GenerateUniqueShortCode = (deps: {
  generate: () => string;
  exists: (code: string) => Promise<boolean>;
  maxAttempts?: number;
}) => Promise<string>;

/** Un caso de prueba: su nombre lleva el ID (TC-XXX) y recibe las funciones a probar. */
export type Case<F> = { name: string; run: (fns: F) => Promise<void> };

// Secreto de la huella solo de prueba (no es el real, C-013): 32 caracteres o más (plan VS-002 §2.3).
export const HASH_SECRET = "test-hash-secret-not-a-real-secret-0000";
export const ORIGIN = "https://shortapp.test";
export const FIXED_NOW = new Date("2026-12-07T15:00:00.000Z");

// A-001 y A-002: 6 caracteres de a-z, A-Z y 0-9 (plan §5.1, generateShortCode).
export const SHORT_CODE_RE = /^[A-Za-z0-9]{6}$/;
export const SHORT_CODE_ALPHABET = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";

// Caracteres especiales por su código (la herramienta de edición convierte los escapes "\u" en el carácter real).
export const TAB = String.fromCharCode(0x0009);
export const LF = String.fromCharCode(0x000a);
export const CR = String.fromCharCode(0x000d);
export const O_ACUTE = String.fromCharCode(0x00f3); // ó
export const N_TILDE = String.fromCharCode(0x00f1); // ñ

export function basicAuth(user: string, key: string): string {
  return "Basic " + Buffer.from(`${user}:${key}`, "utf8").toString("base64");
}

/** Dirección válida de exactamente `length` caracteres: https://ejemplo.com/ + letras "a". */
export function urlOfLength(length: number): string {
  const prefix = "https://ejemplo.com/";
  const url = prefix + "a".repeat(length - prefix.length);
  if (url.length !== length) throw new Error(`urlOfLength(${length}) armó ${url.length}`);
  return url;
}

/** Descripción de exactamente `length` caracteres (puntos de código) con la letra `char`. */
export function textOfLength(length: number, char = "d"): string {
  const text = char.repeat(length);
  if (Array.from(text).length !== length) throw new Error(`textOfLength(${length}) armó otro largo`);
  return text;
}

export type RequestOptions = {
  /** Token de la cookie de sesión; `null` = sin cookie. En postLink, por defecto una sesión nueva. */
  session?: string | null;
  /** Encabezado Cookie completo; si se da, `session` se ignora. */
  cookie?: string;
  /** Encabezado Authorization. Por defecto, ninguno. */
  authorization?: string;
  /** Origen de la petición. Por defecto ORIGIN. */
  origin?: string;
  /** Cuerpo crudo (para probar un cuerpo que no es JSON). Si se da, `body` se ignora. */
  rawBody?: string;
};

export function postRequest(body: unknown, options: RequestOptions = {}): Request {
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  const cookie = options.cookie ?? (options.session ? `shortapp_session=${options.session}` : undefined);
  if (cookie !== undefined) headers.Cookie = cookie;
  if (options.authorization !== undefined) headers.Authorization = options.authorization;
  return new Request(`${options.origin ?? ORIGIN}/api/links`, {
    method: "POST",
    headers,
    body: options.rawBody ?? JSON.stringify(body),
  });
}

// Crear un PGlite con sus migraciones tarda unos segundos: los casos comparten una base por archivo de prueba
// y la tabla links se vacía antes de cada caso. Solo los casos que cierran la base usan una propia.
// DT-016: las bases se crean en un beforeAll (hookTimeout de 60 s, D-032) y no dentro del caso, que solo tiene el
// límite por defecto de Vitest (5 s). El primer arranque pasa de 20 s con varios archivos a la vez (DBG-001, L-059).
let sharedDb: Promise<TestDb> | null = null;
const spareOwnDbs: Awaited<ReturnType<typeof createTestDb>>[] = [];

function getSharedDb(): Promise<TestDb> {
  sharedDb ??= createTestDb().then((created) => created.db);
  return sharedDb;
}

/** Para beforeAll: crea la base compartida del archivo. */
export async function prepareSharedDb(): Promise<void> {
  await getSharedDb();
}

/** Para beforeAll: deja listas `count` bases nuevas para los casos del archivo que usan withOwnDb. */
export async function prepareOwnDbs(count: number): Promise<void> {
  for (let i = 0; i < count; i++) spareOwnDbs.push(await createTestDb());
}

/** Pasa a `fn` la base de pruebas del archivo (plan §5.2) con la tabla links vacía. */
export async function withDb(fn: (db: TestDb) => Promise<void>): Promise<void> {
  const db = await getSharedDb();
  await db.delete(links);
  expect(await readLinks(db), "la tabla links empieza vacía").toStrictEqual([]);
  await fn(db);
}

/** Crea una base de pruebas nueva y vacía (plan §5.2), la pasa a `fn` con su `close` y la cierra al final. */
export async function withOwnDb(fn: (db: TestDb, close: () => Promise<void>) => Promise<void>): Promise<void> {
  // Cada base preparada se entrega una sola vez; si no queda ninguna, se crea aquí.
  const { db, close } = spareOwnDbs.pop() ?? (await createTestDb());
  let closed = false;
  const closeOnce = async () => {
    if (!closed) {
      closed = true;
      await close();
    }
  };
  try {
    await fn(db, closeOnce);
  } finally {
    await closeOnce();
  }
}

export async function readLinks(db: TestDb) {
  return db.select().from(links);
}

export type HandlerResult = { status: number; headers: Headers; text: string };

export async function call(response: Promise<Response>): Promise<HandlerResult> {
  const res = await response;
  return { status: res.status, headers: res.headers, text: await res.text() };
}

/** Abre una sesión en la base, como la que deja entrar con el código (plan VS-002 §5.1), y devuelve su token. */
export async function openSession(db: TestDb, now: Date, hashSecret = HASH_SECRET): Promise<string> {
  const { token } = await createSession(db as unknown as Parameters<typeof createSession>[0], { now, hashSecret });
  return token;
}

/**
 * Llama a la acción de crear. Si la prueba no dice qué cookie mandar, abre antes una sesión vigente para el `now` de
 * la petición.
 */
export async function postLink(
  handler: CreateLinkHandler,
  db: TestDb,
  body: unknown,
  options: RequestOptions = {},
  deps: Partial<Parameters<CreateLinkHandler>[1]> = {},
): Promise<HandlerResult> {
  const needsSession = options.session === undefined && options.cookie === undefined;
  const session = needsSession ? await openSession(db, deps.now ? deps.now() : new Date()) : options.session;
  return call(handler(postRequest(body, { ...options, session }), { db, hashSecret: HASH_SECRET, ...deps }));
}

function parseJson(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return `<<no es JSON: ${text.slice(0, 80)}>>`;
  }
}

/** Todas las respuestas de POST /api/links son JSON y llevan Cache-Control: no-store (plan §5.4). */
export function expectJsonNoStore(result: HandlerResult): void {
  expect(result.headers.get("content-type") ?? "", "Content-Type JSON (plan §5.4)").toMatch(/^application\/json\b/i);
  expect(result.headers.get("cache-control"), "Cache-Control: no-store (plan §5.4)").toBe("no-store");
}

/** Rechazo: código HTTP exacto, cuerpo exacto y encabezados de §5.4. */
export function expectRejection(result: HandlerResult, status: number, body: unknown): void {
  expect(result.status, "código HTTP (plan §5.4)").toBe(status);
  expect(parseJson(result.text), "cuerpo exacto (plan §5.4)").toStrictEqual(body);
  expectJsonNoStore(result);
}

/** 401 exacto (plan VS-002 §5.4, CA-30): sin pedir usuario y clave y sin poner cookies. */
export function expectUnauthorized(result: HandlerResult): void {
  expectRejection(result, 401, { error: "UNAUTHORIZED" });
  expect(result.headers.get("www-authenticate"), "sin WWW-Authenticate (plan VS-002 §5.4)").toBeNull();
  expect(result.headers.get("set-cookie"), "el rechazo no pone cookies").toBeNull();
}

/** 400 VALIDATION_FAILED con solo los campos que fallan (plan §5.4). */
export function expectValidation(
  result: HandlerResult,
  fields: { longUrl?: "INVALID_FORMAT" | "TOO_LONG"; description?: "REQUIRED" | "TOO_LONG" },
): void {
  expectRejection(result, 400, { error: "VALIDATION_FAILED", fields });
}

/** "No se guarda nada" (plan §5.4): la tabla links sigue vacía. */
export async function expectNoLinks(db: TestDb): Promise<void> {
  expect(await readLinks(db), "no se guardó ningún enlace (plan §5.4)").toStrictEqual([]);
}

type Expected = {
  longUrl: string;
  description: string;
  /** El instante exacto (now fijado) o el intervalo antes/después de la petición (now por defecto). */
  createdAt: Date | { from: Date; to: Date };
  origin?: string;
  /** El código exacto, si la prueba lo fija con generateCode. */
  shortCode?: string;
  /** Si la dirección ya está en su forma normalizada (C-015), normalizedUrl = longUrl en P-6 y en P-8. */
  normalizedIsIdentity?: boolean;
};

/**
 * Creado (CA-3, plan §5.3 y §5.4): 201 con el cuerpo exacto y exactamente un enlace guardado con esos datos.
 * Devuelve el enlace guardado.
 */
export async function expectCreated(result: HandlerResult, db: TestDb, expected: Expected) {
  expect(result.status, "código HTTP 201 (plan §5.4)").toBe(201);
  expectJsonNoStore(result);
  const rows = await readLinks(db);
  expect(rows.length, "se guardó exactamente un enlace (CA-3)").toBe(1);
  const row = rows[0];
  expect(row.shortCode, "shortCode de 6 caracteres de a-z, A-Z, 0-9 (A-001, A-002)").toMatch(SHORT_CODE_RE);
  if (expected.shortCode !== undefined) {
    expect(row.shortCode, "shortCode = el que dio generateCode (plan §5.1)").toBe(expected.shortCode);
  }
  expect(row.longUrl, "longUrl guardada (CA-3, plan §5.1.1)").toBe(expected.longUrl);
  expect(row.description, "description guardada (CA-3, plan §5.1.1)").toBe(expected.description);
  expect(row.isActive, "isActive = true (CA-3)").toBe(true);
  if (expected.createdAt instanceof Date) {
    expect(row.createdAt.toISOString(), "createdAt = now() en UTC (CA-12, plan §5.3)").toBe(
      expected.createdAt.toISOString(),
    );
  } else {
    const ms = row.createdAt.getTime();
    expect(
      ms >= expected.createdAt.from.getTime() && ms <= expected.createdAt.to.getTime(),
      `createdAt (${row.createdAt.toISOString()}) entre el antes y el después de la petición (plan §5.1, now por defecto)`,
    ).toBe(true);
  }
  expect(row.updatedAt.toISOString(), "updatedAt = createdAt al crear (plan §5.3)").toBe(
    row.createdAt.toISOString(),
  );
  if (expected.normalizedIsIdentity !== false) {
    expect(row.normalizedUrl, "normalizedUrl de una dirección ya normalizada = longUrl (plan P-6, §5.1.2)").toBe(
      expected.longUrl,
    );
  }
  expect(parseJson(result.text), "cuerpo exacto del 201 (plan §5.4)").toStrictEqual({
    shortCode: row.shortCode,
    shortUrl: `${expected.origin ?? ORIGIN}/${row.shortCode}`,
    longUrl: expected.longUrl,
    description: expected.description,
  });
  return row;
}
