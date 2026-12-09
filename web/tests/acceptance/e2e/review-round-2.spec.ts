// Ronda 2 de la revisión de cierre (VS-001, D-026), paso R2-2 (SEC-1): encabezados de seguridad en todas las
// respuestas de la app (plan §5.4). Una prueba por respuesta de la lista del contrato.
// Rojo esperado antes del código: falta el encabezado (next.config.ts aún no tiene headers()); la lectura de los 4
// encabezados da todos `undefined`, no un error de red ni de ruta.
// R2-1 (REV-1) está en integration/review-round-2.test.ts.
import { test } from "@playwright/test";
import { expectSecurityHeaders, securityResponseCases } from "./review-round-2-checks";

test.describe("Ronda 2 — SEC-1: encabezados de seguridad en todas las respuestas", () => {
  for (const c of securityResponseCases) {
    test(`SEC-1 — ${c.name}: lleva X-Frame-Options, Content-Security-Policy, X-Content-Type-Options y Referrer-Policy exactos`, async ({
      request,
    }) => {
      expectSecurityHeaders(await c.run(request), c.status, c.name);
    });
  }
});
