// Capturas de la página de inicio para la revisión visual del designer (VS-001, lote 1).
// Único estado del inicio (plan §5.4: AppHeader sin sección), en claro y oscuro
// (prefers-color-scheme emulado), a 1366 × 768 y a 320 px de ancho.
// Salida: _project/slices/VS-001/evidence/capturas/lote-1/. No son pruebas de aceptación:
// en la CI no corren (no hace falta subir capturas desde allí).
import path from "node:path";
import { expect, test } from "@playwright/test";
import { BRAND_TEXT } from "./home-checks";

const OUTPUT_DIR = path.resolve(
  __dirname,
  "../../../../_project/slices/VS-001/evidence/capturas/lote-1",
);

const sizes = [
  { name: "1366", viewport: { width: 1366, height: 768 } },
  { name: "320", viewport: { width: 320, height: 568 } },
] as const;
const schemes = [
  { name: "claro", colorScheme: "light" },
  { name: "oscuro", colorScheme: "dark" },
] as const;

test.describe("Capturas del inicio", () => {
  test.skip(!!process.env.CI, "Las capturas se toman en local, no en la CI.");
  // Contra la previsualización (BASE_URL, plan §3 P-10) no se toman: pisarían las capturas locales del lote 1.
  test.skip(!!process.env.BASE_URL, "Con BASE_URL no se toman capturas (P-10 solo corre pruebas de aceptación).");

  for (const size of sizes) {
    for (const scheme of schemes) {
      test(`captura inicio — ${size.name} — ${scheme.name}`, async ({ page }) => {
        // Estado explícito de cada captura: tamaño, modo, arriba del todo y sin foco.
        await page.setViewportSize(size.viewport);
        await page.emulateMedia({ colorScheme: scheme.colorScheme });
        await page.goto("/");
        // Solo se captura la página de ShortApp, nunca otra (p. ej. la de la plantilla).
        await expect(page.getByTestId("app-brand")).toHaveText(BRAND_TEXT);
        await page.evaluate(() => {
          (document.activeElement as HTMLElement | null)?.blur();
          window.scrollTo(0, 0);
        });
        await page.screenshot({
          path: path.join(OUTPUT_DIR, `inicio-${size.name}-${scheme.name}.png`),
          fullPage: true,
        });
      });
    }
  }
});
