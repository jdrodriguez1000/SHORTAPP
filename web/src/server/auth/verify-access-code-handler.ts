import type { Db } from "@/db/client";
import { jsonResponse, readJsonBody } from "@/server/http/json";
import { MIN_SECRET_LENGTH } from "./request-access-code-handler";
import { buildSessionCookie } from "./session-cookie";
import { verifyAccessCode } from "./verify-access-code";

type Deps = {
  db: Db;
  hashSecret: string | undefined;
  now?: () => Date;
};

/**
 * Atiende POST /api/login/verify: revisa la configuración, el cuerpo y el código.
 * Si el código sirve, responde con la cookie de la sesión nueva. Nunca lanza.
 */
export async function verifyAccessCodeHandler(request: Request, deps: Deps): Promise<Response> {
  try {
    const secret = deps.hashSecret ?? "";
    if (secret.length < MIN_SECRET_LENGTH) return jsonResponse({ error: "INTERNAL_ERROR" }, 500);

    const parsed = await readJsonBody(request);
    if (!parsed) return jsonResponse({ error: "INVALID_BODY" }, 400);

    const now = deps.now?.() ?? new Date();
    const result = await verifyAccessCode(deps.db, parsed.body, { now, hashSecret: secret });
    if (result.kind === "invalidFormat") return jsonResponse({ error: "INVALID_CODE_FORMAT" }, 400);
    if (result.kind === "invalidCode") return jsonResponse({ error: "INVALID_CODE" }, 400);
    if (result.kind === "locked") return jsonResponse({ error: "LOGIN_LOCKED" }, 429);

    // En http://localhost no va Secure, para poder probar en el portátil; publicada siempre es https.
    const secure = new URL(request.url).protocol === "https:";
    return jsonResponse({ status: "SIGNED_IN" }, 200, { "Set-Cookie": buildSessionCookie(result.token, { secure }) });
  } catch {
    return jsonResponse({ error: "INTERNAL_ERROR" }, 500);
  }
}
