// Capturas del formulario para acortar, para la revisión visual del designer (VS-001, lote 3, paso P-4).
// Estado que construye este lote (F-001 §5.2): 3 "Vacío", con el foco en "Dirección larga" como dice la tabla.
// Anchos 1366, 1024, 640 y 320; claro y oscuro (prefers-color-scheme emulado).
// Salida: _project/slices/VS-001/evidence/capturas/lote-3/. No son pruebas de aceptación.
// Igual que en el lote 2: las capturas salen de la app COMPILADA (no de next dev, que pinta el botón "N").
// Solo corren con CAPTURES=1 y CI=true (la configuración usa "npm run start" cuando existe CI).
import { expect, test } from "@playwright/test";
import {
  CAPTURE_SCHEMES,
  CAPTURE_SIZES,
  captureDir,
  expectCompiledApp,
  saveCapture,
  skipUnlessCapturesRequested,
  useSizeAndScheme,
} from "./capture-support";
import { expectEmptyState, longUrlInput, openPanel } from "./shorten-form-checks";

const OUTPUT_DIR = captureDir("VS-001", "lote-3");

test.describe("Capturas del formulario para acortar", () => {
  skipUnlessCapturesRequested();

  for (const size of CAPTURE_SIZES) {
    for (const scheme of CAPTURE_SCHEMES) {
      test(`captura estado 3 vacío — ${size.name} — ${scheme.name}`, async ({ page }) => {
        // Cada captura fija aquí su tamaño, su modo, su acceso, su desplazamiento y su foco.
        await useSizeAndScheme(page, size, scheme);
        await openPanel(page);
        await expectEmptyState(page);
        await page.evaluate(() => window.scrollTo(0, 0));
        // Foco explícito en "Dirección larga" (estado 3), no heredado.
        await longUrlInput(page).focus();
        await expect(longUrlInput(page), "estado 3: foco en Dirección larga").toBeFocused();
        await expectCompiledApp(page);
        await saveCapture(page, OUTPUT_DIR, `estado-3-vacio-${size.name}-${scheme.name}`);
      });
    }
  }
});
