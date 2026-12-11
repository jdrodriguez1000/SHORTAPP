// Casos de aceptación de "Entrar con el código" (VS-002, lote 7, paso P-7), contra requestAccessCodeHandler (para tener
// un código conocido con generateCode) y verifyAccessCodeHandler. Van como lista que recibe las funciones (L-029);
// verify-code.test.ts solo la recorre.
// Contrato (lo único que se usa): plan VS-002 §3 P-7, §5.1, §5.4 (POST /api/login/verify; orden: configuración →
// cuerpo → forma → bloqueo (P-9) → código), §5.5 y §5.6; F-004 CA-31 a CA-34, CA-37 y CA-41; F-003 CA-23 y CA-43.
// TC del paso: TC-082 a TC-087, TC-094, TC-099, TC-068 y TC-107. TC-100 está en e2e/verify-code.spec.ts.
// Lo del bloqueo (conteo de intentos de TC-083, TC-085, TC-087 y TC-099) es de P-9 y aquí no se afirma. Para que estos
// casos sigan valiendo con el bloqueo, ninguno escribe 5 códigos equivocados y cada uno empieza sin conteo.
import { createHmac } from "node:crypto";
import { sql } from "drizzle-orm";
import { expect } from "vitest";
import { accessCodes, sessions } from "@/db/schema";
import { createTestDb } from "@/db/test-db";
import { dumpDatabase, type Message, type RequestAccessCodeHandler, type TestDb } from "./request-code-cases";

/** Firma de verifyAccessCodeHandler (plan §5.1). */
export type VerifyAccessCodeHandler = (
  request: Request,
  deps: { db: TestDb; hashSecret: string | undefined; now?: () => Date },
) => Promise<Response>;

export type Fns = {
  requestAccessCodeHandler: RequestAccessCodeHandler;
  verifyAccessCodeHandler: VerifyAccessCodeHandler;
};
export type Case = { name: string; run: (fns: Fns) => Promise<void> };

// ---------- Datos de prueba (nunca los reales, C-013) ----------
const OWNER = "dueno@gmail.com";
const OTHER = "otra.persona@gmail.com";
const SECRET = "test-hash-secret-not-a-real-secret-0000";
const URL_CODE = "https://shortapp.test/api/login/code";
const URL_VERIFY = "https://shortapp.test/api/login/verify";
const SECOND = 1_000;
const MINUTE = 60_000;
const TEN_MINUTES = 600_000;
const SEVEN_DAYS = 604_800_000;
const CODE = "583927";
const WRONG = "583928";

const TAB = String.fromCharCode(0x0009);
const LF = String.fromCharCode(0x000a);
const CR = String.fromCharCode(0x000d);
const NBSP = String.fromCharCode(0x00a0);
/** 123456 con dígitos de ancho completo (U+FF11 a U+FF16) y con dígitos arábigo-índicos (U+0661 a U+0666). */
const FULLWIDTH = String.fromCharCode(0xff11, 0xff12, 0xff13, 0xff14, 0xff15, 0xff16);
const ARABIC_INDIC = String.fromCharCode(0x0661, 0x0662, 0x0663, 0x0664, 0x0665, 0x0666);

const T = new Date("2027-03-01T15:00:00.000Z");
const plus = (date: Date, ms: number) => new Date(date.getTime() + ms);

// ---------- Base de pruebas: una por archivo (L-028), creada en beforeAll (L-059) ----------
let sharedDb: TestDb | null = null;
let spare: Awaited<ReturnType<typeof createTestDb>> | null = null;

export async function prepareSharedDb(): Promise<void> {
  sharedDb = (await createTestDb()).db;
}

export async function prepareSpareDb(): Promise<void> {
  spare = await createTestDb();
}

