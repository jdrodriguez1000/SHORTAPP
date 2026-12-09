import { getDb } from "@/db/client";
import { createLinkHandler } from "@/server/links/create-link-handler";

// POST /api/links: crea un enlace con la dirección larga y la descripción del formulario.
export async function POST(request: Request) {
  return createLinkHandler(request, {
    db: getDb(),
    adminUser: process.env.ADMIN_USER,
    adminKey: process.env.ADMIN_KEY,
  });
}
