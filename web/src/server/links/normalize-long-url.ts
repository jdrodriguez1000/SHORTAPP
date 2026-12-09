/**
 * Dirección normalizada (C-015): con ella se compara para no repetir una dirección larga.
 * Se lee con `new URL`, igual que la validación, la redirección y el navegador (plan §5.1.2):
 * esquema y dominio en minúsculas y sin una barra final en la ruta; lo demás queda tal cual.
 * Lo que va después del dominio se devuelve con sus tildes (decodeURI): así `ñ` no ocupa 6 caracteres.
 */
export function normalizeLongUrl(longUrl: string): string {
  // longUrl ya está validada: `new URL` no lanza.
  const url = new URL(longUrl);
  const credentials = url.username || url.password ? `${url.username}${url.password ? `:${url.password}` : ""}@` : "";
  const pathWithoutTrailingSlash = url.pathname.endsWith("/") ? url.pathname.slice(0, -1) : url.pathname;
  return `${url.protocol}//${credentials}${url.host}${withAccents(`${pathWithoutTrailingSlash}${url.search}${url.hash}`)}`;
}

/** Devuelve las letras con tilde que `new URL` codificó; si hay un `%` mal formado, deja el texto como está. */
function withAccents(encoded: string): string {
  try {
    return decodeURI(encoded);
  } catch {
    return encoded;
  }
}
