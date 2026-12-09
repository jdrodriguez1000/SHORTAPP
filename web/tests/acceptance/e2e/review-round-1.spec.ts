// Ronda 1 de la revisión de cierre (VS-001, D-025). Hallazgos de los breakers que se corrigen ahora:
//   BRK-U-1 (paso R1-3): la descripción larga sin espacios no ensancha la página (320 y 1366 px).
//   BRK-U-2 (paso R1-2): un envío desde otro sitio (enctype text/plain) no crea el enlace.
// Rojo esperado antes del código: BRK-U-1 → ancho de la página mayor que el de la ventana (498 > 320, 1539 > 1366);
// BRK-U-2 → el envío ajeno responde 201 y la dirección queda ocupada (el dueño recibe 409).
// BRK-C-2 no va aquí: lo prueba el coder con unitarias.
import { test } from "@playwright/test";
import {
  LONG_DESCRIPTION_CASES,
  scenarioCrossSiteFormRejected,
  scenarioLongDescriptionNoOverflow,
} from "./review-round-1-checks";

test.describe("Ronda 1 — BRK-U-1: descripción con una palabra larga", () => {
  for (const c of LONG_DESCRIPTION_CASES) {
    test(`BRK-U-1 — ${c.name}: tras crear el enlace no hay desplazamiento horizontal`, async ({ page }) => {
      await scenarioLongDescriptionNoOverflow(page, c);
    });
  }
});

test.describe("Ronda 1 — BRK-U-2: envío desde otro sitio", () => {
  test("BRK-U-2 — un formulario text/plain de otro sitio hacia /api/links, con el navegador autenticado, no responde 201 y la dirección sigue libre para el dueño", async ({
    browser,
    request,
    baseURL,
  }) => {
    await scenarioCrossSiteFormRejected(browser, request, baseURL ?? "http://localhost:3000");
  });
});
