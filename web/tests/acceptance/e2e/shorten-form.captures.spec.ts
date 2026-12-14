// Capturas del formulario para acortar, para la revisión visual del designer (VS-001, lote 3, paso P-4).
// Estado que construye este lote (F-001 §5.2): 3 "Vacío", con el foco en "Dirección larga" como dice la tabla.
// Anchos 1366, 1024, 640 y 320; claro y oscuro (prefers-color-scheme emulado).
// Salida: _project/slices/VS-003/evidence/capturas/lote-6/ (VS-003 plan §5.9, P-3: desde que el panel muestra el
// listado, esta captura usa los enlaces INVENTADOS de la maqueta, no los de la base `dev`, y no pisa la evidencia de
// VS-001). No son pruebas de aceptación.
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
import { connectPanelWithInventedLinks } from "./link-list-checks";
import { createListSupport, type ListSupport } from "./link-list-support";
import { expectEmptyState, expectLinkListSettled, longUrlInput, openPanel } from "./shorten-form-checks";

const OUTPUT_DIR = captureDir("VS-003", "lote-6");

test.describe("Capturas del formulario para acortar", () => {
  skipUnlessCapturesRequested();

  let support: ListSupport;
  test.beforeAll(async () => {
    test.setTimeout(180_000);
    support = await createListSupport();
  });
  test.afterAll(async () => {
    await support?.close();
  });

  for (const size of CAPTURE_SIZES) {
    for (const scheme of CAPTURE_SCHEMES) {
      test(`captura estado 3 vacío — ${size.name} — ${scheme.name}`, async ({ page }) => {
        // Cada captura fija aquí su tamaño, su modo, su acceso, su desplazamiento y su foco.
        await useSizeAndScheme(page, size, scheme);
        await connectPanelWithInventedLinks(page, support); // enlaces inventados (plan VS-003 §5.9)
        await openPanel(page);
        await expectLinkListSettled(page); // el listado ya respondió: no se captura "Cargando…"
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
