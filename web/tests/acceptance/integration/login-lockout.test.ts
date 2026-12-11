// Pruebas de aceptación del bloqueo tras 5 códigos equivocados (VS-002, lote 9, paso P-9), contra
// requestAccessCodeHandler y verifyAccessCodeHandler con createTestDb() y `now` fijo.
// Contrato (lo único que se usa): plan VS-002 §3 P-9, §5.1 (login-lockout.ts y el orden de verifyAccessCode), §5.4
// (POST /api/login/verify: 429 LOGIN_LOCKED), §5.5 (tabla login_lockout: id = 1, failed_attempts, locked_until);
// F-004 CA-32, CA-33, CA-36 y CA-41; A-008.
// TC del paso: TC-083, TC-085, TC-087, TC-088, TC-089, TC-090, TC-099 y TC-101.
// La tabla se lee con SQL (no con el esquema) y siempre después de la respuesta (L-081): antes del código se lee
// "sin tabla login_lockout" y la aserción lo dice.
// Rojo esperado: el 5.º equivocado responde 400 INVALID_CODE, no hay bloqueo y la tabla no existe.
import { createHmac } from "node:crypto";
import { sql } from "drizzle-orm";
import { beforeAll, describe, expect, it } from "vitest";
import { accessCodes, sessions } from "@/db/schema";
import { createTestDb } from "@/db/test-db";
import { requestAccessCodeHandler } from "@/server/auth/request-access-code-handler";
import { verifyAccessCodeHandler } from "@/server/auth/verify-access-code-handler";

// ---------- Datos de prueba (nunca los reales, C-013) ----------
const OWNER = "dueno@gmail.com";
const OTHER = "otra.persona@gmail.com";
const SECRET = "test-hash-secret-not-a-real-secret-0000";
const SECOND = 1_000;
const MINUTE = 60_000;
const DAY = 86_400_000;
const LOCK_MS = 900_000;
const CODE = "583927";
const NEW_CODE = "222222";
const WRONG = "000001";

const T = new Date("2027-03-01T15:00:00.000Z");
const plus = (date: Date, ms: number) => new Date(date.getTime() + ms);
/** Momento de los 4 primeros equivocados y momento del 5.º ("B" en F-004). */
const EARLY = plus(T, MINUTE);
const B = plus(T, 2 * MINUTE);

type TestDb = Awaited<ReturnType<typeof createTestDb>>["db"];
let db: TestDb;

beforeAll(async () => {
  db = (await createTestDb()).db;
});

async function hasLockoutTable(): Promise<boolean> {
  const found = (await db.execute(sql`select to_regclass('login_lockout') is not null as found`)) as unknown as {
    rows: { found: boolean }[];
  };
  return found.rows[0].found;
}

async function cleanDb(): Promise<void> {
  await db.delete(accessCodes);
  await db.delete(sessions);
  await db.execute(sql`delete from access_code_requests`);
  if (await hasLockoutTable()) await db.execute(sql`delete from login_lockout`);
}

const hmac = (value: string) => createHmac("sha256", SECRET).update(value).digest("hex");
const readCodes = () => db.select().from(accessCodes).orderBy(accessCodes.id);
const readSessions = () => db.select().from(sessions).orderBy(sessions.id);

// ---------- El bloqueo guardado (plan §5.5) ----------
type Lockout = { failed: number; lockedUntil: string | null };

/** Sin fila = conteo 0 y sin bloqueo. Con fila, debe ser una sola y con id = 1. */
async function readLockout(): Promise<Lockout | string> {
  if (!(await hasLockoutTable())) return "sin tabla login_lockout (plan §5.5)";
  const found = (await db.execute(sql`
    select id, failed_attempts as failed, (extract(epoch from locked_until) * 1000)::float8 as until
    from login_lockout order by id
  `)) as unknown as { rows: { id: number; failed: number; until: number | null }[] };
  if (found.rows.length === 0) return { failed: 0, lockedUntil: null };
  if (found.rows.length !== 1 || found.rows[0].id !== 1) return `filas inesperadas: ${JSON.stringify(found.rows)}`;
  const { failed, until } = found.rows[0];
  return { failed, lockedUntil: until === null ? null : new Date(Math.round(until)).toISOString() };
}