async function withDb(fn: (db: TestDb) => Promise<void>): Promise<void> {
  if (!sharedDb) throw new Error("falta prepareSharedDb en beforeAll");
  await sharedDb.delete(accessCodes);
  await sharedDb.delete(sessions);
  await sharedDb.execute(sql`delete from access_code_requests`);
  // La tabla del bloqueo llega en P-9: se vacía solo si ya existe.
  const found = (await sharedDb.execute(sql`select to_regclass('login_lockout') is not null as found`)) as unknown as {
    rows: { found: boolean }[];
  };
  if (found.rows[0].found) await sharedDb.execute(sql`delete from login_lockout`);
  await fn(sharedDb);
}

const hmac = (value: string, secret = SECRET) => createHmac("sha256", secret).update(value).digest("hex");
const readCodes = (db: TestDb) => db.select().from(accessCodes).orderBy(accessCodes.id);
const readSessions = (db: TestDb) => db.select().from(sessions).orderBy(sessions.id);

// ---------- Pedir un código ----------
type RequestOptions = { email?: string; code?: string; now?: Date; fails?: boolean };

async function requestCode(fns: Fns, db: TestDb, options: RequestOptions = {}) {
  const sent: Message[] = [];
  const now = options.now;
  const response = await fns.requestAccessCodeHandler(
    new Request(URL_CODE, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: options.email ?? OWNER }),
    }),
    {
      db,
      authorizedEmail: OWNER,
      hashSecret: SECRET,
      sendEmail: async (message) => {
        sent.push({ ...message });
        if (options.fails) throw new Error("EMAIL_SEND_FAILED");
      },
      ...(now ? { now: () => new Date(now) } : {}),
      generateCode: () => options.code ?? CODE,
    },
  );
  return { status: response.status, body: parse(await response.text()), sent };
}

/** Base limpia con un código pendiente conocido, pedido en T por el flujo real. */
async function withPendingCode(
  fns: Fns,
  fn: (db: TestDb) => Promise<void>,
  code: string = CODE,
  now: Date = T,
): Promise<void> {
  await withDb(async (db) => {
    const asked = await requestCode(fns, db, { code, now });
    expect(asked.status, "preparación: el pedido del código se acepta").toBe(200);
    const rows = await readCodes(db);
    expect(
      rows.map((row) => [row.codeHash, row.usedAt, row.voidedAt]),
      "preparación: un código pendiente",
    ).toStrictEqual([[hmac(code), null, null]]);
    await fn(db);
  });
}

// ---------- Escribir el código ----------
type VerifyOptions = {
  /** `null` = sin reloj inyectado (hora actual). */
  now: Date | null;
  /** Lo que va en {"code": …}. */
  code?: unknown;
  /** Cuerpo crudo; si se da, `code` se ignora. */
  rawBody?: string;
  /** `null` = sin encabezado Content-Type. Por defecto application/json. */
  contentType?: string | null;
  hashSecret?: string | undefined;
  url?: string;
};

type Result = { status: number; headers: Record<string, string>; text: string; cookies: string[] };

function parse(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return `<<no es JSON: ${text.slice(0, 80)}>>`;
  }
}

async function verify(fns: Fns, db: TestDb, options: VerifyOptions): Promise<Result> {
  const raw = options.rawBody ?? JSON.stringify({ code: options.code });
  const contentType = options.contentType === undefined ? "application/json" : options.contentType;
  const headers: Record<string, string> = contentType === null ? {} : { "Content-Type": contentType };
  // L-055: sin Content-Type el cuerpo va como bytes (con texto, Request agrega text/plain solo).
  const request = new Request(options.url ?? URL_VERIFY, {
    method: "POST",
    headers,
    body: contentType === null ? new TextEncoder().encode(raw) : raw,
  });
  if (contentType === null) expect(request.headers.get("content-type"), "la petición va sin Content-Type").toBeNull();
  const now = options.now;
  const response = await fns.verifyAccessCodeHandler(request, {
    db,
    hashSecret: "hashSecret" in options ? options.hashSecret : SECRET,
    ...(now ? { now: () => new Date(now) } : {}),
  });
  return {
    status: response.status,
    headers: Object.fromEntries(response.headers),
    text: await response.text(),
    cookies: response.headers.getSetCookie(),
  };
}

