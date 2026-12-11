// Casos de aceptación de "Pedir un código" (VS-002, lote 3, paso P-3), contra requestAccessCodeHandler.
// Van como lista que recibe la función a probar (L-029); request-code.test.ts solo la recorre.
// Contrato (lo único que se usa): plan VS-002 §3 P-3, §5.1, §5.2, §5.4 (POST /api/login/code), §5.5 y §6.3;
// F-003 CA-19 a CA-23, CA-26, CA-27 y CA-43. TC del paso: TC-059, TC-060, TC-062 a TC-066 (de TC-065, solo los
// formatos), TC-073, TC-074 y TC-104 (sin la parte de pantalla, que es de P-4).
// Los límites de envío son de P-5: aquí no se prueban. Para que sigan en verde cuando existan, cada escenario usa
// un día distinto del reloj (newDay) y, dentro de un escenario, los pedidos van separados 2 minutos.
import { createHmac } from "node:crypto";
import { sql } from "drizzle-orm";
import { expect } from "vitest";
import { accessCodes, sessions } from "@/db/schema";
import { createTestDb } from "@/db/test-db";

export type TestDb = Awaited<ReturnType<typeof createTestDb>>["db"];

export type Message = { to: string; subject: string; text: string };
type Sender = (message: Message) => Promise<void>;

/** Firma de requestAccessCodeHandler (plan §5.1). */
export type RequestAccessCodeHandler = (
  request: Request,
  deps: {
    db: TestDb;
    authorizedEmail: string | undefined;
    hashSecret: string | undefined;
    sendEmail: Sender;
    now?: () => Date;
    generateCode?: () => string;
  },
) => Promise<Response>;

export type Fns = { requestAccessCodeHandler: RequestAccessCodeHandler };
export type Case = { name: string; run: (fns: Fns) => Promise<void> };

// ---------- Datos de prueba (nunca los reales, C-013) ----------
const OWNER = "dueno@gmail.com";
const OTHER = "otra.persona@gmail.com";
const SECRET = "test-hash-secret-not-a-real-secret-0000";
const URL_CODE = "https://shortapp.test/api/login/code";
const MINUTE = 60_000;
const TEN_MINUTES = 600_000;

const TAB = String.fromCharCode(0x0009);
const LF = String.fromCharCode(0x000a);
const CR = String.fromCharCode(0x000d);
const NBSP = String.fromCharCode(0x00a0);
const N_TILDE = String.fromCharCode(0x00f1); // ñ
const E_ACUTE = String.fromCharCode(0x00e9); // é
const A_ACUTE = String.fromCharCode(0x00e1); // á
const O_ACUTE = String.fromCharCode(0x00f3); // ó

// Textos del correo (plan §6.3), letra por letra.
const SUBJECT = `Su c${O_ACUTE}digo de acceso a ShortApp`;
const bodyWith = (code: string) =>
  `Su c${O_ACUTE}digo de acceso a ShortApp es:\n\n${code}\n\n` +
  `Vence en 10 minutos y sirve una sola vez. Si usted no lo pidi${O_ACUTE}, ignore este correo.`;

// ---------- Reloj ----------
const BASE = Date.parse("2027-03-01T15:00:00.000Z");
let days = 0;
function newDay(): Date {
  days += 1;
  return new Date(BASE + days * 86_400_000);
}
const plus = (date: Date, ms: number) => new Date(date.getTime() + ms);

// ---------- Base de pruebas: una por archivo (L-028), creada en beforeAll (L-059) ----------
let sharedDb: TestDb | null = null;
const spareDbs: Awaited<ReturnType<typeof createTestDb>>[] = [];

// Una base por hook: las tres juntas pasaban el hookTimeout de 60 s con la suite completa (L-059).
export async function prepareSharedDb(): Promise<void> {
  sharedDb = (await createTestDb()).db;
}

export async function prepareSpareDb(): Promise<void> {
  spareDbs.push(await createTestDb());
}

