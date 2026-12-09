// Capturas del formulario para acortar, para la revisión visual del designer (VS-001, lote 3, paso P-4).
// Estado que construye este lote (F-001 §5.2): 3 "Vacío", con el foco en "Dirección larga" como dice la tabla.
// Anchos 1366, 1024, 640 y 320; claro y oscuro (prefers-color-scheme emulado).
// Salida: _project/slices/VS-001/evidence/capturas/lote-3/. No son pruebas de aceptación.
// Igual que en el lote 2: las capturas salen de la app COMPILADA (no de next dev, que pinta el botón "N").
// Solo corren con CAPTURES=1 y CI=true (la configuración usa "npm run start" cuando existe CI).
import path from "node:path";
import { expect, test } from "@playwright/test";
import { expectEmptyState, longUrlInput, openPanel } from "./shorten-form-checks";

const OUTPUT_DIR = path.resolve(__dirname, "../../../../_project/slices/VS-001/evidence/capturas/lote-3");

const sizes = [
  { name: "1366", viewport: { width: 1366, height: 768 } },
  { name: "1024", viewport: { width: 1024, height: 768 } },
  { name: "640", viewport: { width: 640, height: 800 } },
  { name: "320", viewport: { width: 320, height: 568 } },
] as const;
const schemes = [
  { name: "claro", colorScheme: "light" },
  { name: "oscuro", colorScheme: "dark" },
] as const;

test.describe("Capturas del formulario para acortar", () => {
  test.skip(process.env.CAPTURES !== "1", "Las capturas se toman a pedido (CAPTURES=1), con la app compilada.");
  test.skip(!process.env.CI, "Con CI=true la configuración levanta la app compilada (npm run start).");

  for (const size of sizes) {
    for (const scheme of schemes) {
      test(`captura estado 3 vacío — ${size.name} — ${scheme.name}`, async ({ page }) => {
        // Cada captura fija aquí su tamaño, su modo, su acceso, su desplazamiento y su foco.
        await page.setViewportSize(size.viewport);
        await page.emulateMedia({ colorScheme: scheme.colorScheme });
        await openPanel(page);
        await expectEmptyState(page);
        await page.evaluate(() => window.scrollTo(0, 0));
        // Foco explícito en "Dirección larga" (estado 3), no heredado.
        await longUrlInput(page).focus();
        await expect(longUrlInput(page), "estado 3: foco en Dirección larga").toBeFocused();
        await expect(page.locator("nextjs-portal"), "captura de la app compilada, no de next dev").toHaveCount(0);
        await page.screenshot({
          path: path.join(OUTPUT_DIR, `estado-3-vacio-${size.name}-${scheme.name}.png`),
          fullPage: true,
        });
      });
    }
  }
});
