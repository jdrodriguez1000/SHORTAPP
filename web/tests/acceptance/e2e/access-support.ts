// Apoyo de las E2E que piden códigos de acceso (VS-002, desde el lote 4).
// Contrato: plan VS-002 §5.5 (tablas), §5.6 (huella), §5.7 (carpeta de correos), §5.8 (estado limpio).
// Estas pruebas NUNCA corren contra una dirección publicada (BASE_URL) y NUNCA llaman a Resend: sin carpeta de
// correos, se detienen antes de pedir nada.
// L-042: el correo autorizado y el secreto no se muestran en ningún mensaje (en el portátil son reales).
import { createHmac } from "node:crypto";
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { Client } from "pg";

/** Carpeta de correos de pruebas (la pone playwright.config.ts). Sin ella la app enviaría correos reales. */
export function outboxDir(): string {
  if (process.env.BASE_URL) throw new Error("Estas pruebas no corren contra BASE_URL (plan §5.8).");
  const dir = process.env.EMAIL_OUTBOX_DIR;
  if (!dir) throw new Error("EMAIL_OUTBOX_DIR está vacía: la app usaría Resend de verdad (plan §5.7).");
  return path.resolve(dir);
}

export function authorizedEmail(): string {
  const value = (process.env.AUTHORIZED_EMAIL ?? "").trim();
  if (!value) throw new Error("Falta AUTHORIZED_EMAIL (web/.env.local en el portátil, ci.yml en la CI; plan §5.8).");
  return value;
}

/** Menor que el límite de cada prueba (30 s), para que un corte de red falle con un error de conexión. */
export const CONNECT_TIMEOUT_MS = 10_000;

export async function withDb<T>(work: (client: Client) => Promise<T>): Promise<T> {
  if (process.env.BASE_URL) throw new Error("Nunca se toca la base contra BASE_URL (plan §5.8).");
  if (!process.env.DATABASE_URL) throw new Error("Falta DATABASE_URL, la base de las E2E (plan §5.8).");
  // DBG-003: sin límite de conexión (0), un corte de red se volvía un "Test timeout of 30000ms exceeded" sin causa.
  const client = new Client({ connectionString: process.env.DATABASE_URL, connectionTimeoutMillis: CONNECT_TIMEOUT_MS });
  await client.connect();
  try {
    return await work(client);
  } finally {
    await client.end();
  }
}

/**
 * Estado limpio antes de cada prueba que pide códigos (plan §5.8). Desde P-5 se vacía siempre access_code_requests
 * (si la tabla falta, falta la migración). login_lockout llega en P-9: se vacía solo si ya existe.
 */
export async function resetAccessTables(): Promise<void> {
  outboxDir(); // se detiene antes de tocar nada si la configuración no es la de pruebas
  await withDb(async (db) => {
    await db.query("DELETE FROM access_codes");
    await db.query("DELETE FROM sessions");
    await db.query("DELETE FROM access_code_requests");
    const found = await db.query("SELECT to_regclass('login_lockout') IS NOT NULL AS exists");
    if (found.rows[0].exists) await db.query("DELETE FROM login_lockout");
  });
}

export type AccessCodeRow = {
  code_hash: string;
  created_at: Date;
  expires_at: Date;
  used_at: Date | null;
  voided_at: Date | null;
};

export async function readAccessCodes(): Promise<AccessCodeRow[]> {
  return withDb(async (db) => {
    const result = await db.query("SELECT code_hash, created_at, expires_at, used_at, voided_at FROM access_codes");
    return result.rows as AccessCodeRow[];
  });
}

/** Momentos de los pedidos de código aceptados (plan §5.5, tabla access_code_requests). */
export async function readCodeRequests(): Promise<Date[]> {
  return withDb(async (db) => {
    const result = await db.query("SELECT requested_at FROM access_code_requests ORDER BY requested_at");
    return result.rows.map((row) => row.requested_at as Date);
  });
}

/** HMAC-SHA256 en hexadecimal con AUTH_HASH_SECRET (plan §5.6). */
export function expectedHash(value: string): string {
  const secret = process.env.AUTH_HASH_SECRET;
  if (!secret) throw new Error("Falta AUTH_HASH_SECRET (plan §2.3).");
  return createHmac("sha256", secret).update(value).digest("hex");
}

/** Nombres de los archivos de la carpeta de correos, en orden de tiempo. Si aún no existe, ninguno. */
export async function listOutbox(): Promise<string[]> {
  try {
    return (await readdir(outboxDir())).sort();
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return [];
    throw error;
  }
}

export async function newOutboxFiles(before: string[]): Promise<string[]> {
  return (await listOutbox()).filter((name) => !before.includes(name));
}

export type OutboxMail = { from: string; to: string; subject: string; text: string };

export async function readOutboxMail(name: string): Promise<OutboxMail> {
  return JSON.parse(await readFile(path.join(outboxDir(), name), "utf8")) as OutboxMail;
}
