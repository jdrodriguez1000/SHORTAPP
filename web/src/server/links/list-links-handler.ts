import type { Db } from "@/db/client";
import { findValidSession } from "@/server/auth/session";
import { readSessionToken } from "@/server/auth/session-cookie";
import { jsonResponse } from "@/server/http/json";
import { listLinks, parsePage } from "./list-links";

/**
 * Atiende GET /api/links: revisa la sesión, lee el número de página y entrega esa página de enlaces.
 * Nunca lanza: cualquier error inesperado responde 500.
 */
export async function listLinksHandler(
  request: Request,
  deps: { db: Db; hashSecret: string | undefined; now?: () => Date },
): Promise<Response> {
  try {
    const now = deps.now ?? (() => new Date());
    const signedIn = await findValidSession(deps.db, readSessionToken(request.headers.get("cookie")), {
      now: now(),
      hashSecret: deps.hashSecret,
    });
    if (!signedIn) return jsonResponse({ error: "UNAUTHORIZED" }, 401);

    const url = new URL(request.url);
    const result = await listLinks(deps.db, parsePage(url.searchParams.getAll("page")));

    return jsonResponse(
      {
        links: result.links.map((link) => ({
          shortCode: link.shortCode,
          shortUrl: `${url.origin}/${link.shortCode}`,
          longUrl: link.longUrl,
          description: link.description,
          createdAt: link.createdAt.toISOString(),
        })),
        page: result.page,
        pageCount: result.pageCount,
      },
      200,
    );
  } catch {
    return jsonResponse({ error: "INTERNAL_ERROR" }, 500);
  }
}
