import type { Db } from "@/db/client";
import type { EmailSender } from "@/server/email/email-sender";
import { jsonResponse, readJsonBody } from "@/server/http/json";
import { createAccessCode, voidAccessCode } from "./access-code";
import { buildAccessCodeEmail } from "./access-code-email";
import { withAccessLock } from "./access-lock";
import { checkCodeRequestLimits, recordCodeRequest } from "./code-request-limits";
import { isAuthorizedEmail, parseEmail } from "./email";

export const MIN_SECRET_LENGTH = 32;

type Deps = {
  db: Db;
  authorizedEmail: string | undefined;
  hashSecret: string | undefined;
  sendEmail: EmailSender;
  now?: () => Date;
  generateCode?: () => string;
};

/** El correo autorizado y el secreto de las huellas; null si falta alguno o el secreto es corto. */
function readConfig(deps: Deps): { authorizedEmail: string; secret: string } | null {
  const authorizedEmail = deps.authorizedEmail?.trim();
  const secret = deps.hashSecret ?? "";
  return authorizedEmail && secret.length >= MIN_SECRET_LENGTH ? { authorizedEmail, secret } : null;
}

/** Crea un código y lo envía; si el envío falla, lo anula y devuelve false. */
async function sendNewCode(tx: Db, to: string, secret: string, now: Date, deps: Deps): Promise<boolean> {
  const { id, code } = await createAccessCode(tx, { now, hashSecret: secret, generateCode: deps.generateCode });
  try {
    await deps.sendEmail(buildAccessCodeEmail(to, code));
    return true;
  } catch {
    await voidAccessCode(tx, id, now);
    return false;
  }
}

/** Con un correo de formato válido: respeta el límite, envía solo al autorizado y anota el pedido aceptado. */
async function acceptCodeRequest(
  email: string,
  config: { authorizedEmail: string; secret: string },
  deps: Deps,
): Promise<Response> {
  // El límite se revisa antes de mirar cuál es el correo: así cuenta igual para todos (C-020).
  const now = deps.now?.() ?? new Date();
  // Revisar, enviar y anotar van dentro del candado: de pedidos a la vez, cada uno ve lo que anotó el anterior.
  return withAccessLock(deps.db, async (tx) => {
    const limit = await checkCodeRequestLimits(tx, now);
    if (limit) return jsonResponse({ error: limit }, 429);

    const isOwner = isAuthorizedEmail(email, config.authorizedEmail);
    if (isOwner && !(await sendNewCode(tx, config.authorizedEmail, config.secret, now, deps))) {
      return jsonResponse({ error: "EMAIL_SEND_FAILED" }, 503);
    }
    await recordCodeRequest(tx, now);
    return jsonResponse({ email }, 200);
  });
}

/**
 * Atiende POST /api/login/code: revisa la configuración, el cuerpo, el correo y el límite, y envía el código solo al autorizado.
 * A cualquier otro correo le responde igual, para no revelar cuál es el autorizado. Nunca lanza.
 */
export async function requestAccessCodeHandler(request: Request, deps: Deps): Promise<Response> {
  try {
    const config = readConfig(deps);
    if (!config) return jsonResponse({ error: "INTERNAL_ERROR" }, 500);

    const parsed = await readJsonBody(request);
    if (!parsed) return jsonResponse({ error: "INVALID_BODY" }, 400);

    const typed = parseEmail((parsed.body as { email?: unknown } | null)?.email);
    if (!typed.ok) return jsonResponse({ error: "INVALID_EMAIL" }, 400);

    return await acceptCodeRequest(typed.email, config, deps);
  } catch {
    return jsonResponse({ error: "INTERNAL_ERROR" }, 500);
  }
}
