export type LinkInput = { longUrl: string; description: string };

export type LinkInputErrors = {
  longUrl?: "INVALID_FORMAT" | "TOO_LONG";
  description?: "REQUIRED" | "TOO_LONG";
};

export type LinkInputResult = { ok: true; value: LinkInput } | { ok: false; fields: LinkInputErrors };

const MAX_LONG_URL_LENGTH = 2048;
const MAX_DESCRIPTION_LENGTH = 150;

// Al inicio y al final de la dirección se quitan espacios, tabuladores, saltos de línea y retornos de carro.
const URL_EDGE_BLANKS = /^[ \t\n\r]+|[ \t\n\r]+$/g;
// En la descripción solo se quitan los espacios.
const DESCRIPTION_EDGE_SPACES = /^ +| +$/g;
// Un dominio necesita al menos un punto con texto a cada lado (ejemplo.com).
const DOMAIN_WITH_DOT = /[^.]\.[^.]/;

/** Lee un campo del cuerpo; si el cuerpo no es un objeto o el campo no es texto, lo trata como vacío. */
function readText(body: unknown, field: string): string {
  if (typeof body !== "object" || body === null) return "";
  const value = (body as Record<string, unknown>)[field];
  return typeof value === "string" ? value : "";
}

function hasValidFormat(longUrl: string): boolean {
  const lower = longUrl.toLowerCase();
  if (!lower.startsWith("http://") && !lower.startsWith("https://")) return false;
  if (/\s/.test(longUrl)) return false;
  try {
    return DOMAIN_WITH_DOT.test(new URL(longUrl).hostname);
  } catch {
    return false;
  }
}

function checkLongUrl(longUrl: string): LinkInputErrors["longUrl"] {
  if (!hasValidFormat(longUrl)) return "INVALID_FORMAT";
  if (longUrl.length > MAX_LONG_URL_LENGTH) return "TOO_LONG";
  return undefined;
}

function checkDescription(description: string): LinkInputErrors["description"] {
  if (description === "") return "REQUIRED";
  if (Array.from(description).length > MAX_DESCRIPTION_LENGTH) return "TOO_LONG";
  return undefined;
}

/** Revisa la dirección larga y la descripción que llegan del formulario (reglas del plan §5.1.1). */
export function validateLinkInput(body: unknown): LinkInputResult {
  const longUrl = readText(body, "longUrl").replace(URL_EDGE_BLANKS, "");
  const description = readText(body, "description").replace(DESCRIPTION_EDGE_SPACES, "");

  const fields: LinkInputErrors = {};
  const longUrlError = checkLongUrl(longUrl);
  const descriptionError = checkDescription(description);
  if (longUrlError) fields.longUrl = longUrlError;
  if (descriptionError) fields.description = descriptionError;

  if (longUrlError || descriptionError) return { ok: false, fields };
  return { ok: true, value: { longUrl, description } };
}
