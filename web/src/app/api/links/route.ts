import { getDb } from "@/db/client";
import { jsonResponse } from "@/server/http/json";
import { createLinkHandler } from "@/server/links/create-link-handler";
import { listLinksHandler } from "@/server/links/list-links-handler";

// GET /api/links?page=N: entrega una página de enlaces activos, del más reciente al más antiguo.
export async function GET(request: Request) {
  try {
    return await listLinksHandler(request, { db: getDb(), hashSecret: process.env.AUTH_HASH_SECRET });
  } catch {
    // getDb() lanza si falta DATABASE_URL: se responde el mismo 500 que cualquier error inesperado.
    return jsonResponse({ error: "INTERNAL_ERROR" }, 500);
  }
}

// POST /api/links: crea un enlace con la dirección larga y la descripción del formulario.
export async function POST(request: Request) {
  try {
    return await createLinkHandler(request, { db: getDb(), hashSecret: process.env.AUTH_HASH_SECRET });
  } catch {
    // getDb() lanza si falta DATABASE_URL: se responde el mismo 500 que cualquier error inesperado.
    return jsonResponse({ error: "INTERNAL_ERROR" }, 500);
  }
}
