import type { Db } from "@/db/client";
import { findValidSession } from "@/server/auth/session";
import { readSessionToken } from "@/server/auth/session-cookie";
import { jsonResponse, readJsonBody } from "@/server/http/json";
import { createLink } from "./create-link";
import { generateShortCode } from "./short-code";
import { validateLinkInput } from "./validate-link-input";

/**
 * Atiende POST /api/links: revisa la sesión, lee el cuerpo, valida y crea el enlace.
 * Nunca lanza: cualquier error inesperado responde 500.
 */
export async function createLinkHandler(
  request: Request,
  deps: {
    db: Db;
    hashSecret: string | undefined;
    now?: () => Date;
    generateCode?: () => string;
  },
): Promise<Response> {
  try {
    const now = deps.now ?? (() => new Date());
    const signedIn = await findValidSession(deps.db, readSessionToken(request.headers.get("cookie")), {
      now: now(),
      hashSecret: deps.hashSecret,
    });
    if (!signedIn) return jsonResponse({ error: "UNAUTHORIZED" }, 401);

    const parsed = await readJsonBody(request);
    if (!parsed) return jsonResponse({ error: "INVALID_BODY" }, 400);

    const validation = validateLinkInput(parsed.body);
    if (!validation.ok) return jsonResponse({ error: "VALIDATION_FAILED", fields: validation.fields }, 400);

    const result = await createLink(deps.db, validation.value, {
      now,
      generateCode: deps.generateCode ?? generateShortCode,
    });
    if (result.kind === "duplicate") return jsonResponse({ error: "DUPLICATE_LONG_URL" }, 409);

    const { link } = result;
    return jsonResponse(
      {
        shortCode: link.shortCode,
        shortUrl: `${new URL(request.url).origin}/${link.shortCode}`,
        longUrl: link.longUrl,
        description: link.description,
      },
      201,
    );
  } catch {
    return jsonResponse({ error: "INTERNAL_ERROR" }, 500);
  }
}
