import type { Db } from "@/db/client";
import type { EmailSender } from "@/server/email/email-sender";
import { jsonResponse, readJsonBody } from "@/server/http/json";
import { createAccessCode, voidAccessCode } from "./access-code";
import { buildAccessCodeEmail } from "./access-code-email";
import { isAuthorizedEmail, parseEmail } from "./email";

const MIN_SECRET_LENGTH = 32;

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
async function sendNewCode(to: string, secret: string, deps: Deps): Promise<boolean> {
  const now = deps.now?.() ?? new Date();
  const { id, code } = await createAccessCode(deps.db, { now, hashSecret: secret, generateCode: deps.generateCode });
  try {
    await deps.sendEmail(buildAccessCodeEmail(to, code));
    return true;
  } catch {
    await voidAccessCode(deps.db, id, now);
    return false;
  }
}

/**
 * Atiende POST /api/login/code: revisa la configuración, el cuerpo y el correo, y envía el código solo al autorizado.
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

    const isOwner = isAuthorizedEmail(typed.email, config.authorizedEmail);
    if (isOwner && !(await sendNewCode(config.authorizedEmail, config.secret, deps))) {
      return jsonResponse({ error: "EMAIL_SEND_FAILED" }, 503);
    }
    return jsonResponse({ email: typed.email }, 200);
  } catch {
    return jsonResponse({ error: "INTERNAL_ERROR" }, 500);
  }
}