async function withDb(fn: (db: TestDb) => Promise<void>): Promise<void> {
  if (!sharedDb) throw new Error("falta prepareSharedDb en beforeAll");
  await sharedDb.delete(accessCodes);
  await sharedDb.delete(sessions);
  await fn(sharedDb);
}

function ownDb() {
  const own = spareDbs.pop();
  if (!own) throw new Error("no quedan bases propias: agregue otro beforeAll(prepareSpareDb)");
  return own;
}

// ---------- Envío falso ----------
/** Guarda cada intento de envío; con `fails`, además rechaza (servicio de correo caído). */
function outbox(options: { fails?: boolean } = {}) {
  const sent: Message[] = [];
  const send: Sender = async (message) => {
    // La espera hace que un manejador que no aguarda el envío no pueda ver la falla.
    await new Promise((resolve) => setTimeout(resolve, 5));
    sent.push({ ...message });
    if (options.fails) throw new Error("EMAIL_SEND_FAILED");
  };
  return { sent, send };
}

// ---------- Llamada ----------
type Options = {
  db: TestDb;
  box: ReturnType<typeof outbox>;
  now?: Date;
  /** Cuerpo JSON. */
  body?: unknown;
  /** Cuerpo crudo; si se da, `body` se ignora. */
  rawBody?: string;
  /** `null` = sin encabezado Content-Type. Por defecto application/json. */
  contentType?: string | null;
  authorizedEmail?: string | undefined;
  hashSecret?: string | undefined;
  code?: string;
};

type Result = { status: number; headers: Record<string, string>; text: string };

async function ask(fns: Fns, options: Options): Promise<Result> {
  const raw = options.rawBody ?? JSON.stringify(options.body);
  const contentType = options.contentType === undefined ? "application/json" : options.contentType;
  const headers: Record<string, string> = contentType === null ? {} : { "Content-Type": contentType };
  // L-055: con cuerpo de texto, Request agrega text/plain solo; sin Content-Type el cuerpo va como bytes.
  const request = new Request(URL_CODE, {
    method: "POST",
    headers,
    body: contentType === null ? new TextEncoder().encode(raw) : raw,
  });
  if (contentType === null) expect(request.headers.get("content-type"), "la petición va sin Content-Type").toBeNull();
  const now = options.now;
  const response = await fns.requestAccessCodeHandler(request, {
    db: options.db,
    authorizedEmail: "authorizedEmail" in options ? options.authorizedEmail : OWNER,
    hashSecret: "hashSecret" in options ? options.hashSecret : SECRET,
    sendEmail: options.box.send,
    ...(now ? { now: () => new Date(now) } : {}),
    ...(options.code ? { generateCode: () => options.code as string } : {}),
  });
  return { status: response.status, headers: Object.fromEntries(response.headers), text: await response.text() };
}

// ---------- Comprobaciones ----------
function parse(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return `<<no es JSON: ${text.slice(0, 80)}>>`;
  }
}

/** Código HTTP, cuerpo exacto y encabezados JSON + no-store (plan §5.4). */
function expectResponse(result: Result, status: number, body: unknown): void {
  expect(result.status, "código HTTP (plan §5.4)").toBe(status);
  expect(parse(result.text), "cuerpo exacto (plan §5.4)").toStrictEqual(body);
  expect(result.headers["content-type"] ?? "", "Content-Type JSON (plan §5.4)").toMatch(/^application\/json\b/i);
  expect(result.headers["cache-control"], "Cache-Control: no-store (plan §5.4)").toBe("no-store");
}

const readCodes = (db: TestDb) => db.select().from(accessCodes).orderBy(accessCodes.id);

const hmac = (value: string) => createHmac("sha256", SECRET).update(value).digest("hex");

/** Fila de access_codes tal como debe quedar un código recién creado (plan §5.1, §5.5). */
const pendingRow = (code: string, now: Date) => ({
  id: expect.any(Number),
  codeHash: hmac(code),
  createdAt: now,
  expiresAt: plus(now, TEN_MINUTES),
  usedAt: null,
  voidedAt: null,
});

