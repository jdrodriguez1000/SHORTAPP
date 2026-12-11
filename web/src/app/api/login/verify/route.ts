import { getDb } from "@/db/client";
import { verifyAccessCodeHandler } from "@/server/auth/verify-access-code-handler";
import { jsonResponse } from "@/server/http/json";

// POST /api/login/verify: comprueba el código escrito en la pantalla de entrada y abre la sesión.
export async function POST(request: Request) {
  try {
    return await verifyAccessCodeHandler(request, { db: getDb(), hashSecret: process.env.AUTH_HASH_SECRET });
  } catch {
    // getDb() lanza si falta DATABASE_URL: se responde el mismo 500 que cualquier error inesperado.
    return jsonResponse({ error: "INTERNAL_ERROR" }, 500);
  }
}
