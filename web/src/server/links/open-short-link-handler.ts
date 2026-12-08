import type { Db } from "@/db/client";

/** Atiende GET /{shortCode}: la redirección pública (plan §5.4). */
export async function openShortLinkHandler(shortCode: string, deps: { db: Db }): Promise<Response> {
  return new Response(null);
}
