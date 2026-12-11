import { getDb } from "@/db/client";
import { requestAccessCodeHandler } from "@/server/auth/request-access-code-handler";
import { getEmailSender } from "@/server/email/email-sender";
import { jsonResponse } from "@/server/http/json";

// POST /api/login/code: pide un código de acceso para el correo escrito en la pantalla de entrada.
export async function POST(request: Request) {
  try {
    return await requestAccessCodeHandler(request, {
      db: getDb(),
      authorizedEmail: process.env.AUTHORIZED_EMAIL,
      hashSecret: process.env.AUTH_HASH_SECRET,
      sendEmail: getEmailSender({
        EMAIL_OUTBOX_DIR: process.env.EMAIL_OUTBOX_DIR,
        RESEND_API_KEY: process.env.RESEND_API_KEY,
      }),
    });
  } catch {
    // getDb() lanza si falta DATABASE_URL: se responde el mismo 500 que cualquier error inesperado.
    return jsonResponse({ error: "INTERNAL_ERROR" }, 500);
  }
}
