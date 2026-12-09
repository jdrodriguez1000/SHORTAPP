// Comprobaciones de la ronda 2 de la revisión de cierre (VS-001, D-026), paso R2-2 (SEC-1): encabezados de seguridad
// en todas las respuestas. Las usa review-round-2.spec.ts; están en un módulo aparte para correrlas también contra
// una referencia y contra daños a propósito (autorrevisión del tester, punto 9), sin repetirlas.
// Contrato: plan VS-001 §5.4, párrafo "Encabezados de seguridad en todas las respuestas": toda respuesta lleva
// X-Frame-Options: DENY · Content-Security-Policy: frame-ancestors 'none' · X-Content-Type-Options: nosniff ·
// Referrer-Policy: strict-origin-when-cross-origin, y se comprueban como mínimo en GET / (200), GET /admin sin clave
// (401) y con clave (200), POST /api/links (201 y 400), GET /{código existente} (307) y GET /{código inexistente} (404).
// Se usa el request de Playwright (sin navegador, sin seguir redirecciones). Usuario y clave: del entorno (§5.6).
import { expect, type APIRequestContext, type APIResponse } from "@playwright/test";
import { adminCredentials, basicHeader } from "./admin-access-checks";
import { createLinkViaApi } from "./open-link-checks";
import { withRun } from "./shorten-checks";

/** Los 4 encabezados exactos del contrato (nombre en minúsculas, como los entrega Playwright → valor). */
export const SECURITY_HEADERS = {
  "x-frame-options": "DENY",
  "content-security-policy": "frame-ancestors 'none'",
  "x-content-type-options": "nosniff",
  "referrer-policy": "strict-origin-when-cross-origin",
} as const;

/** Código que nunca existe (tiene un carácter fuera de A-002), aunque la base de desarrollo se reutilice. */
const MISSING_CODE_PATH = "/aB3x-9";

function authorization(): string {
  const { username, password } = adminCredentials();
  return basicHeader(`${username}:${password}`);
}

/** Los 4 encabezados de la respuesta, leídos juntos y comparados una sola vez con el contrato. */
export function expectSecurityHeaders(response: APIResponse, expectedStatus: number, what: string): void {
  expect(response.status(), `${what}: código HTTP (plan §5.4)`).toBe(expectedStatus);
  const headers = response.headers();
  const found = Object.fromEntries(Object.keys(SECURITY_HEADERS).map((name) => [name, headers[name]]));
  expect(found, `${what}: los 4 encabezados de seguridad, exactos (plan §5.4, ronda 2, SEC-1)`).toEqual(SECURITY_HEADERS);
}

export type SecurityResponseCase = {
  name: string;
  status: number;
  run: (request: APIRequestContext) => Promise<APIResponse>;
};

export const securityResponseCases: SecurityResponseCase[] = [
  { name: "GET / (200)", status: 200, run: (request) => request.get("/", { maxRedirects: 0 }) },
  { name: "GET /admin sin clave (401)", status: 401, run: (request) => request.get("/admin", { maxRedirects: 0 }) },
  {
    name: "GET /admin con clave (200)",
    status: 200,
    run: (request) => request.get("/admin", { maxRedirects: 0, headers: { Authorization: authorization() } }),
  },
  {
    name: "POST /api/links creado (201)",
    status: 201,
    run: (request) =>
      request.post("/api/links", {
        maxRedirects: 0,
        headers: { Authorization: authorization() },
        data: { longUrl: withRun("https://ejemplo.com/encabezados"), description: "Encabezados SEC-1" },
      }),
  },
  {
    name: "POST /api/links con campos inválidos (400)",
    status: 400,
    run: (request) =>
      request.post("/api/links", {
        maxRedirects: 0,
        headers: { Authorization: authorization() },
        data: { longUrl: "", description: "" },
      }),
  },
  {
    name: "GET de un código existente, sin seguir la redirección (307)",
    status: 307,
    run: async (request) => {
      const created = await createLinkViaApi(request, withRun("https://ejemplo.com/encabezados-307"), "Encabezados 307");
      return request.get(`/${created.shortCode}`, { maxRedirects: 0 });
    },
  },
  {
    name: "GET de un código inexistente (404)",
    status: 404,
    run: (request) => request.get(MISSING_CODE_PATH, { maxRedirects: 0 }),
  },
];
