// Capturas de los estados nuevos del lote 7 (VS-001, pasos P-8 y P-9), para la revisión visual del designer:
// - F-001 estado 10 "Aviso: dirección repetida" (foco en "Dirección larga", F-001 §5.2);
// - F-002 estado 2 "Enlace no encontrado" (abrir /aB3x-9 sin clave; sin foco);
// - F-002 estado 3 "No se pudo abrir el enlace" (sin foco). Para no hacerle daño a la app ni a su base, esta página no
//   sale de la app en marcha: el documento es el que devuelve el openShortLinkHandler real con una base de pruebas
//   cerrada a propósito (createTestDb + close, plan §5.2), servido en la dirección /aB3xY9 del mismo origen con
//   page.route, así que la hoja /styles.css es la de la app compilada.
// Anchos 1366, 1024, 640 y 320 (D-019); claro y oscuro (prefers-color-scheme emulado).
// Salida: _project/slices/VS-001/evidence/capturas/lote-7/. No son pruebas de aceptación.
// Igual que en los lotes anteriores: solo corren con CAPTURES=1 y CI=true (la configuración levanta la app COMPILADA).
// L-036: antes de cada captura, el mouse se aleja de los controles y se comprueba.
import path from "node:path";
import { expect, test, type Locator, type Page } from "@playwright/test";
import { moveMouseAway } from "./capture-support";
import { NOT_FOUND_PATH } from "./open-link-checks";
import { reachDuplicate } from "./shorten-duplicate-checks";
import { longUrlInput } from "./shorten-form-checks";
import { KNOWN_CODE, NOT_FOUND_PAGE, OPEN_FAILED_PAGE } from "../shared/texts-f002";

const OUTPUT_DIR = path.resolve(__dirname, "../../../../_project/slices/VS-001/evidence/capturas/lote-7");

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

type CaptureState = {
  file: string;
  /** Lleva la pantalla al estado y devuelve el elemento que debe tener el foco, o null si la página no tiene foco. */
  reach: (page: Page) => Promise<Locator | null>;
};

const states: CaptureState[] = [
  {
    file: "f001-estado-10-aviso-repetida",
    reach: async (page) => {
      await reachDuplicate(page);
      await expect(page.getByTestId("duplicate-alert"), "estado 10").toBeVisible();
      return longUrlInput(page);
    },
  },
  {
    file: "f002-estado-2-enlace-no-encontrado",
    reach: async (page) => {
      const response = await page.goto(NOT_FOUND_PATH);
      expect(response?.status(), "solo se captura la página del 404").toBe(404);
      await expect(page.getByRole("heading", { level: 1 }), "estado 2").toHaveText(NOT_FOUND_PAGE.heading);
      return null;
    },
  },
  {
    file: "f002-estado-3-no-se-pudo-abrir",
    reach: async (page) => {
      // Importaciones dentro de la prueba: el archivo carga aunque el módulo de P-9 todavía no exista.
      const { createTestDb } = await import("@/db/test-db");
      const { openShortLinkHandler } = await import("@/server/links/open-short-link-handler");
      const { db, close } = await createTestDb();
      await close();
      const response = await openShortLinkHandler(KNOWN_CODE, { db });
      expect(response.status, "la base cerrada da la página del estado 3 (plan §5.4)").toBe(500);
      const html = await response.text();
      await page.route(`**/${KNOWN_CODE}`, (route) =>
        route.fulfill({ status: 500, contentType: "text/html; charset=utf-8", body: html }),
      );
      await page.goto(`/${KNOWN_CODE}`);
      await expect(page.getByRole("heading", { level: 1 }), "estado 3").toHaveText(OPEN_FAILED_PAGE.heading);
      return null;
    },
  },
];

test.describe("Capturas del lote 7 (aviso de repetida y páginas de F-002)", () => {
  test.skip(process.env.CAPTURES !== "1", "Las capturas se toman a pedido (CAPTURES=1), con la app compilada.");
  test.skip(!process.env.CI, "Con CI=true la configuración levanta la app compilada (npm run start).");

  for (const state of states) {
    for (const size of sizes) {
      for (const scheme of schemes) {
        test(`captura ${state.file} — ${size.name} — ${scheme.name}`, async ({ page }) => {
          // Cada captura fija aquí su tamaño, su modo, su estado, su foco, su desplazamiento y el mouse.
          await page.setViewportSize(size.viewport);
          await page.emulateMedia({ colorScheme: scheme.colorScheme });
          const focusTarget = await state.reach(page);
          if (focusTarget) {
            await focusTarget.focus();
          } else {
            await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
          }
          await page.evaluate(() => window.scrollTo(0, 0));
          await moveMouseAway(page);
          if (focusTarget) {
            await expect(focusTarget, `foco del ${state.file} (F-001 §5.2)`).toBeFocused();
          } else {
            expect(await page.evaluate(() => document.activeElement === document.body), "sin foco").toBe(true);
          }
          expect(await page.evaluate(() => window.scrollY), "captura desde arriba").toBe(0);
          await expect(page.locator("nextjs-portal"), "captura de la app compilada, no de next dev").toHaveCount(0);
          await page.screenshot({
            path: path.join(OUTPUT_DIR, `${state.file}-${size.name}-${scheme.name}.png`),
            fullPage: true,
          });
        });
      }
    }
  }
});
