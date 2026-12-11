import { NextResponse, type NextRequest } from "next/server";
import { getDb } from "@/db/client";
import { findValidSession } from "@/server/auth/session";
import { SESSION_COOKIE_NAME } from "@/server/auth/session-cookie";

/**
 * Protege el panel: sigue solo quien trae la cookie de una sesión vigente; los demás van a la
 * pantalla de entrada. Si la base falla, también (se falla cerrado).
 */
export async function proxy(request: NextRequest) {
  try {
    const signedIn = await findValidSession(getDb(), request.cookies.get(SESSION_COOKIE_NAME)?.value, {
      now: new Date(),
      hashSecret: process.env.AUTH_HASH_SECRET,
    });
    if (signedIn) return NextResponse.next();
  } catch {
    // Sin poder comprobar la sesión, se trata como si no la hubiera.
  }

  const response = NextResponse.redirect(new URL("/login", request.url), 307);
  response.headers.set("Cache-Control", "no-store");
  return response;
}

// Solo el panel: sin matcher correría en todas las peticiones, también en /styles.css.
export const config = {
  matcher: ["/admin", "/admin/:path*"],
};
