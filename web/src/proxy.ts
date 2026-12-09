import { NextResponse, type NextRequest } from "next/server";
import { isAuthorized } from "@/server/admin-auth";
import { renderMessagePageHtml } from "@/ui/message-page-html";
import { texts } from "@/ui/texts";

/**
 * Protege el panel: sin el usuario y la clave temporales responde 401, que hace que el
 * navegador los pida, con la página "Acceso restringido" (lo que se ve al pulsar Cancelar).
 */
export function proxy(request: NextRequest) {
  const authorized = isAuthorized(
    request.headers.get("authorization"),
    process.env.ADMIN_USER,
    process.env.ADMIN_KEY,
  );
  if (authorized) return NextResponse.next();

  return new Response(renderMessagePageHtml(texts.accessDenied), {
    status: 401,
    headers: {
      "WWW-Authenticate": 'Basic realm="ShortApp", charset="UTF-8"',
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}

// Solo el panel: sin matcher correría en todas las peticiones, también en /styles.css.
export const config = {
  matcher: ["/admin", "/admin/:path*"],
};
