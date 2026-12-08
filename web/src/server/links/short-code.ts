import { randomInt } from "node:crypto";

// Letras minúsculas, mayúsculas y números (A-002); cada código tiene 6 (A-001).
const ALPHABET = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
const CODE_LENGTH = 6;
const DEFAULT_MAX_ATTEMPTS = 5;

/** Crea un código corto al azar, eligiendo cada carácter con el azar seguro de Node.js. */
export function generateShortCode(): string {
  let code = "";
  for (let i = 0; i < CODE_LENGTH; i++) {
    code += ALPHABET[randomInt(ALPHABET.length)];
  }
  return code;
}

/**
 * Pide códigos hasta encontrar uno que ningún enlace use todavía.
 * Si los `maxAttempts` códigos ya existen, lanza SHORT_CODE_EXHAUSTED.
 */
export async function generateUniqueShortCode(deps: {
  generate: () => string;
  exists: (code: string) => Promise<boolean>;
  maxAttempts?: number;
}): Promise<string> {
  const maxAttempts = deps.maxAttempts ?? DEFAULT_MAX_ATTEMPTS;
  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    const code = deps.generate();
    if (!(await deps.exists(code))) return code;
  }
  throw new Error("SHORT_CODE_EXHAUSTED");
}