const counted = (failed: number): Lockout => ({ failed, lockedUntil: null });
const lockedFrom = (fifth: Date): Lockout => ({ failed: 5, lockedUntil: plus(fifth, LOCK_MS).toISOString() });

async function expectLockout(expected: Lockout, why: string): Promise<void> {
  expect(await readLockout(), why).toStrictEqual(expected);
}

// ---------- Pedir y escribir el código ----------
async function requestCode(now: Date, options: { email?: string; code?: string } = {}) {
  const sent: unknown[] = [];
  const response = await requestAccessCodeHandler(
    new Request("https://shortapp.test/api/login/code", {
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
      },
      now: () => new Date(now),
      generateCode: () => options.code ?? CODE,
    },
  );
  return { status: response.status, body: (await response.json()) as unknown, mails: sent.length };
}

/** Base limpia con un código pendiente conocido, pedido en `now` por el flujo real. */
async function startWithPendingCode(now: Date = T): Promise<void> {
  await cleanDb();
  expect((await requestCode(now)).status, "preparación: el pedido del código se acepta").toBe(200);
}

type VerifyOptions = {
  now: Date;
  code?: unknown;
  rawBody?: string;
  /** `null` = sin encabezado Content-Type. Por defecto application/json. */
  contentType?: string | null;
  /** Encabezados de más, para distinguir navegadores. */
  browser?: Record<string, string>;
};

async function verify(options: VerifyOptions) {
  const raw = options.rawBody ?? JSON.stringify({ code: options.code });
  const contentType = options.contentType === undefined ? "application/json" : options.contentType;
  const request = new Request("https://shortapp.test/api/login/verify", {
    method: "POST",
    headers: { ...(contentType === null ? {} : { "Content-Type": contentType }), ...options.browser },
    // L-055: sin Content-Type el cuerpo va como bytes.
    body: contentType === null ? new TextEncoder().encode(raw) : raw,
  });
  if (contentType === null) expect(request.headers.get("content-type"), "la petición va sin Content-Type").toBeNull();
  const response = await verifyAccessCodeHandler(request, { db, hashSecret: SECRET, now: () => new Date(options.now) });
  const text = await response.text();
  return {
    status: response.status,
    body: JSON.parse(text) as unknown,
    cacheControl: response.headers.get("cache-control"),
    json: /^application\/json\b/i.test(response.headers.get("content-type") ?? ""),
    cookies: response.headers.getSetCookie(),
  };
}

const rejection = (status: number, error: string) => ({
  status,
  body: { error },
  cacheControl: "no-store",
  json: true,
  cookies: [] as string[],
});

/** Rechazo: respuesta exacta, sin cookie, ninguna sesión nueva y ningún código cambiado. */
async function expectRejected(options: VerifyOptions, status: number, error: string, why: string): Promise<void> {
  const codes = await readCodes();
  const opened = await readSessions();
  expect(await verify(options), why).toStrictEqual(rejection(status, error));
  expect(await readSessions(), `${why}: no se abre sesión`).toStrictEqual(opened);
  expect(await readCodes(), `${why}: los códigos no cambian`).toStrictEqual(codes);
}

const expectWrong = (now: Date, why = "equivocado: 400 INVALID_CODE", code: string = WRONG) =>
  expectRejected({ now, code }, 400, "INVALID_CODE", why);

const expectLocked = (options: VerifyOptions, why: string) => expectRejected(options, 429, "LOGIN_LOCKED", why);

async function wrongTimes(times: number, now: Date): Promise<void> {
  for (let i = 1; i <= times; i += 1) await expectWrong(now, `equivocado n.º ${i}: 400 INVALID_CODE`);
}

/** 4 equivocados y el 5.º en `fifth`, que ya responde el bloqueo (plan §5.4). */
async function lockAt(fifth: Date): Promise<void> {
  await wrongTimes(4, plus(fifth, -SECOND));
  await expectLocked({ now: fifth, code: WRONG }, "el 5.º equivocado: 429 LOGIN_LOCKED (CA-36)");
}

