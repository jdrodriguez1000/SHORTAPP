const MAX_EMAIL_LENGTH = 254;

// Solo espacios y tabuladores de los extremos (trim() quitaría además saltos de línea y espacios duros).
export const OUTER_BLANKS = /^[ \t]+|(?<![ \t])[ \t]+$/g;

// Algo antes de una sola @, y después un dominio con al menos un punto.
const EMAIL_SHAPE = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9-]*\.[A-Za-z0-9.-]*$/;

/** Revisa la forma del correo escrito y lo devuelve sin los espacios de los extremos (plan VS-002 §5.2). */
export function parseEmail(input: unknown): { ok: true; email: string } | { ok: false } {
  const email = typeof input === "string" ? input.replace(OUTER_BLANKS, "") : "";
  if (email.length > MAX_EMAIL_LENGTH || !EMAIL_SHAPE.test(email)) return { ok: false };
  return { ok: true, email };
}

/** Compara con el correo autorizado sin distinguir mayúsculas (C-011). */
export function isAuthorizedEmail(email: string, authorizedEmail: string): boolean {
  return email.toLowerCase() === authorizedEmail.trim().toLowerCase();
}
