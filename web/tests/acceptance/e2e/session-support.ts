// Entrar al panel en las E2E (VS-002, desde el lote 8, paso P-8).
// Contrato: plan VS-002 §5.1 (createSession), §5.6 (cookie) y §5.8 (la sesión se crea sobre DATABASE_URL y se pone
// con context.addCookies). Solo el recorrido y las pruebas que miran los atributos reales de la cookie entran
// pidiendo el código (signInThroughApp). Nunca contra BASE_URL.
// L-042: el token no se muestra en ningún mensaje.
import { expect, test, type BrowserContext } from "@playwright/test";
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import { createSession } from "@/server/auth/session";
import {
  authorizedEmail,
  CONNECT_TIMEOUT_MS,
  listOutbox,
  newOutboxFiles,
  readOutboxMail,
  resetAccessTables,
  withDb,
} from "./access-support";

export const SESSION_COOKIE = "shortapp_session";
export const DAY_MS = 86_400_000;

type SessionDb = Parameters<typeof createSession>[0];

let pool: Pool | null = null;

function sessionPool(): Pool {
  if (process.env.BASE_URL) throw new Error("Nunca se toca la base contra BASE_URL (plan §5.8).");
  if (!process.env.DATABASE_URL) throw new Error("Falta DATABASE_URL, la base de las E2E (plan §5.8).");
  pool ??= new Pool({
    connectionString: process.env.DATABASE_URL,
    max: 1,
    allowExitOnIdle: true,
    connectionTimeoutMillis: CONNECT_TIMEOUT_MS, // DBG-003: un corte de red falla rápido y con su causa
  });
  return pool;
}

/** La base de las E2E con Drizzle, para las funciones de la app y las tablas de §5.5. */
export function e2eDb() {
  return drizzle({ client: sessionPool() });
}

function hashSecretFromEnv(): string {
  const secret = process.env.AUTH_HASH_SECRET;
  if (!secret) throw new Error("Falta AUTH_HASH_SECRET (plan §2.3).");
  return secret;
}

/** Crea una sesión de verdad en la base y devuelve su token. `now` atrasado = sesión vieja o vencida (§5.8). */
export async function createTestSession(now: Date = new Date()): Promise<string> {
  const { token } = await createSession(e2eDb() as unknown as SessionDb, { now, hashSecret: hashSecretFromEnv() });
  return token;
}

/** Encabezado Cookie para las pruebas que usan `request`, sin navegador. */
export async function sessionCookieHeader(): Promise<string> {
  return `${SESSION_COOKIE}=${await createTestSession()}`;
}

/** Pone en el navegador una cookie de sesión con los atributos de §5.6. */
export async function putSessionCookie(context: BrowserContext, token: string): Promise<void> {
  const url = test.info().project.use.baseURL;
  if (!url) throw new Error("Falta baseURL en la configuración de Playwright.");
  await context.addCookies([{ name: SESSION_COOKIE, value: token, url, httpOnly: true, sameSite: "Lax" }]);
}

/** El navegador entra con una sesión recién creada (plan §5.8). */
export async function signIn(context: BrowserContext): Promise<void> {
  await putSessionCookie(context, await createTestSession());
}

/** El código del único correo nuevo en la carpeta de correos (plan §5.7). */
export async function readNewCode(before: string[]): Promise<string> {
  await expect.poll(async () => (await newOutboxFiles(before)).length, { message: "1 correo nuevo (plan §5.7)" }).toBe(1);
  const [file] = await newOutboxFiles(before);
  const code = /\n([0-9]{6})\n/.exec((await readOutboxMail(file)).text)?.[1];
  expect(code !== undefined, "el correo trae un código de 6 dígitos (plan §6.3)").toBe(true);
  return code!;
}

/**
 * Entra por las rutas reales (pedir y comprobar el código) con las peticiones del propio navegador: la cookie queda
 * con los atributos que pone la app, que es lo que prueban TC-098 y el envío desde otro sitio (L-051).
 */
export async function signInThroughApp(context: BrowserContext): Promise<void> {
  await resetAccessTables();
  const before = await listOutbox();
  const asked = await context.request.post("/api/login/code", { data: { email: authorizedEmail() } });
  expect(asked.status(), "preparación: el pedido del código se acepta").toBe(200);
  const code = await readNewCode(before);
  const verified = await context.request.post("/api/login/verify", { data: { code } });
  expect(verified.status(), "preparación: el código abre la sesión").toBe(200);
}

export type SessionRow = { token_hash: string; created_at: Date; expires_at: Date };

export async function readSessions(): Promise<SessionRow[]> {
  return withDb(async (db) => {
    const result = await db.query("SELECT token_hash, created_at, expires_at FROM sessions ORDER BY id");
    return result.rows as SessionRow[];
  });
}

export async function countLinksWith(longUrlFragment: string): Promise<number> {
  return withDb(async (db) => {
    const result = await db.query("SELECT count(*)::int AS n FROM links WHERE strpos(long_url, $1) > 0", [longUrlFragment]);
    return result.rows[0].n as number;
  });
}