async function expectSignedIn(now: Date, why: string, code: string = CODE): Promise<void> {
  const opened = await readSessions();
  const result = await verify({ now, code });
  expect({ status: result.status, body: result.body, cookies: result.cookies.length }, why).toStrictEqual({
    status: 200,
    body: { status: "SIGNED_IN" },
    cookies: 1,
  });
  expect((await readSessions()).length, `${why}: 1 sesión nueva`).toBe(opened.length + 1);
  expect(
    (await readCodes()).find((row) => row.codeHash === hmac(code))?.usedAt,
    `${why}: ese código queda usado`,
  ).toStrictEqual(now);
}

const INVALID_FORMS = ["", "12345", "1234567", "12a456", "123 456", String.fromCharCode(0xff11, 0xff12, 0xff13, 0xff14, 0xff15, 0xff16)];

describe("Bloqueo tras 5 códigos equivocados (plan VS-002 §3 P-9, §5.1, §5.4, §5.5)", () => {
  // ---------- TC-083: el conteo ----------
  it("TC-083 — un equivocado con un código pendiente: 400 INVALID_CODE y el conteo pasa de 0 a 1 (A-008)", async () => {
    await startWithPendingCode();
    await expectLockout(counted(0), "antes de escribir nada, el conteo está en 0");
    await expectWrong(EARLY);
    await expectLockout(counted(1), "el conteo pasa de 0 a 1");
  });

  it("TC-083 — del 1.º al 4.º equivocado el conteo sube de 1 en 1 y no hay bloqueo (A-008)", async () => {
    await startWithPendingCode();
    for (const n of [1, 2, 3, 4]) {
      await expectWrong(EARLY, `equivocado n.º ${n}: todavía 400 INVALID_CODE`);
      await expectLockout(counted(n), `conteo ${n}, sin bloqueo`);
    }
    await expectSignedIn(B, "con 4 equivocados el pendiente todavía entra");
  });

  // ---------- TC-085: todo lo que CA-32 llama "código no válido" cuenta ----------
  it("TC-085 — tras pedir con otro correo (sin pendiente), 123456: 400 INVALID_CODE y cuenta como intento (C-011)", async () => {
    await cleanDb();
    expect((await requestCode(T, { email: OTHER })).status, "preparación: pedido neutro").toBe(200);
    await expectWrong(EARLY, "sin código pendiente: 400 INVALID_CODE", "123456");
    await expectLockout(counted(1), "cuenta como intento");
  });

  it("TC-085 — tras pedir con otro correo, el 5.º intento bloquea igual (A-008)", async () => {
    await cleanDb();
    expect((await requestCode(T, { email: OTHER })).status, "preparación: pedido neutro").toBe(200);
    await lockAt(B);
    await expectLockout(lockedFrom(B), "bloqueado 15 minutos desde el 5.º");
  });

  it("TC-085 — sin haber pedido ningún código, escribir uno cuenta como intento (CA-32)", async () => {
    await cleanDb();
    await expectWrong(EARLY, "sin ningún pedido: 400 INVALID_CODE", "123456");
    await expectLockout(counted(1), "cuenta como intento");
  });

  it("TC-085 — un código ya usado cuenta como intento (CA-32)", async () => {
    await startWithPendingCode();
    await expectSignedIn(EARLY, "preparación: entra");
    await expectWrong(B, "ya usado: 400 INVALID_CODE", CODE);
    await expectLockout(counted(1), "cuenta como intento");
  });

  it("TC-085 — un código anterior a otro más nuevo cuenta como intento (C-016)", async () => {
    await startWithPendingCode();
    expect((await requestCode(B, { code: NEW_CODE })).status, "preparación: pide otro").toBe(200);
    await expectWrong(plus(B, SECOND), "anulado: 400 INVALID_CODE", CODE);
    await expectLockout(counted(1), "cuenta como intento");
  });

  it("TC-085 — un código vencido (a los 10 minutos exactos) cuenta como intento (A-006)", async () => {
    await startWithPendingCode();
    await expectWrong(plus(T, 10 * MINUTE), "vencido: 400 INVALID_CODE", CODE);
    await expectLockout(counted(1), "cuenta como intento");
  });

  it("TC-085 — 5 veces un código vencido: la 5.ª responde 429 LOGIN_LOCKED (A-008)", async () => {
    await startWithPendingCode();
    const late = plus(T, 11 * MINUTE);
    for (let i = 0; i < 4; i += 1) await expectWrong(late, "vencido: 400 INVALID_CODE", CODE);
    await expectLocked({ now: late, code: CODE }, "la 5.ª bloquea (CA-36)");
  });

  // ---------- TC-087: la forma inválida no cuenta ----------
  it("TC-087 — después de las 6 formas inválidas y de un code que no es texto, el conteo sigue en 0 (A-008)", async () => {
    await startWithPendingCode();
    for (const code of [...INVALID_FORMS, 123456, null]) {
      await expectRejected({ now: EARLY, code }, 400, "INVALID_CODE_FORMAT", `forma inválida ${JSON.stringify(code)}`);
    }
    await expectLockout(counted(0), "el conteo sigue en 0");
    await expectSignedIn(B, "el código pendiente abre sesión");
  });

  it("TC-087 — con 4 equivocados, las formas inválidas no bloquean ni reinician: bloquea el siguiente equivocado (A-008)", async () => {
    await startWithPendingCode();
    await wrongTimes(4, EARLY);
    for (const code of INVALID_FORMS) {
      await expectRejected({ now: EARLY, code }, 400, "INVALID_CODE_FORMAT", `forma inválida ${JSON.stringify(code)}`);
    }
    await expectLocked({ now: B, code: WRONG }, "el 5.º equivocado bloquea (CA-36)");
    await expectLockout(lockedFrom(B), "el bloqueo cuenta desde ese 5.º equivocado, no desde una forma inválida");
  });

  // ---------- TC-088: entrar reinicia el conteo ----------
  it("TC-088 — 4 equivocados y el pendiente entra; 4 más con un código nuevo: sin bloqueo y entra (A-008)", async () => {
    await startWithPendingCode();
    await wrongTimes(4, EARLY);
    await expectSignedIn(B, "con 4 equivocados contados, el pendiente abre sesión (CA-36)");
    await expectLockout(counted(0), "al entrar el conteo vuelve a 0");
    const again = plus(T, 3 * MINUTE);
    expect((await requestCode(again, { code: NEW_CODE })).status, "preparación: código nuevo").toBe(200);
    await wrongTimes(4, plus(again, SECOND));
    await expectSignedIn(plus(again, 2 * SECOND), "sin bloqueo: el código nuevo abre sesión", NEW_CODE);
    await expectLockout(counted(0), "y el conteo vuelve a 0 otra vez");
  });

  it("TC-088 — después de entrar hacen falta otra vez 5 equivocados: el 5.º bloquea (A-008)", async () => {
    await startWithPendingCode();
    await wrongTimes(4, EARLY);
    await expectSignedIn(B, "preparación: entra");
    const fifth = plus(T, 3 * MINUTE);
    await lockAt(fifth);
    await expectLockout(lockedFrom(fifth), "bloqueado desde el 5.º de la segunda ronda");
  });

  // ---------- TC-089: el bloqueo y su reloj ----------
  it("TC-089 — 5.º en B; B + 1 min bloqueado; B + 10 min se pide otro; B + 14 min 59 s bloqueado; B + 15 min entra (A-008, C-020)", async () => {
    await startWithPendingCode();
    await lockAt(B);
    await expectLockout(lockedFrom(B), "locked_until = B + 15 minutos exactos");
    await expectLocked({ now: plus(B, MINUTE), code: CODE }, "B + 1 min: ni el pendiente entra");
    const asked = await requestCode(plus(B, 10 * MINUTE), { code: NEW_CODE });
    expect(asked, "bloqueado, el pedido de un código nuevo se acepta (CA-36)").toStrictEqual({
      status: 200,
      body: { email: OWNER },
      mails: 1,
    });
    await expectLocked({ now: plus(B, LOCK_MS - SECOND), code: NEW_CODE }, "B + 14 min 59 s: bloqueado");
    await expectSignedIn(plus(B, LOCK_MS), "B + 15 min exactos: entra", NEW_CODE);
    await expectLockout(counted(0), "conteo 0 y sin bloqueo");
  });

  it("TC-089 — borde: en B + 15 min − 1 ms sigue bloqueado y 1 ms después entra (A-008)", async () => {
    await startWithPendingCode();
    await lockAt(B);
    const asked = plus(B, 10 * MINUTE);
    await requestCode(asked, { code: NEW_CODE });
    await expectLocked({ now: plus(B, LOCK_MS - 1), code: NEW_CODE }, "1 ms antes: bloqueado");
    await expectSignedIn(plus(B, LOCK_MS), "en B + 15 min exactos: entra", NEW_CODE);
  });

  it("TC-089 — escribir durante el bloqueo no lo alarga ni suma (plan §5.1: no cuenta)", async () => {
    await startWithPendingCode();
    await lockAt(B);
    for (const after of [SECOND, 5 * MINUTE, LOCK_MS - SECOND]) {
      await expectLocked({ now: plus(B, after), code: WRONG }, "equivocado durante el bloqueo: 429");
      await expectLockout(lockedFrom(B), "el bloqueo y el conteo no cambian");
    }
    const asked = plus(B, 10 * MINUTE);
    await requestCode(asked, { code: NEW_CODE });
    await expectSignedIn(plus(B, LOCK_MS), "termina a la hora que fijó el 5.º", NEW_CODE);
  });

  it("TC-089 — los equivocados cuentan aunque pasen días y el bloqueo corre desde el 5.º, no desde el 1.º (A-008)", async () => {
    await cleanDb();
    for (const days of [4, 3, 2, 1]) await expectWrong(plus(T, -days * DAY), `equivocado de hace ${days} días`);
    expect((await requestCode(T)).status, "preparación: código pendiente").toBe(200);
    await expectLocked({ now: B, code: WRONG }, "el 5.º, días después del 1.º, bloquea");
    await expectLockout(lockedFrom(B), "15 minutos desde el 5.º");
    await expectLocked({ now: plus(B, MINUTE), code: CODE }, "el pendiente tampoco entra");
  });

  it("TC-089 — bloqueado, el pedido sigue las reglas de F-003: otro al segundo da la espera, y pedir no quita el bloqueo (C-020)", async () => {
    await startWithPendingCode();
    await lockAt(B);
    const asked = plus(B, 2 * MINUTE);
    expect(await requestCode(asked, { code: NEW_CODE }), "se acepta").toMatchObject({ status: 200, mails: 1 });
    expect(await requestCode(plus(asked, SECOND), { code: "333333" }), "al segundo: espera de un minuto").toStrictEqual({
      status: 429,
      body: { error: "CODE_REQUEST_TOO_SOON" },
      mails: 0,
    });
    expect(await requestCode(plus(asked, MINUTE), { email: OTHER }), "otro correo: respuesta neutra").toStrictEqual({
      status: 200,
      body: { email: OTHER },
      mails: 0,
    });
    await expectLockout(lockedFrom(B), "pedir códigos no cambia el bloqueo");
    await expectLocked({ now: plus(asked, MINUTE + SECOND), code: NEW_CODE }, "sigue bloqueado");
  });

  it("TC-089 — pedir un código nuevo no reinicia el conteo: tras 4 equivocados y otro pedido, 1 más bloquea (A-008)", async () => {
    await startWithPendingCode();
    await wrongTimes(4, EARLY);
    expect((await requestCode(B, { code: NEW_CODE })).status, "preparación: pide otro").toBe(200);
    await expectLocked({ now: plus(B, SECOND), code: WRONG }, "es el 5.º en total");
  });

  it("TC-089 — 4 equivocados a la vez después de 1: no se pierde ninguno y queda bloqueado (plan §5.1: suma en la base)", async () => {
    await startWithPendingCode();
    await expectWrong(EARLY);
    const results = await Promise.all([1, 2, 3, 4].map(() => verify({ now: B, code: WRONG })));
    expect(results.map((r) => r.status).sort(), "tres 400 y un 429").toStrictEqual([400, 400, 400, 429]);
    await expectLockout(lockedFrom(B), "5 contados");
    await expectLocked({ now: plus(B, SECOND), code: CODE }, "el pendiente no entra");
  });

  // ---------- TC-090: en total ----------
  it("TC-090 — 3 equivocados tras pedir con el autorizado en un navegador y 2 tras pedir con otro correo en otro: bloqueo (A-008, C-011)", async () => {
    const first = { "User-Agent": "Browser-A", "X-Forwarded-For": "203.0.113.10" };
    const second = { "User-Agent": "Browser-B", "X-Forwarded-For": "198.51.100.20" };
    await startWithPendingCode();
    for (let i = 0; i < 3; i += 1) {
      await expectRejected({ now: EARLY, code: WRONG, browser: first }, 400, "INVALID_CODE", "navegador A");
    }
    expect((await requestCode(B, { email: OTHER })).status, "preparación: pedido con otro correo").toBe(200);
    await expectRejected({ now: B, code: "123456", browser: second }, 400, "INVALID_CODE", "navegador B, 4.º en total");
    await expectLocked({ now: B, code: "123456", browser: second }, "navegador B, 5.º en total: bloqueo");
    await expectLocked({ now: plus(B, SECOND), code: CODE, browser: first }, "el pendiente del autorizado, en A");
    await expectLocked(
      { now: plus(B, SECOND), code: CODE, browser: { "User-Agent": "Browser-C" } },
      "y en un tercer navegador",
    );
  });

  // ---------- TC-099: el cuerpo rechazado no cuenta ----------
  const BAD_BODIES: [string, Omit<VerifyOptions, "now">][] = [
    ["el pendiente como texto plano", { code: CODE, contentType: "text/plain" }],
    ["el pendiente sin Content-Type", { code: CODE, contentType: null }],
    ["un equivocado como texto plano", { code: WRONG, contentType: "text/plain" }],
    ["un equivocado sin Content-Type", { code: WRONG, contentType: null }],
    ["JSON cortado", { rawBody: `{"code":"${WRONG}"` }],
  ];

  it("TC-099 — con 4 equivocados, los cuerpos rechazados no cambian el conteo y el pendiente abre sesión (C-011)", async () => {
    await startWithPendingCode();
    await wrongTimes(4, EARLY);
    for (const [name, options] of BAD_BODIES) {
      await expectRejected({ ...options, now: EARLY }, 400, "INVALID_BODY", name);
    }
    await expectLockout(counted(4), "el conteo no cambia");
    await expectSignedIn(B, "el código pendiente abre sesión");
  });

  it("TC-099 — tras los cuerpos rechazados, el bloqueo llega con el 5.º equivocado de verdad (A-008)", async () => {
    await startWithPendingCode();
    await wrongTimes(4, EARLY);
    for (const [name, options] of BAD_BODIES) {
      await expectRejected({ ...options, now: EARLY }, 400, "INVALID_BODY", name);
    }
    await expectLocked({ now: B, code: WRONG }, "el 5.º equivocado");
    await expectLockout(lockedFrom(B), "bloqueo desde ese momento");
  });

  it("TC-099 — bloqueado, un cuerpo rechazado sigue dando INVALID_BODY y no cambia el bloqueo (orden de §5.4)", async () => {
    await startWithPendingCode();
    await lockAt(B);
    for (const [name, options] of BAD_BODIES) {
      await expectRejected({ ...options, now: plus(B, MINUTE) }, 400, "INVALID_BODY", name);
    }
    await expectLockout(lockedFrom(B), "el bloqueo no cambia");
  });

  // ---------- TC-101: terminar el bloqueo reinicia el conteo ----------
  it("TC-101 — bloqueo en B; en B + 15 min se pide otro y 4 equivocados no bloquean: el pendiente entra (A-008)", async () => {
    await startWithPendingCode();
    await lockAt(B);
    const after = plus(B, LOCK_MS);
    expect((await requestCode(after, { code: NEW_CODE })).status, "preparación: código nuevo").toBe(200);
    await wrongTimes(4, plus(after, SECOND));
    await expectLockout(counted(4), "el conteo volvió a 0 al terminar el bloqueo: van 4");
    await expectSignedIn(plus(after, 2 * SECOND), "el pendiente abre sesión", NEW_CODE);
  });

  it("TC-101 — en B + 15 min exactos un equivocado es el 1.º: 400 INVALID_CODE y conteo 1 (A-008)", async () => {
    await startWithPendingCode();
    await lockAt(B);
    await expectWrong(plus(B, LOCK_MS), "el bloqueo ya terminó");
    await expectLockout(counted(1), "conteo 1 y sin bloqueo");
  });

  it("TC-101 — terminado un bloqueo, otros 5 equivocados bloquean otra vez 15 minutos desde el nuevo 5.º (A-008)", async () => {
    await startWithPendingCode();
    await lockAt(B);
    const next = plus(B, LOCK_MS + 5 * MINUTE);
    await lockAt(next);
    await expectLockout(lockedFrom(next), "bloqueo nuevo");
  });
});