async function expectNothingStored(db: TestDb, box: ReturnType<typeof outbox>): Promise<void> {
  expect(await readCodes(db), "no se guardó ningún código (plan §5.4)").toStrictEqual([]);
  expect(box.sent, "no se envió ningún correo (plan §5.4)").toStrictEqual([]);
}

/**
 * Para los rechazos que no guardan "nada" (plan §5.4): con un código pendiente ya sembrado, la tabla queda igual
 * (ni una fila más, ni el pendiente anulado) y no sale ningún correo.
 */
async function withSeededCode(fn: (db: TestDb, box: ReturnType<typeof outbox>, now: Date) => Promise<void>) {
  await withDb(async (db) => {
    const now = newDay();
    await db.insert(accessCodes).values({
      codeHash: hmac("111111"),
      createdAt: now,
      expiresAt: plus(now, TEN_MINUTES),
    });
    const before = await readCodes(db);
    expect(before.length, "preparación: un código pendiente").toBe(1);
    const box = outbox();
    await fn(db, box, plus(now, 2 * MINUTE));
    expect(await readCodes(db), "los códigos guardados no cambian (plan §5.4)").toStrictEqual(before);
    expect(box.sent, "no se envió ningún correo (plan §5.4)").toStrictEqual([]);
    expect(await db.select().from(sessions), "no se abrió ninguna sesión").toStrictEqual([]);
  });
}

/** Aceptado con el autorizado: 200, 1 correo exacto al autorizado y 1 código pendiente con su huella. */
async function expectOwnerAccepted(
  fns: Fns,
  typed: string,
  shown: string,
  options: { authorizedEmail?: string; to?: string } = {},
): Promise<void> {
  await withDb(async (db) => {
    const box = outbox();
    const now = newDay();
    const result = await ask(fns, {
      db,
      box,
      now,
      body: { email: typed },
      code: "583927",
      authorizedEmail: options.authorizedEmail ?? OWNER,
    });
    expectResponse(result, 200, { email: shown });
    expect(box.sent, "exactamente un correo, al autorizado (plan §5.4, §6.3)").toStrictEqual([
      { to: options.to ?? OWNER, subject: SUBJECT, text: bodyWith("583927") },
    ]);
    expect(await readCodes(db), "un código pendiente (CA-19)").toStrictEqual([pendingRow("583927", now)]);
  });
}

/** Aceptado con otro correo: 200 neutro, 0 códigos y 0 correos. */
async function expectNeutral(fns: Fns, typed: string, shown = typed): Promise<void> {
  await withDb(async (db) => {
    const box = outbox();
    const result = await ask(fns, { db, box, now: newDay(), body: { email: typed } });
    expectResponse(result, 200, { email: shown });
    await expectNothingStored(db, box);
  });
}

async function expectInvalidEmail(fns: Fns, body: unknown): Promise<void> {
  await withSeededCode(async (db, box, now) => {
    const result = await ask(fns, { db, box, now, body });
    expectResponse(result, 400, { error: "INVALID_EMAIL" });
  });
}

/** Dirección de formato válido, distinta de la autorizada, de exactamente `length` caracteres (L-035). */
function emailOfLength(length: number): string {
  const domain = "@example.com";
  const email = "a".repeat(length - domain.length) + domain;
  if (email.length !== length) throw new Error(`emailOfLength(${length}) armó ${email.length}`);
  return email;
}

/** Todas las filas de todas las tablas de la app, convertidas a texto (menos el registro de migraciones). */
export async function dumpDatabase(db: TestDb): Promise<{ tables: string[]; text: string }> {
  type Rows<T> = { rows: T[] };
  const found = (await db.execute(sql`
    select table_schema as schema, table_name as name from information_schema.tables
    where table_type = 'BASE TABLE' and table_schema not in ('pg_catalog', 'information_schema', 'drizzle')
  `)) as unknown as Rows<{ schema: string; name: string }>;
  let text = "";
  for (const table of found.rows) {
    const content = (await db.execute(
      sql`select t::text as line from ${sql.identifier(table.schema)}.${sql.identifier(table.name)} as t`,
    )) as unknown as Rows<{ line: string }>;
    text += content.rows.map((row) => row.line).join("\n") + "\n";
  }
  return { tables: found.rows.map((table) => table.name), text };
}

