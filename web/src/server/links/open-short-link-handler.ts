import { eq } from "drizzle-orm";
import type { Db } from "@/db/client";
import { links } from "@/db/schema";
import { renderMessagePageHtml, type MessagePage } from "@/ui/message-page-html";
import { texts } from "@/ui/texts";

// Forma de un código corto: exactamente 6 caracteres de a-z, A-Z y 0-9 (TC-036).
const SHORT_CODE_SHAPE = /^[A-Za-z0-9]{6}$/;

/** Página de un solo mensaje que ningún navegador ni intermediario guarda. */
export function messagePageResponse(page: MessagePage, status: number): Response {
  return new Response(renderMessagePageHtml(page), {
    status,
    headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" },
  });
}

/**
 * Atiende GET /{shortCode}, la redirección pública (plan §5.4): si el código existe, lleva a la
 * dirección larga con una redirección temporal (307) que no se guarda, para que cada apertura
 * vuelva a la app. Si no existe, muestra "Enlace no encontrado". Nunca lanza.
 */
export async function openShortLinkHandler(shortCode: string, deps: { db: Db }): Promise<Response> {
  if (!SHORT_CODE_SHAPE.test(shortCode)) return messagePageResponse(texts.linkNotFound, 404);

  try {
    const [link] = await deps.db
      .select({ longUrl: links.longUrl })
      .from(links)
      .where(eq(links.shortCode, shortCode))
      .limit(1);
    if (!link) return messagePageResponse(texts.linkNotFound, 404);

    return new Response(null, {
      status: 307,
      headers: { Location: new URL(link.longUrl).href, "Cache-Control": "no-store" },
    });
  } catch {
    return messagePageResponse(texts.openFailed, 500);
  }
}
