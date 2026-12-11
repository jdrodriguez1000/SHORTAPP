// Casos de aceptación del límite de envíos (VS-002, lote 5, paso P-5), contra requestAccessCodeHandler.
// Van como lista que recibe la función a probar (L-029); request-code-limits.test.ts solo la recorre.
// Contrato (lo único que se usa): plan VS-002 §3 P-5, §5.1, §5.3, §5.4 (orden: configuración → cuerpo → formato →
// límites → autorizado o no) y §5.5 (access_code_requests: id, requested_at); F-003 CA-22, CA-24, CA-25, CA-42 y CA-43.
// TC del paso: TC-065 (parte "no cuentan para el límite"), TC-069, TC-070, TC-071, TC-102, TC-103 y TC-108.
// R-12: cuál aviso manda cuando se cumplen dos límites a la vez no se prueba; ningún caso depende de eso.
// La tabla de pedidos se lee con SQL y los nombres de §5.5; las demás comprobaciones van primero, para que antes del
// código cada caso falle por lo que hace la app y no por la tabla que todavía no existe.
import { sql } from "drizzle-orm";
import { expect } from "vitest";
import { accessCodes, sessions } from "@/db/schema";
import { createTestDb } from "@/db/test-db";
import type { Message, RequestAccessCodeHandler, TestDb } from "./request-code-cases";

export type Fns = { requestAccessCodeHandler: RequestAccessCodeHandler };
export type Case = { name: string; run: (fns: Fns) => Promise<void> };

// ---------- Datos de prueba (nunca los reales, C-013) ----------
const OWNER = "dueno@gmail.com";
const OTHER = "otra.persona@gmail.com";
const SECRET = "test-hash-secret-not-a-real-secret-0000";
const URL_CODE = "https://shortapp.test/api/login/code";
const SECOND = 1_000;
const MINUTE = 60_000;
const TEN_MINUTES = 600_000;

type Limit = "CODE_REQUEST_TOO_SOON" | "HOURLY_CODE_LIMIT" | "DAILY_CODE_LIMIT";

// ---------- Reloj ----------
const at = (iso: string) => new Date(iso);
const plus = (date: Date, ms: number) => new Date(date.getTime() + ms);
const minutes = (start: Date, list: number[]) => list.map((minute) => plus(start, minute * MINUTE));
const range = (from: number, to: number) => Array.from({ length: to - from + 1 }, (_, index) => from + index);

/** TC-102 y TC-108: 19 pedidos que respetan el minuto y la hora (minutos 0 a 9 y 60 a 68). */
const NINETEEN = [...range(0, 9), ...range(60, 68)];

// ---------- Base de pruebas: una por archivo (L-028), creada en beforeAll (L-059) ----------
let sharedDb: TestDb | null = null;
let spare: Awaited<ReturnType<typeof createTestDb>> | null = null;

export async function prepareSharedDb(): Promise<void> {
  sharedDb = (await createTestDb()).db;
}

export async function prepareSpareDb(): Promise<void> {
  spare = await createTestDb();
}

async function hasRequestsTable(db: TestDb): Promise<boolean> {
  const found = (await db.execute(
    sql`select to_regclass('access_code_requests') is not null as found`,
  )) as unknown as { rows: { found: boolean }[] };
  return found.rows[0].found;
}

async function withDb(fn: (db: TestDb) => Promise<void>): Promise<void> {
  if (!sharedDb) throw new Error("falta prepareSharedDb en beforeAll");
  await sharedDb.delete(accessCodes);
  await sharedDb.delete(sessions);
  // La tabla llega con este paso: si falta, los casos que la leen fallan en su propia aserción.
  if (await hasRequestsTable(sharedDb)) await sharedDb.execute(sql`delete from access_code_requests`);
  await fn(sharedDb);
}

// ---------- Envío falso y llamada ----------
type Box = ReturnType<typeof outbox>;