// ---------- Casos ----------
const INVALID_FORMATS: [string, string][] = [
  ["vacío", ""],
  ["tres espacios", "   "],
  ["sin arroba", "duenogmail.com"],
  ["dos arrobas juntas", "dueno@@gmail.com"],
  ["dos arrobas separadas", "a@b@gmail.com"],
  ["nada antes de la arroba", "@gmail.com"],
  ["dominio sin punto", "dueno@gmail"],
  ["nada después de la arroba", "dueno@"],
  ["espacio en medio", "due no@gmail.com"],
  ["eñe antes de la arroba", `due${N_TILDE}o@gmail.com`],
  ["tilde antes de la arroba", `jos${E_ACUTE}@gmail.com`],
  ["tilde en el dominio", `dueno@gm${A_ACUTE}il.com`],
  ["comillas", '"dueno"@gmail.com'],
  ["signos < >", "<dueno>@gmail.com"],
  ["signo > al final", "dueno@gmail.com>"],
  ["guion bajo en el dominio", "dueno@g_mail.com"],
  ["signo + en el dominio", "dueno@g+mail.com"],
  ["salto de línea al final", `dueno@gmail.com${LF}`],
  ["retorno y salto al final", `dueno@gmail.com${CR}${LF}`],
  ["espacio duro al inicio", `${NBSP}dueno@gmail.com`],
];

const NOT_TEXT: [string, unknown][] = [
  ["falta email", {}],
  ["número", { email: 5 }],
  ["null", { email: null }],
  ["verdadero", { email: true }],
  ["lista con el autorizado", { email: [OWNER] }],
  ["objeto", { email: { value: OWNER } }],
];

