// Apoyo del grupo "pg" (plan VS-002 §3 P-11 y §5.8): peticiones a la vez contra un PostgreSQL real.
// Contrato (lo único que se usa): plan §5.1 (funciones públicas), §5.4 (respuestas) y §5.5 (tablas).
// Cada consulta sale con una demora fija (QUERY_DELAY_MS): así las peticiones de una ráfaga se cruzan también con
// una base rápida (la de la CI) y el resultado no depende de la distancia a la base.
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import { expect } from "vitest";
import type { Db } from "@/db/client";
import * as schema from "@/db/schema";
import { requestAccessCodeHandler } from "@/server/auth/request-access-code-handler";
import { verifyAccessCodeHandler } from "@/server/auth/verify-access-code-handler";
import type { EmailMessage } from "@/server/email/email-sender";

// Vitest pone BASE_URL="/" (la base de Vite): solo una dirección http sería un entorno publicado.
if (/^https?:/i.test(process.env.BASE_URL ?? "")) {
  throw new Error("El grupo pg vacía las tablas de acceso: nunca contra BASE_URL.");
}

// ---------- Datos de prueba (nunca los reales, C-013) ----------
export const OWNER = "dueno@gmail.com";
export const OTHER = "otra.persona@gmail.com";
export const SECRET = "test-hash-secret-not-a-real-secret-0000";
export const T = new Date("2027-03-01T15:00:00.000Z");
export const SECOND = 1_000;
export const MINUTE = 60_000;
export const LOCK_MS = 900_000;
export const at = (ms: number) => new Date(T.getTime() + ms);

/** Tamaño de la ráfaga = conexiones del grupo: así una consulta fuera de la transacción del candado se queda sin conexión. */
export const BURST = 20;
const QUERY_DELAY_MS = 50;
/** Menor que el límite de la prueba (60 s): un corte de red o una conexión que no llega falla con su causa (L-083). */
const CONNECT_TIMEOUT_MS = 20_000;

export const sleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

type AnyQuery = (...args: unknown[]) => Promise<unknown>;

/** Conexiones que ya recibieron al menos una respuesta desde el último watchAnswers(). */
let answered = new Set<object>();
export function watchAnswers(): void {
  answered = new Set();
}

/** Espera a que `n` peticiones distintas hayan recibido su primera respuesta: lo que salga después va detrás. */
export async function waitForAnswers(n: number): Promise<void> {
  const deadline = Date.now() + CONNECT_TIMEOUT_MS;
  while (answered.size < n) {
    if (Date.now() > deadline) throw new Error(`preparación: solo ${answered.size} de ${n} peticiones llegaron a la base`);
    await sleep(2);
  }
}

function delayQueries(client: object): void {
  const target = client as { query: (...args: unknown[]) => unknown };
  const query = target.query.bind(client) as AnyQuery;
  target.query = (...args: unknown[]) => {
    const callback =
      typeof args[args.length - 1] === "function" ? (args.pop() as (error: unknown, result?: unknown) => void) : null;
    const run = sleep(QUERY_DELAY_MS)
      .then(() => query(...args))
      .finally(() => answered.add(client));
    if (!callback) return run;
    run.then(
      (result) => callback(undefined, result),
      (error) => callback(error),
    );
    return undefined;
  };
}

export const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  max: BURST,
  idleTimeoutMillis: 0,
  connectionTimeoutMillis: CONNECT_TIMEOUT_MS,
});
pool.on("connect", delayQueries);
pool.on("error", () => {}); // una conexión ociosa que se corta no tumba la corrida

export const db = drizzle({ client: pool, schema }) as unknown as Db;

const TABLES = ["access_codes", "sessions", "access_code_requests", "login_lockout"];

export async function emptyAccessTables(): Promise<void> {
  for (const table of TABLES) await pool.query(`delete from ${table}`);
}

/** Antes de cada caso: tablas vacías y las BURST conexiones ya abiertas. */
export async function prepareCase(): Promise<void> {
  await Promise.all(Array.from({ length: BURST }, () => pool.query("select pg_sleep(0.2)")));
  expect(pool.idleCount, "preparación: conexiones abiertas antes de la ráfaga").toBe(BURST);
  await emptyAccessTables();
}

