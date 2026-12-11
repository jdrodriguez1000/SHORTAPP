import { getDb } from "@/db/client";
import { messagePageResponse, openShortLinkHandler } from "@/server/links/open-short-link-handler";
import { texts } from "@/ui/texts";

// GET /{shortCode}: abrir la dirección corta lleva a la dirección larga. Es pública: no pide sesión.
export async function GET(_request: Request, { params }: { params: Promise<{ shortCode: string }> }) {
  const { shortCode } = await params;
  try {
    return await openShortLinkHandler(shortCode, { db: getDb() });
  } catch {
    // getDb() lanza si falta DATABASE_URL: se muestra la misma página que con la base caída.
    return messagePageResponse(texts.openFailed, 500);
  }
}
