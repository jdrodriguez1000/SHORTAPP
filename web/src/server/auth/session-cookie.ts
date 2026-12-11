export const SESSION_COOKIE_NAME = "shortapp_session";

/**
 * Arma la cookie de sesión: dura 7 días, el JavaScript de la página no la puede leer (HttpOnly)
 * y no viaja en envíos desde otros sitios (SameSite=Lax). Con secure, solo viaja por https.
 */
export function buildSessionCookie(token: string, options: { secure: boolean }): string {
  const cookie = `${SESSION_COOKIE_NAME}=${token}; Path=/; Max-Age=604800; HttpOnly; SameSite=Lax`;
  return options.secure ? `${cookie}; Secure` : cookie;
}

/** Saca el token del encabezado Cookie, que trae todas las cookies separadas por ";". */
export function readSessionToken(cookieHeader: string | null): string | undefined {
  const prefix = `${SESSION_COOKIE_NAME}=`;
  const found = cookieHeader
    ?.split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith(prefix));
  return found?.slice(prefix.length);
}