// ---------- Comprobaciones ----------
/** Código HTTP, cuerpo exacto y encabezados JSON + no-store (plan §5.4). */
function expectResponse(result: Result, status: number, body: unknown): void {
  expect({ status: result.status, body: parse(result.text) }, "código HTTP y cuerpo exactos (plan §5.4)").toStrictEqual({
    status,
    body,
  });
  expect(result.headers["content-type"] ?? "", "Content-Type JSON (plan §5.4)").toMatch(/^application\/json\b/i);
  expect(result.headers["cache-control"], "Cache-Control: no-store (plan §5.4)").toBe("no-store");
}

/**
 * Rechazo: respuesta exacta, sin cookie, y no cambia nada de lo guardado (ni una sesión más ni un used_at o voided_at
 * distinto). La respuesta se comprueba antes que las tablas (L-081).
 */
async function expectRejected(
  fns: Fns,
  db: TestDb,
  options: VerifyOptions,
  status: number,
  error: "INVALID_CODE" | "INVALID_CODE_FORMAT" | "INVALID_BODY" | "INTERNAL_ERROR",
): Promise<Result> {
  const codes = await readCodes(db);
  const opened = await readSessions(db);
  const result = await verify(fns, db, options);
  expectResponse(result, status, { error });
  expect(result.cookies, "un rechazo no pone ninguna cookie").toStrictEqual([]);
  expect(await readSessions(db), "no se abre ninguna sesión").toStrictEqual(opened);
  expect(await readCodes(db), "los códigos no cambian: used_at y voided_at igual").toStrictEqual(codes);
  return result;
}

/**
 * Sesión abierta: 200 SIGNED_IN, la cookie exacta de §5.1, 1 sesión nueva con la huella del token y 7 días, y el
 * código escrito queda usado en `now`; las demás filas no cambian. Devuelve el token de la cookie.
 */
async function expectSignedIn(
  fns: Fns,
  db: TestDb,
  options: VerifyOptions & { now: Date },
  code: string = CODE,
): Promise<string> {
  const codes = await readCodes(db);
  const opened = await readSessions(db);
  const result = await verify(fns, db, options);
  expectResponse(result, 200, { status: "SIGNED_IN" });
  expect(result.cookies.length, "exactamente un Set-Cookie").toBe(1);
  const token = /^shortapp_session=([^;]*)/.exec(result.cookies[0])?.[1] ?? "";
  expect(token, "token de 43 caracteres base64url (plan §5.1)").toMatch(/^[A-Za-z0-9_-]{43}$/);
  const secure = (options.url ?? URL_VERIFY).startsWith("https:") ? "; Secure" : "";
  expect(result.cookies[0], "cookie exacta (plan §5.1, §5.4, §5.6)").toBe(
    `shortapp_session=${token}; Path=/; Max-Age=604800; HttpOnly; SameSite=Lax${secure}`,
  );
  expect(await readSessions(db), "1 sesión nueva, con la huella del token y 7 días (plan §5.5)").toStrictEqual([
    ...opened,
    {
      id: expect.any(Number),
      tokenHash: hmac(token),
      createdAt: options.now,
      expiresAt: plus(options.now, SEVEN_DAYS),
    },
  ]);
  expect(
    codes.filter((row) => row.codeHash === hmac(code) && !row.usedAt && !row.voidedAt).length,
    "preparación: el código escrito estaba pendiente",
  ).toBe(1);
  expect(await readCodes(db), "solo ese código queda usado, en el momento de entrar (C-016)").toStrictEqual(
    codes.map((row) => (row.codeHash === hmac(code) ? { ...row, usedAt: options.now } : row)),
  );
  return token;
}

// ---------- Casos ----------
const AT_5 = plus(T, 5 * MINUTE);

