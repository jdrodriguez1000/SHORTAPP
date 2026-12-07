import { createHash, timingSafeEqual } from "node:crypto";

const BASIC_PREFIX = "basic ";

/** Compara dos textos en tiempo constante: la duración no revela cuántas letras coinciden. */
function safeEqual(received: string, expected: string): boolean {
  const receivedHash = createHash("sha256").update(received).digest();
  const expectedHash = createHash("sha256").update(expected).digest();
  return timingSafeEqual(receivedHash, expectedHash);
}

/**
 * Dice si el encabezado Authorization trae el usuario y la clave temporales del panel
 * (adminUser y adminKey, D-005). Cualquier encabezado mal formado da false.
 */
export function isAuthorized(
  authorizationHeader: string | null,
  adminUser: string | undefined,
  adminKey: string | undefined,
): boolean {
  if (!adminUser || !adminKey || !authorizationHeader) return false;
  if (!authorizationHeader.toLowerCase().startsWith(BASIC_PREFIX)) return false;

  const encoded = authorizationHeader.slice(BASIC_PREFIX.length);
  const decoded = Buffer.from(encoded, "base64").toString("utf8");
  const separator = decoded.indexOf(":");
  if (separator === -1) return false;

  const userMatches = safeEqual(decoded.slice(0, separator), adminUser);
  const keyMatches = safeEqual(decoded.slice(separator + 1), adminKey);
  return userMatches && keyMatches;
}
