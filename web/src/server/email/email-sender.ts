import { randomBytes } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { Resend } from "resend";

/** Un correo de solo texto. */
export type EmailMessage = { to: string; subject: string; text: string };

/** Envía un correo; rechaza si no se pudo enviar. */
export type EmailSender = (message: EmailMessage) => Promise<void>;

const FROM = "ShortApp <onboarding@resend.dev>";
const SEND_TIMEOUT_MS = 10_000;

/** Solo para pruebas: en lugar de enviar, escribe cada correo como un archivo JSON en la carpeta. */
export function createOutboxSender(dir: string): EmailSender {
  return async ({ to, subject, text }) => {
    await mkdir(dir, { recursive: true });
    // El nombre empieza por la hora: ordenar por nombre es ordenar por tiempo.
    const name = `${Date.now()}-${randomBytes(3).toString("hex")}.json`;
    await writeFile(path.join(dir, name), JSON.stringify({ from: FROM, to, subject, text }), "utf8");
  };
}

/** Envía de verdad con Resend; corta la petición si no responde en 10 segundos. */
export function createResendSender(
  apiKey: string,
  client: { emails: Pick<Resend["emails"], "send"> } = new Resend(apiKey),
): EmailSender {
  return async ({ to, subject, text }) => {
    const options = { signal: AbortSignal.timeout(SEND_TIMEOUT_MS) };
    // Resend no lanza: cuando algo falla, la respuesta trae "error".
    const { error } = await client.emails.send({ from: FROM, to, subject, text }, options);
    if (error) throw new Error("EMAIL_SEND_FAILED");
  };
}

/** Elige el envío según las variables de entorno: la carpeta de pruebas manda sobre Resend. */
export function getEmailSender(env: { EMAIL_OUTBOX_DIR?: string; RESEND_API_KEY?: string }): EmailSender {
  if (env.EMAIL_OUTBOX_DIR) return createOutboxSender(env.EMAIL_OUTBOX_DIR);
  if (env.RESEND_API_KEY) return createResendSender(env.RESEND_API_KEY);
  return async () => {
    throw new Error("EMAIL_SEND_FAILED");
  };
}
