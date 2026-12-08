import { getDb } from "@/db/client";
import { openShortLinkHandler } from "@/server/links/open-short-link-handler";

// GET /{shortCode}: abrir la dirección corta lleva a la dirección larga. Es pública: no pide clave.
export async function GET(_request: Request, { params }: { params: Promise<{ shortCode: string }> }) {
  const { shortCode } = await params;
  return openShortLinkHandler(shortCode, { db: getDb() });
}
