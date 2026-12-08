// Partes de la dirección (plan §5.1.2): esquema y autoridad (hasta el primer "/", "?" o "#"),
// ruta (hasta "?" o "#") y el resto (parámetros y fragmento).
const URL_PARTS = /^([^:]+:\/\/[^/?#]*)([^?#]*)(.*)$/;

/**
 * Dirección normalizada (C-015): con ella se compara para no repetir una dirección larga.
 * Esquema y dominio en minúsculas y sin una barra final en la ruta; lo demás queda tal cual.
 */
export function normalizeLongUrl(longUrl: string): string {
  // longUrl ya está validada: siempre empieza por http:// o https://, así que siempre encaja.
  const [, schemeAndAuthority, path, rest] = URL_PARTS.exec(longUrl)!;
  const pathWithoutTrailingSlash = path.endsWith("/") ? path.slice(0, -1) : path;
  return schemeAndAuthority.toLowerCase() + pathWithoutTrailingSlash + rest;
}
