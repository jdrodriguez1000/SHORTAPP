// Capturas del acceso al panel para la revisión visual del designer (VS-001, lote 2, paso P-3).
// Estados que toca este lote (F-001 §5.2): 2 "Acceso restringido" y el panel tal como queda en P-3
// (AppHeader con sección, título y texto de apoyo; el formulario llega en P-4, así que todavía NO es el estado 3).
// El estado 1 (ventana de usuario y clave) es del navegador: no se captura (F-001 §5.1 A).
// Anchos 1366, 1024, 640 y 320; claro y oscuro (prefers-color-scheme emulado).
// Salida: _project/slices/VS-001/evidence/capturas/lote-2/. No son pruebas de aceptación.
// Ajuste aprobado por el usuario (lote 2): las capturas salen de la app COMPILADA, no del modo de desarrollo
// (en dev aparece el botón "N" de Next.js). Solo corren con CAPTURES=1 y CI=true (la configuración usa
// "npm run start" cuando existe CI); el comando exacto está en el reporte del tester del lote 2.
import { expect, test, type Page } from "@playwright/test";
import {
  adminCredentials,
  basicHeader,
  BRAND_TEXT,
  DENIED_HEADING,
  PANEL_HEADING,
  PANEL_SECTION,
} from "./admin-access-checks";
import {
  blurAndScrollTop,
  CAPTURE_SCHEMES,
  CAPTURE_SIZES,
  captureDir,
  expectCompiledApp,
  saveCapture,
  skipUnlessCapturesRequested,
  useSizeAndScheme,
} from "./capture-support";

const OUTPUT_DIR = captureDir("VS-001", "lote-2");

/** Estado explícito de cada captura: arriba del todo y sin foco. Y nunca el modo de desarrollo. */
async function settle(page: Page): Promise<void> {
  await blurAndScrollTop(page);
  await expectCompiledApp(page);
}

test.describe("Capturas del acceso al panel", () => {
  skipUnlessCapturesRequested();

  for (const size of CAPTURE_SIZES) {
    for (const scheme of CAPTURE_SCHEMES) {
      test(`captura acceso restringido (estado 2) — ${size.name} — ${scheme.name}`, async ({ page }) => {
        // Sin usuario ni clave: el navegador sin pantalla cancela la ventana y muestra el cuerpo del 401.
        await useSizeAndScheme(page, size, scheme);
        const response = await page.goto("/admin");
        expect(response?.status(), "solo se captura la página del 401").toBe(401);
        await expect(page.getByTestId("app-brand")).toHaveText(BRAND_TEXT);
        await expect(page.getByRole("heading", { level: 1 })).toHaveText(DENIED_HEADING);
        await settle(page);
        await saveCapture(page, OUTPUT_DIR, `acceso-restringido-${size.name}-${scheme.name}`);
      });

      test(`captura panel P-3 (sin formulario) — ${size.name} — ${scheme.name}`, async ({ page }) => {
        const { username, password } = adminCredentials();
        await page.setExtraHTTPHeaders({ Authorization: basicHeader(`${username}:${password}`) });
        await useSizeAndScheme(page, size, scheme);
        const response = await page.goto("/admin");
        expect(response?.status(), "solo se captura el panel con acceso").toBe(200);
        await expect(page.getByTestId("app-section")).toHaveText(PANEL_SECTION);
        await expect(page.getByRole("heading", { level: 1 })).toHaveText(PANEL_HEADING);
        await settle(page);
        await saveCapture(page, OUTPUT_DIR, `panel-p3-${size.name}-${scheme.name}`);
      });
    }
  }
});