const INVALID_FORMS: [string, string][] = [
  ["vacío", ""],
  ["5 dígitos", "12345"],
  ["7 dígitos", "1234567"],
  ["con una letra", "12a456"],
  ["espacio en medio", "123 456"],
  ["dígitos de ancho completo", FULLWIDTH],
];

/** Más formas inválidas, derivadas de §5.1 paso 1: solo se quitan espacios y tabuladores de los extremos. */
const MORE_INVALID_FORMS: [string, string][] = [
  ["solo espacios y tabuladores", `  ${TAB} `],
  ["tabulador en medio", `123${TAB}456`],
  ["salto de línea al final", `123456${LF}`],
  ["retorno y salto al final", `123456${CR}${LF}`],
  ["espacio duro al inicio", `${NBSP}123456`],
  ["dígitos arábigo-índicos", ARABIC_INDIC],
  ["con signo", "+123456"],
  ["con guion en medio", "123-456"],
  ["200 dígitos", "1234567890".repeat(20)],
];

const NOT_TEXT: [string, string][] = [
  ["falta code", "{}"],
  ["número igual al código pendiente", '{"code":123456}'],
  ["null", '{"code":null}'],
  ["verdadero", '{"code":true}'],
  ["lista con el código", '{"code":["123456"]}'],
  ["objeto", '{"code":{"value":"123456"}}'],
  ["cuerpo null", "null"],
  ["cuerpo lista", "[]"],
  ["cuerpo número", "123456"],
  ["cuerpo texto", '"123456"'],
];

const invalidFormCase = (name: string, options: Omit<VerifyOptions, "now">): Case => ({
  name,
  run: (fns) =>
    withPendingCode(
      fns,
      async (db) => {
        await expectRejected(fns, db, { ...options, now: AT_5 }, 400, "INVALID_CODE_FORMAT");
      },
      "123456",
    ),
});