function outbox() {
  const sent: Message[] = [];
  const state = { fails: false };
  const send = async (message: Message) => {
    await new Promise((resolve) => setTimeout(resolve, 1));
    sent.push({ ...message });
    if (state.fails) throw new Error("EMAIL_SEND_FAILED");
  };
  return { sent, send, state };
}

type Options = {
  email?: unknown;
  /** Cuerpo crudo; si se da, `email` se ignora. */
  rawBody?: string;
  contentType?: string;
  hashSecret?: string | undefined;
  /** El servicio de correo falla en este pedido. */
  fails?: boolean;
};

type Result = { status: number; headers: Record<string, string>; text: string };

async function ask(fns: Fns, db: TestDb, box: Box, now: Date | null, options: Options = {}): Promise<Result> {
  box.state.fails = options.fails ?? false;
  const request = new Request(URL_CODE, {
    method: "POST",
    headers: { "Content-Type": options.contentType ?? "application/json" },
    body: options.rawBody ?? JSON.stringify({ email: "email" in options ? options.email : OWNER }),
  });
  const response = await fns.requestAccessCodeHandler(request, {
    db,
    authorizedEmail: OWNER,
    hashSecret: "hashSecret" in options ? options.hashSecret : SECRET,
    sendEmail: box.send,
    ...(now ? { now: () => new Date(now) } : {}),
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

function expectResponse(result: Result, status: number, body: unknown, why: string): void {
  expect({ status: result.status, body: parse(result.text) }, why).toStrictEqual({ status, body });
  expect(result.headers["content-type"] ?? "", `${why}: respuesta JSON`).toMatch(/^application\/json\b/i);
  expect(result.headers["cache-control"], `${why}: Cache-Control: no-store`).toBe("no-store");
}

const readCodes = (db: TestDb) => db.select().from(accessCodes).orderBy(accessCodes.id);

/** Momentos de los pedidos registrados (access_code_requests.requested_at), en orden. */
async function readRequests(db: TestDb): Promise<string[]> {
  const found = (await db.execute(
    sql`select requested_at from access_code_requests order by requested_at`,
  )) as unknown as { rows: { requested_at: string | Date }[] };
  return found.rows.map((row) => new Date(row.requested_at).toISOString());
}

const iso = (dates: Date[]) => dates.map((date) => date.toISOString()).sort();

/** Pedidos que deben aceptarse (200 neutro), uno en cada momento. */
async function acceptAll(
  fns: Fns,
  db: TestDb,
  box: Box,
  moments: Date[],
  emailFor: (index: number) => string = () => OWNER,
): Promise<void> {
  for (const [index, moment] of moments.entries()) {
    const email = emailFor(index);
    const result = await ask(fns, db, box, moment, { email });
    expectResponse(result, 200, { email }, `preparación: pedido ${index + 1} de ${moments.length} aceptado`);
  }
}

/** Hay exactamente un código pendiente en `now` y es el último guardado (C-016). */
async function expectPendingCode(db: TestDb, now: Date, why: string): Promise<void> {
  const rows = await readCodes(db);
  const pending = rows.filter((row) => !row.usedAt && !row.voidedAt && now.getTime() < row.expiresAt.getTime());
  expect(pending.map((row) => row.id), why).toStrictEqual([rows.at(-1)?.id]);
}

/**
 * Un pedido por encima del límite: 429 con su código, ningún correo (ni un intento), los códigos guardados quedan
 * iguales (ni uno más, ni el pendiente anulado) y no se registra el pedido.
 */
async function expectLimited(
  fns: Fns,
  db: TestDb,
  box: Box,
  now: Date,
  limit: Limit,
  options: Options = {},
): Promise<Result> {
  const codes = await readCodes(db);
  const mails = box.sent.length;
  const registered = (await hasRequestsTable(db)) ? await readRequests(db) : null;
  const result = await ask(fns, db, box, now, options);
  expectResponse(result, 429, { error: limit }, `pedido por encima del límite en ${now.toISOString()}`);
  expect(box.sent.length - mails, "0 correos nuevos").toBe(0);
  expect(await readCodes(db), "los códigos no cambian: el pendiente sigue igual").toStrictEqual(codes);
  expect(await readRequests(db), "el pedido rechazado no se registra (plan §5.3)").toStrictEqual(registered);
  return result;
}

/** Un pedido con el autorizado que debe aceptarse: 200, 1 correo nuevo y 1 código nuevo pendiente. */
async function expectAcceptedOwner(fns: Fns, db: TestDb, box: Box, now: Date): Promise<void> {
  const codes = (await readCodes(db)).length;
  const mails = box.sent.length;
  const result = await ask(fns, db, box, now);
  expectResponse(result, 200, { email: OWNER }, `pedido aceptado en ${now.toISOString()}`);
  expect(box.sent.length - mails, "1 correo nuevo").toBe(1);
  expect((await readCodes(db)).length - codes, "1 código nuevo").toBe(1);
  await expectPendingCode(db, now, "el código nuevo es el único pendiente");
}

async function expectFailedSend(fns: Fns, db: TestDb, box: Box, now: Date): Promise<void> {
  const mails = box.sent.length;
  const result = await ask(fns, db, box, now, { fails: true });
  expectResponse(result, 503, { error: "EMAIL_SEND_FAILED" }, `envío fallido en ${now.toISOString()}`);
  expect(box.sent.length - mails, "se intentó enviar una vez").toBe(1);
}

/** Dirección de formato válido de exactamente `length` caracteres (L-035). */
function emailOfLength(length: number): string {
  const domain = "@example.com";
  const email = "a".repeat(length - domain.length) + domain;
  if (email.length !== length) throw new Error(`emailOfLength(${length}) armó ${email.length}`);
  return email;
}

// Los formatos inválidos de TC-065 (F-003 §7), más el correo de 255 caracteres (A-011).
const N_TILDE = String.fromCharCode(0x00f1); // ñ
const E_ACUTE = String.fromCharCode(0x00e9); // é
const A_ACUTE = String.fromCharCode(0x00e1); // á
const INVALID = [
  "",
  "   ",
  "duenogmail.com",
  "dueno@@gmail.com",
  "a@b@gmail.com",
  "@gmail.com",
  "dueno@gmail",
  "due no@gmail.com",
  `due${N_TILDE}o@gmail.com`,
  `jos${E_ACUTE}@gmail.com`,
  `dueno@gm${A_ACUTE}il.com`,
  '"dueno"@gmail.com',
  "<dueno>@gmail.com",
  "dueno@gmail.com>",
  emailOfLength(255),
];

/** Todos los inválidos, uno cada segundo desde `start`. Devuelve el momento siguiente. */
async function sendAllInvalid(fns: Fns, db: TestDb, box: Box, start: Date): Promise<Date> {
  for (const [index, email] of INVALID.entries()) {
    const result = await ask(fns, db, box, plus(start, index * SECOND), { email });
    expectResponse(result, 400, { error: "INVALID_EMAIL" }, `inválido ${index + 1}`);
  }
  expect(box.sent, "los inválidos no envían nada").toStrictEqual([]);
  expect(await readCodes(db), "los inválidos no guardan códigos").toStrictEqual([]);
  return plus(start, INVALID.length * SECOND);
}

const DAY = "2027-04-10T08:00:00.000Z";

// ---------- Casos ----------
export const limitCases: Case[] = [
  // ---------- TC-065, parte del límite ----------
  {
    // Pasa antes del código (plan §3 P-5): vigila que los inválidos no cuenten.
    name: "TC-065 — justo después de los inválidos, un pedido válido se acepta (C-020)",
    run: (fns) =>
      withDb(async (db) => {
        const box = outbox();
        const next = await sendAllInvalid(fns, db, box, at(DAY));
        await expectAcceptedOwner(fns, db, box, next);
      }),
  },
  {
    name: "TC-065 — los inválidos no se registran como pedidos; el válido que sigue sí, y activa la espera (C-020)",
    run: (fns) =>
      withDb(async (db) => {
        const box = outbox();
        const next = await sendAllInvalid(fns, db, box, at(DAY));
        await expectAcceptedOwner(fns, db, box, next);
        await expectLimited(fns, db, box, plus(next, SECOND), "CODE_REQUEST_TOO_SOON");
        expect(await readRequests(db), "solo el aceptado queda registrado").toStrictEqual(iso([next]));
      }),
  },

  // ---------- Orden de la ruta: configuración → cuerpo → formato → límites (plan §5.4) ----------
  ...(
    [
      ["TC-065 — formato antes que límite: un correo inválido durante la espera", { email: "dueno@gmail" }, 400, "INVALID_EMAIL"],
      [
        "TC-065 — cuerpo antes que límite: texto plano durante la espera",
        { contentType: "text/plain" },
        400,
        "INVALID_BODY",
      ],
      ["TC-065 — cuerpo antes que límite: JSON roto durante la espera", { rawBody: "{email:" }, 400, "INVALID_BODY"],
      [
        "TC-069 — configuración antes que límite: sin secreto durante la espera",
        { hashSecret: undefined },
        500,
        "INTERNAL_ERROR",
      ],
    ] as [string, Options, number, string][]
  ).map(
    ([label, options, status, error]): Case => ({
      name: `${label} da ${status} ${error}, no 429, y no guarda nada`,
      run: (fns) =>
        withDb(async (db) => {
          const box = outbox();
          const start = at(DAY);
          await acceptAll(fns, db, box, [start]);
          // Control: la espera está activa en ese mismo momento.
          await expectLimited(fns, db, box, plus(start, 10 * SECOND), "CODE_REQUEST_TOO_SOON");
          const codes = await readCodes(db);
          const result = await ask(fns, db, box, plus(start, 10 * SECOND), options);
          expectResponse(result, status, { error }, label);
          expect(box.sent.length, "ningún correo más").toBe(1);
          expect(await readCodes(db), "los códigos no cambian").toStrictEqual(codes);
          expect(await readRequests(db), "no se registra").toStrictEqual(iso([start]));
        }),
    }),
  ),

  // ---------- TC-069 ----------
  {
    name: "TC-069 — a los 59 s: aviso de espera, 0 correos y el código sigue pendiente; a los 60 s exactos se acepta",
    run: (fns) =>
      withDb(async (db) => {
        const box = outbox();
        const start = at(DAY);
        await expectAcceptedOwner(fns, db, box, start);
        await expectLimited(fns, db, box, plus(start, 59 * SECOND), "CODE_REQUEST_TOO_SOON");
        await expectPendingCode(db, plus(start, 59 * SECOND), "el código de t = 0 sigue pendiente");
        await expectAcceptedOwner(fns, db, box, plus(start, MINUTE));
        expect(await readRequests(db), "quedan los dos aceptados, con la hora de cada pedido").toStrictEqual(
          iso([start, plus(start, MINUTE)]),
        );
      }),
  },
  {
    name: "TC-069 — 1 ms antes de los 60 s todavía es aviso de espera (A-012)",
    run: (fns) =>
      withDb(async (db) => {
        const box = outbox();
        const start = at(DAY);
        await acceptAll(fns, db, box, [start]);
        await expectLimited(fns, db, box, plus(start, MINUTE - 1), "CODE_REQUEST_TOO_SOON");
      }),
  },
  {
    name: "TC-069 — la espera se cuenta desde el último aceptado, no desde el primero",
    run: (fns) =>
      withDb(async (db) => {
        const box = outbox();
        const start = at(DAY);
        await acceptAll(fns, db, box, [start, plus(start, 90 * SECOND)]);
        await expectLimited(fns, db, box, plus(start, 149 * SECOND), "CODE_REQUEST_TOO_SOON");
        await expectAcceptedOwner(fns, db, box, plus(start, 150 * SECOND));
      }),
  },
  {
    name: "TC-069 — sin `now`, dos pedidos seguidos: el segundo recibe el aviso de espera (plan §5.1)",
    run: async (fns) => {
      if (!spare) throw new Error("falta prepareSpareDb en beforeAll");
      const { db } = spare;
      const box = outbox();
      const first = await ask(fns, db, box, null);
      expectResponse(first, 200, { email: OWNER }, "primer pedido");
      const second = await ask(fns, db, box, null);
      expectResponse(second, 429, { error: "CODE_REQUEST_TOO_SOON" }, "segundo pedido inmediato");
      expect(box.sent.length, "un solo correo").toBe(1);
      expect((await readCodes(db)).length, "un solo código").toBe(1);
    },
  },

  // ---------- TC-070 ----------
  {
    name: "TC-070 — autorizado y, a los 30 s, otro correo: aviso de espera y el código del autorizado sigue (C-011)",
    run: (fns) =>
      withDb(async (db) => {
        const box = outbox();
        const start = at(DAY);
        await expectAcceptedOwner(fns, db, box, start);
        await expectLimited(fns, db, box, plus(start, 30 * SECOND), "CODE_REQUEST_TOO_SOON", { email: OTHER });
        await expectPendingCode(db, plus(start, 30 * SECOND), "el código sigue pendiente");
      }),
  },
  {
    name: "TC-070 — primero otro correo y a los 30 s el autorizado: el mismo aviso, y no se genera ni envía nada",
    run: (fns) =>
      withDb(async (db) => {
        const box = outbox();
        const start = at(DAY);
        await acceptAll(fns, db, box, [start], () => OTHER);
        expect(await readRequests(db), "el pedido con otro correo se registra (plan §5.4)").toStrictEqual(iso([start]));
        await expectLimited(fns, db, box, plus(start, 30 * SECOND), "CODE_REQUEST_TOO_SOON");
        expect(box.sent, "ningún correo").toStrictEqual([]);
        expect(await readCodes(db), "ningún código").toStrictEqual([]);
      }),
  },
  {
    name: "TC-070 — la respuesta del aviso es idéntica byte a byte para el autorizado y para otro correo (C-011)",
    run: (fns) =>
      withDb(async (db) => {
        const box = outbox();
        const start = at(DAY);
        await acceptAll(fns, db, box, [start]);
        const owner = await expectLimited(fns, db, box, plus(start, 30 * SECOND), "CODE_REQUEST_TOO_SOON");
        const other = await expectLimited(fns, db, box, plus(start, 30 * SECOND), "CODE_REQUEST_TOO_SOON", {
          email: OTHER,
        });
        expect(other, "mismo código, encabezados y cuerpo").toStrictEqual(owner);
      }),
  },

  // ---------- TC-071 ----------
  {
    // El inicio es a las 15:55: contar por hora del reloj, y no los últimos 60 minutos, aceptaría el de las 16:05.
    name: "TC-071 — 10 en los minutos 0 a 9: al 10 aviso de máximo por hora; a 1 ms de los 60 min sigue; a los 60 se acepta",
    run: (fns) =>
      withDb(async (db) => {
        const box = outbox();
        const start = at("2027-04-10T15:55:00.000Z");
        const accepted = minutes(start, range(0, 9));
        await acceptAll(fns, db, box, accepted);
        await expectLimited(fns, db, box, plus(start, 10 * MINUTE), "HOURLY_CODE_LIMIT");
        await expectPendingCode(db, plus(start, 10 * MINUTE), "el código del minuto 9 sigue pendiente");
        await expectLimited(fns, db, box, plus(start, 60 * MINUTE - 1), "HOURLY_CODE_LIMIT");
        await expectAcceptedOwner(fns, db, box, plus(start, 60 * MINUTE));
      }),
  },
  {
    name: "TC-071 — la ventana se mueve: tras aceptar otro, vuelve a haber 10 hasta que el siguiente cumple 60 minutos",
    run: (fns) =>
      withDb(async (db) => {
        const box = outbox();
        const start = at(DAY);
        await acceptAll(fns, db, box, minutes(start, [0, ...range(5, 13)]));
        await expectAcceptedOwner(fns, db, box, plus(start, 60 * MINUTE));
        // En los últimos 60 minutos: los de los minutos 5 a 13 y el 60. Sin espera de un minuto activa.
        await expectLimited(fns, db, box, plus(start, 62 * MINUTE), "HOURLY_CODE_LIMIT");
        await expectLimited(fns, db, box, plus(start, 65 * MINUTE - 1), "HOURLY_CODE_LIMIT");
        await expectAcceptedOwner(fns, db, box, plus(start, 65 * MINUTE));
      }),
  },
  {
    name: "TC-071 — un solo conteo: 10 pedidos con correos mezclados; el 11.º da el mismo aviso con cualquiera (C-020)",
    run: (fns) =>
      withDb(async (db) => {
        const box = outbox();
        const start = at(DAY);
        await acceptAll(fns, db, box, minutes(start, range(0, 9)), (i) => (i === 0 ? OWNER : `x${i}@example.com`));
        const owner = await expectLimited(fns, db, box, plus(start, 10 * MINUTE), "HOURLY_CODE_LIMIT");
        const other = await expectLimited(fns, db, box, plus(start, 10 * MINUTE), "HOURLY_CODE_LIMIT", {
          email: OTHER,
        });
        expect(other, "misma respuesta para el autorizado y para otro").toStrictEqual(owner);
        expect(box.sent.length, "solo el pedido del autorizado envió").toBe(1);
      }),
  },

  // ---------- TC-102 ----------
  {
    name: "TC-102 — el 20.º del día se acepta y el 21.º da el aviso de máximo por día, sin tocar el código (A-013)",
    run: (fns) =>
      withDb(async (db) => {
        const box = outbox();
        const start = at(DAY);
        await acceptAll(fns, db, box, minutes(start, NINETEEN));
        await expectAcceptedOwner(fns, db, box, plus(start, 69 * MINUTE));
        // Minuto 130: sin espera ni máximo por hora activos; solo queda el del día.
        const late = plus(start, 130 * MINUTE);
        const owner = await expectLimited(fns, db, box, late, "DAILY_CODE_LIMIT");
        const other = await expectLimited(fns, db, box, late, "DAILY_CODE_LIMIT", { email: OTHER });
        expect(other, "misma respuesta para el autorizado y para otro (C-011)").toStrictEqual(owner);
        expect(box.sent.length, "20 correos en total, ninguno más").toBe(20);
        expect((await readRequests(db)).length, "20 pedidos registrados").toBe(20);
        const rows = await readCodes(db);
        expect(
          { createdAt: rows.at(-1)?.createdAt, voided: rows.at(-1)?.voidedAt, used: rows.at(-1)?.usedAt },
          "el código del 20.º no se anuló ni se usó",
        ).toStrictEqual({ createdAt: plus(start, 69 * MINUTE), voided: null, used: null });
      }),
  },
  {
    name: "TC-102 — el código pendiente sigue pendiente tras el rechazo por máximo del día (dentro de sus 10 minutos)",
    run: (fns) =>
      withDb(async (db) => {
        const box = outbox();
        const start = at(DAY);
        // 20 aceptados: 10 en los minutos 0 a 9 y 10 en los minutos 70 a 79.
        await acceptAll(fns, db, box, minutes(start, [...range(0, 9), ...range(70, 78)]));
        await expectAcceptedOwner(fns, db, box, plus(start, 130 * MINUTE));
        const late = plus(start, 135 * MINUTE);
        await expectLimited(fns, db, box, late, "DAILY_CODE_LIMIT");
        await expectPendingCode(db, late, "el código del minuto 130 sigue pendiente (vence en el 140)");
        expect(plus(start, 130 * MINUTE + TEN_MINUTES).getTime(), "guarda: no ha vencido").toBeGreaterThan(late.getTime());
      }),
  },

  // ---------- TC-103 (L-060: el día es el del cupo de Resend, en UTC) ----------
  {
    name: "TC-103 — con 20 alcanzados: a las 23:59:59 UTC máximo por día; a las 00:00:00 UTC del día siguiente se acepta",
    run: (fns) =>
      withDb(async (db) => {
        const box = outbox();
        const start = new Date("2027-01-01T10:00:00.000Z");
        await acceptAll(fns, db, box, minutes(start, [...range(0, 9), ...range(70, 79)]));
        await expectLimited(fns, db, box, new Date("2027-01-01T23:59:59.000Z"), "DAILY_CODE_LIMIT");
        await expectAcceptedOwner(fns, db, box, new Date("2027-01-02T00:00:00.000Z"));
      }),
  },
  {
    name: "TC-103 — un pedido a las 00:00:00.000 UTC cuenta para ese día (A-013)",
    run: (fns) =>
      withDb(async (db) => {
        const box = outbox();
        const midnight = new Date("2027-01-02T00:00:00.000Z");
        await acceptAll(fns, db, box, minutes(midnight, [...range(0, 9), ...range(70, 79)]));
        await expectLimited(fns, db, box, plus(midnight, 150 * MINUTE), "DAILY_CODE_LIMIT");
      }),
  },
  {
    name: "TC-103 — un pedido a las 23:59:59.999 UTC del día anterior no cuenta para el día nuevo (A-013)",
    run: (fns) =>
      withDb(async (db) => {
        const box = outbox();
        const midnight = new Date("2027-01-02T00:00:00.000Z");
        await acceptAll(fns, db, box, [plus(midnight, -1)]);
        // 19 más en el día nuevo, y el 20.º del día nuevo todavía se acepta.
        await acceptAll(fns, db, box, minutes(midnight, [...range(60, 69), ...range(130, 138)]));
        await expectAcceptedOwner(fns, db, box, plus(midnight, 200 * MINUTE));
        await expectLimited(fns, db, box, plus(midnight, 270 * MINUTE), "DAILY_CODE_LIMIT");
      }),
  },

  // ---------- TC-108 ----------
  {
    name: "TC-108 — hora: el envío fallido no cuenta; el del minuto 10 es el 10.º y se acepta (CA-43)",
    run: (fns) =>
      withDb(async (db) => {
        const box = outbox();
        const start = at(DAY);
        const nine = minutes(start, range(0, 8));
        await acceptAll(fns, db, box, nine);
        await expectFailedSend(fns, db, box, plus(start, 9 * MINUTE));
        await expectAcceptedOwner(fns, db, box, plus(start, 10 * MINUTE));
        await expectLimited(fns, db, box, plus(start, 11 * MINUTE), "HOURLY_CODE_LIMIT");
        expect(await readRequests(db), "el fallido no se registra").toStrictEqual(
          iso([...nine, plus(start, 10 * MINUTE)]),
        );
      }),
  },
  {
    name: "TC-108 — día: el envío fallido no cuenta; el del minuto 70 es el 20.º y el del 131 da máximo por día (CA-43)",
    run: (fns) =>
      withDb(async (db) => {
        const box = outbox();
        const start = at(DAY);
        await acceptAll(fns, db, box, minutes(start, NINETEEN));
        await expectFailedSend(fns, db, box, plus(start, 69 * MINUTE));
        await expectAcceptedOwner(fns, db, box, plus(start, 70 * MINUTE));
        await expectLimited(fns, db, box, plus(start, 131 * MINUTE), "DAILY_CODE_LIMIT");
        expect((await readRequests(db)).length, "20 registrados, sin el fallido").toBe(20);
      }),
  },
  {
    name: "TC-108 — minuto: 1 s después de un envío fallido se acepta, y el fallido no queda registrado (C-020)",
    run: (fns) =>
      withDb(async (db) => {
        const box = outbox();
        const start = at(DAY);
        await expectFailedSend(fns, db, box, start);
        await expectAcceptedOwner(fns, db, box, plus(start, SECOND));
        // El aceptado sí activa la espera.
        await expectLimited(fns, db, box, plus(start, 2 * SECOND), "CODE_REQUEST_TOO_SOON");
        expect(await readRequests(db), "solo el aceptado").toStrictEqual(iso([plus(start, SECOND)]));
      }),
  },
];
