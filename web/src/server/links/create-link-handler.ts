import type { Db } from "@/db/client";
import { isAuthorized } from "@/server/admin-auth";
import { createLink } from "./create-link";
import { generateShortCode } from "./short-code";
import { validateLinkInput } from "./validate-link-input";

/** Respuesta JSON que ningún navegador ni intermediario guarda. */
function jsonResponse(body: unknown, status: number, extraHeaders: Record<string, string> = {}): Response {
  return Response.json(body, { status, headers: { "Cache-Control": "no-store", ...extraHeaders } });
}

/** Lee el cuerpo como JSON; si el Content-Type no es application/json o el cuerpo no es JSON, devuelve null. */
async function readJsonBody(request: Request): Promise<{ body: unknown } | null> {
  const mediaType = (request.headers.get("content-type") ?? "").split(";")[0].trim().toLowerCase();
  if (mediaType !== "application/json") return null;
  try {
    return { body: await request.json() };
  } catch {
    return null;
  }
}

/**
 * Atiende POST /api/links: revisa el usuario y la clave, lee el cuerpo, valida y crea el enlace.
 * Nunca lanza: cualquier error inesperado responde 500.
 */
export async function createLinkHandler(
  request: Request,
  deps: {
    db: Db;
    adminUser: string | undefined;
    adminKey: string | undefined;
    now?: () => Date;
    generateCode?: () => string;
  },
): Promise<Response> {
  try {
    if (!isAuthorized(request.headers.get("authorization"), deps.adminUser, deps.adminKey)) {
      return jsonResponse({ error: "UNAUTHORIZED" }, 401, {
        "WWW-Authenticate": 'Basic realm="ShortApp", charset="UTF-8"',
      });
    }

    const parsed = await readJsonBody(request);
    if (!parsed) return jsonResponse({ error: "INVALID_BODY" }, 400);

    const validation = validateLinkInput(parsed.body);
    if (!validation.ok) return jsonResponse({ error: "VALIDATION_FAILED", fields: validation.fields }, 400);

    const result = await createLink(deps.db, validation.value, {
      now: deps.now ?? (() => new Date()),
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