export const verifyCodeCases: Case[] = [
  // ---------- TC-082 ----------
  {
    name: "TC-082 — código pendiente a los 5 minutos: 200 SIGNED_IN, cookie, 1 sesión de 7 días y el código usado (C-011)",
    run: (fns) =>
      withPendingCode(fns, async (db) => {
        await expectSignedIn(fns, db, { now: AT_5, code: CODE });
      }),
  },
  {
    name: "TC-082 — el mismo código otra vez, sin cookie: 400 INVALID_CODE y ninguna sesión nueva (C-016)",
    run: (fns) =>
      withPendingCode(fns, async (db) => {
        await expectSignedIn(fns, db, { now: AT_5, code: CODE });
        await expectRejected(fns, db, { now: plus(AT_5, SECOND), code: CODE }, 400, "INVALID_CODE");
      }),
  },
  {
    name: "TC-082 — por http (portátil) la cookie va sin Secure (plan §5.4)",
    run: (fns) =>
      withPendingCode(fns, async (db) => {
        await expectSignedIn(fns, db, { now: AT_5, code: CODE, url: "http://localhost:3000/api/login/verify" });
      }),
  },

  // ---------- TC-083 ----------
  ...[WRONG, "000000"].map(
    (wrong): Case => ({
      name: `TC-083 — equivocado (${wrong}) con un código pendiente: 400 INVALID_CODE, sin sesión y el pendiente intacto (C-011)`,
      run: (fns) =>
        withPendingCode(fns, async (db) => {
          await expectRejected(fns, db, { now: AT_5, code: wrong }, 400, "INVALID_CODE");
        }),
    }),
  ),
  {
    name: "TC-083 — después de un equivocado, el código pendiente sigue abriendo sesión",
    run: (fns) =>
      withPendingCode(fns, async (db) => {
        await expectRejected(fns, db, { now: AT_5, code: WRONG }, 400, "INVALID_CODE");
        await expectSignedIn(fns, db, { now: plus(AT_5, SECOND), code: CODE });
      }),
  },

  // ---------- TC-084 ----------
  ...(
    [
      ["T + 9 min 59 s", TEN_MINUTES - SECOND],
      ["T + 10 min − 1 ms", TEN_MINUTES - 1],
    ] as [string, number][]
  ).map(
    ([label, after]): Case => ({
      name: `TC-084 — en ${label} todavía abre sesión (A-006)`,
      run: (fns) =>
        withPendingCode(fns, async (db) => {
          await expectSignedIn(fns, db, { now: plus(T, after), code: CODE });
        }),
    }),
  ),
  {
    name: "TC-084 — en T' + 10 min exactos y en T' + 10 min 1 s: 400 INVALID_CODE, sin sesión y sin marcarlo usado (A-006)",
    run: (fns) =>
      withPendingCode(fns, async (db) => {
        for (const after of [TEN_MINUTES, TEN_MINUTES + SECOND]) {
          await expectRejected(fns, db, { now: plus(T, after), code: CODE }, 400, "INVALID_CODE");
        }
      }),
  },
  {
    name: "TC-084 — sin `now`, el código recién pedido abre una sesión fechada con la hora actual (plan §5.1)",
    run: (fns) =>
      withDb(async (db) => {
        expect((await requestCode(fns, db)).status, "preparación: pedido con la hora actual").toBe(200);
        const from = Date.now();
        const result = await verify(fns, db, { now: null, code: CODE });
        const to = Date.now();
        expectResponse(result, 200, { status: "SIGNED_IN" });
        const opened = await readSessions(db);
        expect(opened.length, "1 sesión").toBe(1);
        const created = opened[0].createdAt.getTime();
        expect(created >= from && created <= to, `createdAt ${opened[0].createdAt.toISOString()} es de ahora`).toBe(true);
        expect(opened[0].expiresAt.getTime(), "vence 7 días después").toBe(created + SEVEN_DAYS);
        expect((await readCodes(db))[0].usedAt?.getTime(), "used_at es la misma hora").toBe(created);
      }),
  },
  {
    name: "TC-084 — sin `now`, un código pedido hace 11 minutos ya venció",
    run: (fns) =>
      withDb(async (db) => {
        const asked = await requestCode(fns, db, { now: new Date(Date.now() - 11 * MINUTE) });
        expect(asked.status, "preparación: pedido hace 11 minutos").toBe(200);
        await expectRejected(fns, db, { now: null, code: CODE }, 400, "INVALID_CODE");
      }),
  },

  // ---------- TC-085 ----------
  {
    name: "TC-085 — tras pedir con otro correo (sin código pendiente), 123456: 400 INVALID_CODE y sin sesión (C-011)",
    run: (fns) =>
      withDb(async (db) => {
        expect((await requestCode(fns, db, { email: OTHER, now: T })).status, "preparación: pedido neutro").toBe(200);
        expect(await readCodes(db), "preparación: ningún código").toStrictEqual([]);
        await expectRejected(fns, db, { now: AT_5, code: "123456" }, 400, "INVALID_CODE");
        expect(await readSessions(db), "0 sesiones").toStrictEqual([]);
      }),
  },
  {
    name: "TC-085 — la respuesta es idéntica a la de un código equivocado con uno pendiente (TC-083)",
    run: async (fns) => {
      let withoutCode: Result | undefined;
      await withDb(async (db) => {
        await requestCode(fns, db, { email: OTHER, now: T });
        withoutCode = await expectRejected(fns, db, { now: AT_5, code: "123456" }, 400, "INVALID_CODE");
      });
      await withPendingCode(fns, async (db) => {
        const wrong = await expectRejected(fns, db, { now: AT_5, code: "123456" }, 400, "INVALID_CODE");
        expect(withoutCode, "mismo código, encabezados y cuerpo byte a byte (CA-32)").toStrictEqual(wrong);
      });
    },
  },
  {
    name: "TC-085 — pedir con otro correo no daña el código pendiente del autorizado: todavía abre sesión (plan §5.4)",
    run: (fns) =>
      withPendingCode(fns, async (db) => {
        await requestCode(fns, db, { email: OTHER, now: plus(T, 2 * MINUTE) });
        await expectSignedIn(fns, db, { now: AT_5, code: CODE });
      }),
  },

  // ---------- TC-086 ----------
  ...(
    [
      ["un espacio al inicio y un tabulador al final", ` 012345${TAB}`],
      ["un tabulador al inicio y un espacio al final", `${TAB}012345 `],
      ["varios espacios y tabuladores a cada lado", `  ${TAB} 012345 ${TAB}  `],
    ] as [string, string][]
  ).map(
    ([label, typed]): Case => ({
      name: `TC-086 — 012345 con ${label}: abre sesión (A-005)`,
      run: (fns) =>
        withPendingCode(
          fns,
          async (db) => {
            await expectSignedIn(fns, db, { now: AT_5, code: typed }, "012345");
          },
          "012345",
        ),
    }),
  ),
  {
    name: "TC-086 — 000000 conserva sus ceros: abre sesión (A-005)",
    run: (fns) =>
      withPendingCode(
        fns,
        async (db) => {
          await expectSignedIn(fns, db, { now: AT_5, code: "000000" }, "000000");
        },
        "000000",
      ),
  },
  {
    name: "TC-086 — 12345 (sin el cero) con el pendiente 012345: 400 INVALID_CODE_FORMAT y sin sesión (A-005)",
    run: (fns) =>
      withPendingCode(
        fns,
        async (db) => {
          await expectRejected(fns, db, { now: AT_5, code: "12345" }, 400, "INVALID_CODE_FORMAT");
        },
        "012345",
      ),
  },

  // ---------- TC-087 ----------
  ...[...INVALID_FORMS, ...MORE_INVALID_FORMS].map(([label, code]) =>
    invalidFormCase(`TC-087 — forma inválida (${label}): 400 INVALID_CODE_FORMAT, sin sesión y sin usar el código`, {
      code,
    }),
  ),
  ...NOT_TEXT.map(([label, rawBody]) =>
    invalidFormCase(`TC-087 — code que no es texto (${label}): 400 INVALID_CODE_FORMAT, sin sesión`, { rawBody }),
  ),
  {
    name: "TC-087 — después de las 6 formas inválidas seguidas, el código pendiente abre sesión (A-008)",
    run: (fns) =>
      withPendingCode(
        fns,
        async (db) => {
          for (const [, code] of INVALID_FORMS) {
            await expectRejected(fns, db, { now: AT_5, code }, 400, "INVALID_CODE_FORMAT");
          }
          await expectSignedIn(fns, db, { now: plus(AT_5, SECOND), code: "123456" }, "123456");
        },
        "123456",
      ),
  },

  // ---------- TC-094 ----------
  {
    name: "TC-094 — el token de la cookie no aparece en ningún dato guardado: solo su huella con secreto (C-019)",
    run: (fns) =>
      withPendingCode(fns, async (db) => {
        const token = await expectSignedIn(fns, db, { now: AT_5, code: CODE });
        const dump = await dumpDatabase(db);
        expect(dump.tables, "se revisan las tablas de acceso").toEqual(
          expect.arrayContaining(["access_codes", "sessions", "access_code_requests", "links"]),
        );
        // Control: la búsqueda sí ve lo guardado.
        expect(dump.text, "la huella HMAC del token está guardada (plan §5.6)").toContain(hmac(token));
        expect(dump.text.includes(token), "el token en texto no está en ninguna fila (C-019)").toBe(false);
        expect(dump.text.includes(CODE), "el código en texto tampoco, ya usado (C-019)").toBe(false);
      }),
  },
  {
    name: "TC-094 — cada entrada crea un token distinto",
    run: (fns) =>
      withPendingCode(fns, async (db) => {
        const first = await expectSignedIn(fns, db, { now: AT_5, code: CODE });
        const later = plus(T, 6 * MINUTE);
        await requestCode(fns, db, { code: "222222", now: later });
        const second = await expectSignedIn(fns, db, { now: plus(later, SECOND), code: "222222" }, "222222");
        expect(second === first, "los dos tokens son distintos").toBe(false);
      }),
  },

  // ---------- TC-099 ----------
  ...(
    [
      ["texto plano", "text/plain"],
      ["sin Content-Type", null],
      ["text/plain con charset", "text/plain;charset=UTF-8"],
      ["formulario", "application/x-www-form-urlencoded"],
      ["multipart", "multipart/form-data; boundary=x"],
      ["text/json", "text/json"],
      ["application/jsonx", "application/jsonx"],
      ["json solo como parámetro", "text/plain; application/json"],
    ] as [string, string | null][]
  ).map(
    ([label, contentType]): Case => ({
      name: `TC-099 — el código pendiente con ${label}: 400 INVALID_BODY, sin sesión y sin usarlo (C-011)`,
      run: (fns) =>
        withPendingCode(fns, async (db) => {
          await expectRejected(fns, db, { now: AT_5, code: CODE, contentType }, 400, "INVALID_BODY");
        }),
    }),
  ),
  ...(
    [
      ["texto que no es JSON", `code=${CODE}`],
      ["JSON cortado", `{"code":"${CODE}"`],
      ["cuerpo vacío", ""],
    ] as [string, string][]
  ).map(
    ([label, rawBody]): Case => ({
      name: `TC-099 — application/json con ${label}: 400 INVALID_BODY, sin sesión y sin usar el código`,
      run: (fns) =>
        withPendingCode(fns, async (db) => {
          await expectRejected(fns, db, { now: AT_5, rawBody }, 400, "INVALID_BODY");
        }),
    }),
  ),
  {
    name: "TC-099 — con texto plano y una forma inválida manda el cuerpo: 400 INVALID_BODY (orden de §5.4)",
    run: (fns) =>
      withPendingCode(fns, async (db) => {
        await expectRejected(fns, db, { now: AT_5, code: "abc", contentType: "text/plain" }, 400, "INVALID_BODY");
      }),
  },
  {
    name: "TC-099 — después de texto plano y de sin Content-Type, el código pendiente abre sesión",
    run: (fns) =>
      withPendingCode(fns, async (db) => {
        for (const contentType of ["text/plain", null]) {
          await expectRejected(fns, db, { now: AT_5, code: CODE, contentType }, 400, "INVALID_BODY");
        }
        await expectSignedIn(fns, db, { now: plus(AT_5, SECOND), code: CODE });
      }),
  },
  ...["application/json; charset=utf-8", "Application/JSON", "application/json ; charset=UTF-8"].map(
    (contentType): Case => ({
      name: `TC-099 — "${contentType}" sí vale: abre sesión`,
      run: (fns) =>
        withPendingCode(fns, async (db) => {
          await expectSignedIn(fns, db, { now: AT_5, code: CODE, contentType });
        }),
    }),
  ),

  // ---------- TC-068 ----------
  {
    name: "TC-068 — pedir B a los 60 s: A se rechaza con 400 INVALID_CODE y B abre sesión (C-016)",
    run: (fns) =>
      withPendingCode(
        fns,
        async (db) => {
          const second = plus(T, MINUTE);
          const asked = await requestCode(fns, db, { code: "222222", now: second });
          expect(asked.status, "preparación: B se acepta a los 60 s").toBe(200);
          await expectRejected(fns, db, { now: plus(second, SECOND), code: "111111" }, 400, "INVALID_CODE");
          await expectSignedIn(fns, db, { now: plus(second, 2 * SECOND), code: "222222" }, "222222");
          const [a] = await readCodes(db);
          expect([a.usedAt, a.voidedAt], "A queda anulado, nunca usado").toStrictEqual([null, second]);
        },
        "111111",
      ),
  },

  // ---------- TC-107 ----------
  {
    name: "TC-107 — falla el envío en t = 2 min: A ya no abre, no queda código pendiente y a los 2 min 1 s se acepta otro (C-016, C-020)",
    run: (fns) =>
      withPendingCode(
        fns,
        async (db) => {
          const failure = plus(T, 2 * MINUTE);
          const failed = await requestCode(fns, db, { code: "222222", now: failure, fails: true });
          expect({ status: failed.status, body: failed.body }, "error general del envío (CA-43)").toStrictEqual({
            status: 503,
            body: { error: "EMAIL_SEND_FAILED" },
          });
          await expectRejected(fns, db, { now: failure, code: "111111" }, 400, "INVALID_CODE");
          await expectRejected(fns, db, { now: failure, code: "222222" }, 400, "INVALID_CODE");
          expect(await readSessions(db), "0 sesiones").toStrictEqual([]);
          expect(
            (await readCodes(db)).filter((row) => !row.usedAt && !row.voidedAt),
            "no hay ningún código pendiente guardado",
          ).toStrictEqual([]);
          const retry = plus(failure, SECOND);
          const accepted = await requestCode(fns, db, { code: "333333", now: retry });
          expect(
            { status: accepted.status, mails: accepted.sent.length },
            "el pedido fallido no activó la espera de un minuto (A-012)",
          ).toStrictEqual({ status: 200, mails: 1 });
          await expectSignedIn(fns, db, { now: plus(retry, SECOND), code: "333333" }, "333333");
        },
        "111111",
      ),
  },

  // ---------- Configuración y error inesperado (plan §5.4, sin TC propio) ----------
  ...(
    [
      ["falta AUTH_HASH_SECRET", undefined, "application/json"],
      ["AUTH_HASH_SECRET vacío", "", "application/json"],
      ["AUTH_HASH_SECRET de 31 caracteres", "s".repeat(31), "application/json"],
      ["falta el secreto y el cuerpo es texto plano (manda la configuración)", undefined, "text/plain"],
    ] as [string, string | undefined, string][]
  ).map(
    ([label, hashSecret, contentType]): Case => ({
      name: `VERIFY-CONFIG — ${label}: 500 INTERNAL_ERROR, sin sesión y sin usar el código (C-019)`,
      run: (fns) =>
        withDb(async (db) => {
          // El pendiente lleva la huella hecha con ese mismo secreto: sin la revisión, abriría sesión.
          await db.insert(accessCodes).values({
            codeHash: hmac(CODE, hashSecret ?? ""),
            createdAt: T,
            expiresAt: plus(T, TEN_MINUTES),
          });
          await expectRejected(fns, db, { now: AT_5, code: CODE, hashSecret, contentType }, 500, "INTERNAL_ERROR");
        }),
    }),
  ),
  {
    name: "VERIFY-CONFIG — AUTH_HASH_SECRET de 32 caracteres exactos sí vale",
    run: (fns) =>
      withDb(async (db) => {
        const hashSecret = "s".repeat(32);
        await db.insert(accessCodes).values({
          codeHash: hmac(CODE, hashSecret),
          createdAt: T,
          expiresAt: plus(T, TEN_MINUTES),
        });
        const result = await verify(fns, db, { now: AT_5, code: CODE, hashSecret });
        expectResponse(result, 200, { status: "SIGNED_IN" });
        expect((await readSessions(db)).length, "1 sesión").toBe(1);
        expect((await readCodes(db))[0].usedAt, "código usado").toStrictEqual(AT_5);
      }),
  },
  {
    name: "VERIFY-ERROR — la base falla: 500 INTERNAL_ERROR, sin lanzar y sin cookie",
    run: async (fns) => {
      if (!spare) throw new Error("falta prepareSpareDb en beforeAll");
      const { db, close } = spare;
      await close();
      const result = await verify(fns, db, { now: AT_5, code: CODE });
      expectResponse(result, 500, { error: "INTERNAL_ERROR" });
      expect(result.cookies, "sin cookie").toStrictEqual([]);
    },
  },
];