export const requestCodeCases: Case[] = [
  // ---------- TC-059 ----------
  {
    name: "TC-059 — autorizado: 200, 1 correo exacto y 1 código pendiente de 6 dígitos que vence en 10 minutos (C-011)",
    run: (fns) =>
      withDb(async (db) => {
        const box = outbox();
        const now = newDay();
        const result = await ask(fns, { db, box, now, body: { email: OWNER } });
        expectResponse(result, 200, { email: OWNER });
        expect(box.sent.length, "exactamente un correo (CA-19)").toBe(1);
        const lines = box.sent[0].text.split("\n").filter((line) => /^[0-9]{6}$/.test(line));
        expect(lines.length, "el código va solo en su propia línea, 6 dígitos (§6.3, A-005)").toBe(1);
        expect(box.sent[0], "mensaje exacto (§6.3)").toStrictEqual({
          to: OWNER,
          subject: SUBJECT,
          text: bodyWith(lines[0]),
        });
        expect(await readCodes(db), "un código pendiente, vence a los 10 min exactos (A-006)").toStrictEqual([
          pendingRow(lines[0], now),
        ]);
      }),
  },
  {
    name: "TC-059 — un código que empieza por 0 llega y se guarda con sus 6 dígitos (A-005)",
    run: (fns) =>
      withDb(async (db) => {
        const box = outbox();
        const now = newDay();
        await ask(fns, { db, box, now, body: { email: OWNER }, code: "012345" });
        expect(box.sent, "el correo lleva 012345 (§6.3)").toStrictEqual([
          { to: OWNER, subject: SUBJECT, text: bodyWith("012345") },
        ]);
        expect(await readCodes(db), "huella de 012345").toStrictEqual([pendingRow("012345", now)]);
      }),
  },
  {
    name: "TC-059 — pedir otro código anula el pendiente: queda 1 solo pendiente (C-016)",
    run: (fns) =>
      withDb(async (db) => {
        const box = outbox();
        const first = newDay();
        const second = plus(first, 2 * MINUTE);
        await ask(fns, { db, box, now: first, body: { email: OWNER }, code: "111111" });
        const result = await ask(fns, { db, box, now: second, body: { email: OWNER }, code: "222222" });
        expectResponse(result, 200, { email: OWNER });
        expect(box.sent.map((message) => message.text), "dos correos, cada uno con su código").toStrictEqual([
          bodyWith("111111"),
          bodyWith("222222"),
        ]);
        expect(await readCodes(db), "el primero queda anulado y el segundo pendiente").toStrictEqual([
          { ...pendingRow("111111", first), voidedAt: second },
          pendingRow("222222", second),
        ]);
      }),
  },
  {
    name: "TC-059 — sin `now`, el código se fecha con la hora actual (plan §5.1)",
    run: async (fns) => {
      const { db, close } = ownDb();
      try {
        const box = outbox();
        const from = Date.now();
        const result = await ask(fns, { db, box, body: { email: OWNER } });
        const to = Date.now();
        expectResponse(result, 200, { email: OWNER });
        const rows = await readCodes(db);
        expect(rows.length, "un código guardado").toBe(1);
        const created = rows[0].createdAt.getTime();
        expect(created >= from && created <= to, `createdAt ${rows[0].createdAt.toISOString()} es de ahora`).toBe(true);
        expect(rows[0].expiresAt.getTime(), "vence 10 minutos después").toBe(created + TEN_MINUTES);
      } finally {
        await close();
      }
    },
  },

  // ---------- TC-060 ----------
  {
    name: "TC-060 — otro correo: 200 con la misma forma que el autorizado, 0 correos y 0 códigos (C-011)",
    run: (fns) =>
      withDb(async (db) => {
        const ownerBox = outbox();
        const owner = await ask(fns, { db, box: ownerBox, now: newDay(), body: { email: OWNER } });
        await db.delete(accessCodes);
        const box = outbox();
        const other = await ask(fns, { db, box, now: newDay(), body: { email: OTHER } });
        expectResponse(other, 200, { email: OTHER });
        expect(other.status, "mismo código HTTP").toBe(owner.status);
        const comparable = (headers: Record<string, string>) =>
          Object.entries(headers).filter(([name]) => name !== "content-length");
        expect(comparable(other.headers), "mismos encabezados (plan §5.4)").toStrictEqual(comparable(owner.headers));
        await expectNothingStored(db, box);
      }),
  },
  {
    name: "TC-060 — con el mismo texto escrito, autorizado o no, la respuesta es idéntica byte a byte (C-011)",
    run: (fns) =>
      withDb(async (db) => {
        const owner = await ask(fns, { db, box: outbox(), now: newDay(), body: { email: OWNER } });
        await db.delete(accessCodes);
        const box = outbox();
        const stranger = await ask(fns, {
          db,
          box,
          now: newDay(),
          body: { email: OWNER },
          authorizedEmail: "otro.dueno@gmail.com",
        });
        expect(owner.status, "autorizado: 200").toBe(200);
        expect(stranger, "mismo código, encabezados y cuerpo (plan §5.4)").toStrictEqual(owner);
        await expectNothingStored(db, box);
      }),
  },

  {
    name: "TC-060 — pedir con otro correo no anula el código pendiente del autorizado (C-011, plan §5.4)",
    run: (fns) =>
      withDb(async (db) => {
        const first = newDay();
        await ask(fns, { db, box: outbox(), now: first, body: { email: OWNER }, code: "111111" });
        const before = await readCodes(db);
        expect(before, "preparación: código del autorizado pendiente").toStrictEqual([pendingRow("111111", first)]);
        const box = outbox();
        const result = await ask(fns, { db, box, now: plus(first, 2 * MINUTE), body: { email: OTHER } });
        expectResponse(result, 200, { email: OTHER });
        expect(box.sent, "no se envió ningún correo").toStrictEqual([]);
        expect(await readCodes(db), "las filas quedan iguales: sigue pendiente, voided_at nulo").toStrictEqual(before);
      }),
  },

  // ---------- TC-062 ----------
  ...["DUENO@GMAIL.COM", "Dueno@Gmail.com"].map(
    (typed): Case => ({
      name: `TC-062 — ${typed} es el autorizado: 1 correo al autorizado y 1 código; la respuesta conserva las mayúsculas`,
      run: (fns) => expectOwnerAccepted(fns, typed, typed),
    }),
  ),
  {
    name: "TC-062 — autorizado configurado con mayúsculas y espacios: se reconoce y el correo va a él sin los espacios",
    run: (fns) =>
      expectOwnerAccepted(fns, OWNER, OWNER, { authorizedEmail: "  Dueno@Gmail.com ", to: "Dueno@Gmail.com" }),
  },

  // ---------- TC-063 ----------
  {
    name: "TC-063 — dos espacios al inicio y un tabulador al final: es el autorizado y la respuesta va sin ellos",
    run: (fns) => expectOwnerAccepted(fns, `  ${OWNER}${TAB}`, OWNER),
  },
  {
    name: "TC-063 — tabulador al inicio y dos espacios al final: igual",
    run: (fns) => expectOwnerAccepted(fns, `${TAB}${OWNER}  `, OWNER),
  },

  // ---------- TC-064 ----------
  ...[
    "due.no@gmail.com",
    "dueno+algo@gmail.com",
    "dueno@googlemail.com",
    "xdueno@gmail.com",
    "dueno@gmail.com.co",
    "dueno@gmail.co",
  ].map(
    (typed): Case => ({
      name: `TC-064 — ${typed} es otro correo: respuesta neutra, 0 correos y 0 códigos (C-011)`,
      run: (fns) => expectNeutral(fns, typed),
    }),
  ),

  // ---------- TC-065 (solo formatos; "no cuentan para el límite" es de P-5) ----------
  ...INVALID_FORMATS.map(
    ([label, email]): Case => ({
      name: `TC-065 — formato inválido (${label}): 400 INVALID_EMAIL y no se guarda ni envía nada`,
      run: (fns) => expectInvalidEmail(fns, { email }),
    }),
  ),
  ...NOT_TEXT.map(
    ([label, body]): Case => ({
      name: `TC-065 — email que no es texto (${label}): 400 INVALID_EMAIL y no se guarda ni envía nada`,
      run: (fns) => expectInvalidEmail(fns, body),
    }),
  ),
  ...["A.b_c%d+e-f9@gmail.com", "x@Sub-1.example.CO"].map(
    (typed): Case => ({
      name: `TC-065 — todos los caracteres permitidos (${typed}) son formato válido: respuesta neutra`,
      run: (fns) => expectNeutral(fns, typed),
    }),
  ),
  ...["null", "[]", "5", `"${OWNER}"`].map(
    (rawBody): Case => ({
      name: `TC-065 — cuerpo JSON que no es un objeto (${rawBody}): 400 INVALID_EMAIL y no se guarda ni envía nada`,
      run: (fns) =>
        withSeededCode(async (db, box, now) => {
          const result = await ask(fns, { db, box, now, rawBody });
          expectResponse(result, 400, { error: "INVALID_EMAIL" });
        }),
    }),
  ),

  // ---------- TC-066 ----------
  ...[253, 254].map(
    (length): Case => ({
      name: `TC-066 — correo de ${length} caracteres: respuesta neutra (A-011)`,
      run: (fns) => expectNeutral(fns, emailOfLength(length)),
    }),
  ),
  {
    name: "TC-066 — correo de 255 caracteres: 400 INVALID_EMAIL y no se guarda ni envía nada (A-011)",
    run: (fns) => expectInvalidEmail(fns, { email: emailOfLength(255) }),
  },
  {
    name: "TC-066 — 254 caracteres con un espacio a cada lado: respuesta neutra, sin los espacios (A-011)",
    run: (fns) => expectNeutral(fns, ` ${emailOfLength(254)} `, emailOfLength(254)),
  },

  // ---------- TC-073 ----------
  {
    name: "TC-073 — el código del correo no aparece en ningún dato guardado: solo su huella con secreto (C-019)",
    run: (fns) =>
      withDb(async (db) => {
        const box = outbox();
        await ask(fns, { db, box, now: newDay(), body: { email: OWNER }, code: "583927" });
        expect(box.sent.map((message) => message.text), "el código salió en el correo").toStrictEqual([
          bodyWith("583927"),
        ]);
        const dump = await dumpDatabase(db);
        expect(dump.tables, "se revisan las tablas de acceso").toEqual(
          expect.arrayContaining(["access_codes", "sessions", "links"]),
        );
        // Control: la búsqueda sí ve lo guardado.
        expect(dump.text, "la huella HMAC del código está guardada (plan §5.6)").toContain(hmac("583927"));
        expect(dump.text.includes("583927"), "el código en texto no está en ninguna fila (C-019)").toBe(false);
      }),
  },

  // ---------- TC-074 ----------
  ...(
    [
      ["sin Content-Type", null],
      ["text/plain", "text/plain"],
      ["text/plain con charset", "text/plain;charset=UTF-8"],
      ["formulario", "application/x-www-form-urlencoded"],
      ["multipart", "multipart/form-data; boundary=x"],
      ["text/json", "text/json"],
      ["application/jsonx", "application/jsonx"],
      ["json solo como parámetro", "text/plain; application/json"],
    ] as [string, string | null][]
  ).map(
    ([label, contentType]): Case => ({
      name: `TC-074 — ${label}: 400 INVALID_BODY y no se guarda ni envía nada (C-011)`,
      run: (fns) =>
        withSeededCode(async (db, box, now) => {
          const result = await ask(fns, { db, box, now, contentType, body: { email: OWNER } });
          expectResponse(result, 400, { error: "INVALID_BODY" });
        }),
    }),
  ),
  ...[
    ["texto plano", OWNER],
    ["JSON cortado", "{email:"],
    ["cuerpo vacío", ""],
  ].map(
    ([label, rawBody]): Case => ({
      name: `TC-074 — application/json con un cuerpo que no es JSON (${label}): 400 INVALID_BODY y nada guardado`,
      run: (fns) =>
        withSeededCode(async (db, box, now) => {
          const result = await ask(fns, { db, box, now, rawBody });
          expectResponse(result, 400, { error: "INVALID_BODY" });
        }),
    }),
  ),
  ...["application/json; charset=utf-8", "Application/JSON", "application/json ; charset=UTF-8"].map(
    (contentType): Case => ({
      name: `TC-074 — "${contentType}" sí vale: 200, 1 correo y 1 código`,
      run: (fns) =>
        withDb(async (db) => {
          const box = outbox();
          const result = await ask(fns, { db, box, now: newDay(), contentType, body: { email: OWNER } });
          expectResponse(result, 200, { email: OWNER });
          expect(box.sent.length, "un correo").toBe(1);
          expect((await readCodes(db)).length, "un código").toBe(1);
        }),
    }),
  ),

  // ---------- TC-104 (en pantalla es TC-105, de P-4) ----------
  {
    name: "TC-104 — falla el envío al autorizado: 503 EMAIL_SEND_FAILED y no queda ningún código pendiente (C-016)",
    run: (fns) =>
      withDb(async (db) => {
        const first = newDay();
        const second = plus(first, 2 * MINUTE);
        await ask(fns, { db, box: outbox(), now: first, body: { email: OWNER }, code: "111111" });
        expect(await readCodes(db), "preparación: código A pendiente").toStrictEqual([pendingRow("111111", first)]);
        const box = outbox({ fails: true });
        const result = await ask(fns, { db, box, now: second, body: { email: OWNER }, code: "222222" });
        expectResponse(result, 503, { error: "EMAIL_SEND_FAILED" });
        expect(box.sent, "se intentó enviar una vez, al autorizado").toStrictEqual([
          { to: OWNER, subject: SUBJECT, text: bodyWith("222222") },
        ]);
        expect(await readCodes(db), "A y el nuevo quedan anulados (CA-43)").toStrictEqual([
          { ...pendingRow("111111", first), voidedAt: second },
          { ...pendingRow("222222", second), voidedAt: second },
        ]);
      }),
  },
  {
    name: "TC-104 — falla el envío sin código anterior: 503 y el código nuevo queda anulado",
    run: (fns) =>
      withDb(async (db) => {
        const now = newDay();
        const box = outbox({ fails: true });
        const result = await ask(fns, { db, box, now, body: { email: OWNER }, code: "222222" });
        expectResponse(result, 503, { error: "EMAIL_SEND_FAILED" });
        expect(await readCodes(db), "ningún código pendiente (CA-43)").toStrictEqual([
          { ...pendingRow("222222", now), voidedAt: now },
        ]);
      }),
  },
  {
    name: "TC-104 — con el servicio en falla, otro correo recibe la respuesta neutra y no se intenta enviar (C-011)",
    run: (fns) =>
      withDb(async (db) => {
        const box = outbox({ fails: true });
        const result = await ask(fns, { db, box, now: newDay(), body: { email: OTHER } });
        expectResponse(result, 200, { email: OTHER });
        await expectNothingStored(db, box);
      }),
  },

  // ---------- Configuración y error inesperado (plan §5.4, sin TC propio) ----------
  ...(
    [
      ["falta AUTHORIZED_EMAIL", { authorizedEmail: undefined }, { email: OWNER }],
      ["falta AUTHORIZED_EMAIL y piden con otro correo", { authorizedEmail: undefined }, { email: OTHER }],
      ["AUTHORIZED_EMAIL vacía", { authorizedEmail: "" }, { email: OWNER }],
      ["AUTHORIZED_EMAIL con solo espacios", { authorizedEmail: "   " }, { email: OWNER }],
      ["AUTHORIZED_EMAIL con solo un tabulador", { authorizedEmail: TAB }, { email: OWNER }],
      ["AUTHORIZED_EMAIL con espacios y tabulador", { authorizedEmail: ` ${TAB} ` }, { email: OWNER }],
      ["falta AUTH_HASH_SECRET", { hashSecret: undefined }, { email: OWNER }],
      ["AUTH_HASH_SECRET de 31 caracteres", { hashSecret: "s".repeat(31) }, { email: OWNER }],
      ["falta el secreto y el correo está mal (manda la configuración)", { hashSecret: undefined }, { email: "x" }],
    ] as [string, { authorizedEmail?: string; hashSecret?: string }, unknown][]
  ).map(
    ([label, config, body]): Case => ({
      name: `CODE-CONFIG — ${label}: 500 INTERNAL_ERROR y no se guarda ni envía nada (C-011)`,
      run: (fns) =>
        withSeededCode(async (db, box, now) => {
          const result = await ask(fns, { db, box, now, body, ...config });
          expectResponse(result, 500, { error: "INTERNAL_ERROR" });
        }),
    }),
  ),
  {
    name: "CODE-CONFIG — AUTH_HASH_SECRET de 32 caracteres exactos sí vale",
    run: (fns) =>
      withDb(async (db) => {
        const box = outbox();
        const result = await ask(fns, { db, box, now: newDay(), body: { email: OWNER }, hashSecret: "s".repeat(32) });
        expectResponse(result, 200, { email: OWNER });
        expect(box.sent.length, "un correo").toBe(1);
        expect((await readCodes(db)).length, "un código").toBe(1);
      }),
  },
  {
    name: "CODE-ERROR — la base falla: 500 INTERNAL_ERROR, sin lanzar",
    run: async (fns) => {
      const { db, close } = ownDb();
      await close();
      const result = await ask(fns, { db, box: outbox(), now: newDay(), body: { email: OWNER } });
      expectResponse(result, 500, { error: "INTERNAL_ERROR" });
    },
  },
];
