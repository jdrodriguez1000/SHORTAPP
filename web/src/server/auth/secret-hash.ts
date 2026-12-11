import { createHmac } from "node:crypto";

/**
 * Huella (HMAC-SHA256) de un código o de un token. Es de una sola vía y, sin el secreto,
 * que no está en la base, no se puede calcular solo con los datos guardados (C-019).
 */
export function hashSecret(value: string, secret: string): string {
  return createHmac("sha256", secret).update(value).digest("hex");
}
