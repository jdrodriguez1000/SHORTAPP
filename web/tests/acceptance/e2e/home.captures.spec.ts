// Capturas de la página de inicio para la revisión visual del designer (VS-001, lote 1).
// Único estado del inicio (plan §5.4: AppHeader sin sección), en claro y oscuro
// (prefers-color-scheme emulado), a 1366 × 768 y a 320 px de ancho.
// Salida: _project/slices/VS-001/evidence/capturas/lote-1/. No son pruebas de aceptación:
// en la CI no corren (no hace falta subir capturas desde allí).
import { expect, test } from "@playwright/test";
import {
  blurAndScrollTop,
  CAPTURE_SCHEMES,
  CAPTURE_SIZES,
  captureDir,
  saveCapture,
  useSizeAndScheme,
} from "./capture-support";
import { BRAND_TEXT } from "./home-checks";

const OUTPUT_DIR = captureDir("VS-001", "lote-1");

// El inicio solo se captura en el ancho de referencia del portátil y en el mínimo.
const sizes = CAPTURE_SIZES.filter((size) => size.name === "1366" || size.name === "320");

test.describe("Capturas del inicio", () => {
  test.skip(!!process.env.CI, "Las capturas se toman en local, no en la CI.");
  // Contra la previsualización (BASE_URL, plan §3 P-10) no se toman: pisarían las capturas locales del lote 1.
  test.skip(!!process.env.BASE_URL, "Con BASE_URL no se toman capturas (P-10 solo corre pruebas de aceptación).");

  for (const size of sizes) {
    for (const scheme of CAPTURE_SCHEMES) {
      test(`captura inicio — ${size.name} — ${scheme.name}`, async ({ page }) => {
        // Estado explícito de cada captura: tamaño, modo, arriba del todo y sin foco.
        await useSizeAndScheme(page, size, scheme);
        await page.goto("/");
        // Solo se captura la página de ShortApp, nunca otra (p. ej. la de la plantilla).
        await expect(page.getByTestId("app-brand")).toHaveText(BRAND_TEXT);
        await blurAndScrollTop(page);
        await saveCapture(page, OUTPUT_DIR, `inicio-${size.name}-${scheme.name}`);
      });
    }
  }
});