export async function closePool(): Promise<void> {
  await emptyAccessTables();
  await pool.end();
}

// ---------- Lo guardado (plan §5.5) ----------
async function count(sql: string, values: unknown[] = []): Promise<number> {
  const { rows } = await pool.query(sql, values);
  return (rows[0] as { n: number }).n;
}

export async function stored(now: Date = T) {
  return {
    requests: await count("select count(*)::int as n from access_code_requests"),
    codes: await count("select count(*)::int as n from access_codes"),
    pending: await count(
      "select count(*)::int as n from access_codes where used_at is null and voided_at is null and expires_at > $1",
      [now],
    ),
    sessions: await count("select count(*)::int as n from sessions"),
  };
}

export async function lockout(): Promise<{ failed: number; lockedUntil: string | null }> {
  const { rows } = await pool.query("select failed_attempts, locked_until from login_lockout where id = 1");
  const row = rows[0] as { failed_attempts: number; locked_until: Date | null } | undefined;
  if (!row) return { failed: 0, lockedUntil: null };
  return { failed: row.failed_attempts, lockedUntil: row.locked_until?.toISOString() ?? null };
}

// ---------- Pedir y comprobar ----------
/** Códigos distintos y conocidos: 200001, 200002… */
export function codeSequence(): () => string {
  let next = 200_000;
  return () => String(++next);
}

export function mailbox(options: { delayMs?: number; failFirst?: boolean } = {}) {
  const sent: EmailMessage[] = [];
  let calls = 0;
  const sendEmail = async (message: EmailMessage) => {
    const call = ++calls;
    await sleep(options.delayMs ?? 300); // lo que tarda el servicio de correo en responder
    if (options.failFirst && call === 1) throw new Error("EMAIL_SEND_FAILED");
    sent.push(message);
  };
  return { sent, sendEmail, codes: () => sent.map((mail) => /\n([0-9]{6})\n/.exec(mail.text)?.[1] ?? "sin código") };
}

const post = (path: string, body: unknown) =>
  new Request(`https://shortapp.test${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

/** Una respuesta como la ve quien pide: "200 {…}" o "429 {…}". */
const answer = async (response: Response) => `${response.status} ${await response.text()}`;

export type RequestOptions = {
  email?: string;
  now?: Date;
  sendEmail: (message: EmailMessage) => Promise<void>;
  generateCode?: () => string;
};

export async function askCode({ email = OWNER, now = T, sendEmail, generateCode }: RequestOptions): Promise<string> {
  const deps = { db, authorizedEmail: OWNER, hashSecret: SECRET, sendEmail, now: () => now, generateCode };
  return answer(await requestAccessCodeHandler(post("/api/login/code", { email }), deps));
}

export async function enterCode(code: string, now: Date = T): Promise<string> {
  const deps = { db, hashSecret: SECRET, now: () => now };
  return answer(await verifyAccessCodeHandler(post("/api/login/verify", { code }), deps));
}

export const ACCEPTED = `200 {"email":"${OWNER}"}`;
export const ACCEPTED_OTHER = `200 {"email":"${OTHER}"}`;
export const TOO_SOON = '429 {"error":"CODE_REQUEST_TOO_SOON"}';
export const SIGNED_IN = '200 {"status":"SIGNED_IN"}';
export const INVALID = '400 {"error":"INVALID_CODE"}';
export const LOCKED = '429 {"error":"LOGIN_LOCKED"}';

/** Cuántas veces salió cada respuesta (el orden de una ráfaga no se promete). */
export function tally(answers: string[]): Record<string, number> {
  const result: Record<string, number> = {};
  for (const value of answers) result[value] = (result[value] ?? 0) + 1;
  return result;
}

/** Espera a todas, también si una falla, para que ninguna quede corriendo en el caso siguiente. */
export async function settleAll<T>(promises: Promise<T>[]): Promise<(T | string)[]> {
  const results = await Promise.allSettled(promises);
  return results.map((r) => (r.status === "fulfilled" ? r.value : `lanzó: ${(r.reason as Error).message.slice(0, 80)}`));
}
