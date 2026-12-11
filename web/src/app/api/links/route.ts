import { getDb } from "@/db/client";
import { jsonResponse } from "@/server/http/json";
import { createLinkHandler } from "@/server/links/create-link-handler";

// POST /api/links: crea un enlace con la dirección larga y la descripción del formulario.
export async function POST(request: Request) {
  try {
    return await createLinkHandler(request, { db: getDb(), hashSecret: process.env.AUTH_HASH_SECRET });
  } catch {
    // getDb() lanza si falta DATABASE_URL: se responde el mismo 500 que cualquier error inesperado.
    return jsonResponse({ error: "INTERNAL_ERROR" }, 500);
  }
}
