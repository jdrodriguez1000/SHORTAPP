// Capturas del listado "Mis enlaces" para la revisión visual del designer (VS-003, lote 2, paso P-3).
// Estados de F-005 §5.2 que construye este lote: 1, 5, 7 y 11, más "Cargando al abrir". Las filas todavía no llevan
// botones (Abrir y Copiar llegan en el lote 4). Datos de la maqueta aprobada (_project/design/F-005/mockup-a.html), todos
// INVENTADOS (plan §5.6, R-5): la base en memoria y los manejadores reales detrás de context.route.
// Anchos 1366, 1024, 640 y 320 (D-019); claro y oscuro (prefers-color-scheme emulado).
// Salida: _project/slices/VS-003/evidence/capturas/lote-2/. No son pruebas de aceptación.
// Solo corren con CAPTURES=1 y CI=true (la configuración levanta la app COMPILADA). Las corre el Manager (plan §2.4):
//   npm run build ; $env:CI="true"; $env:CAPTURES="1"; npx playwright test link-list.captures.spec.ts ;
//   Remove-Item Env:CI, Env:CAPTURES
// L-036: antes de cada captura el mouse se aleja de los controles y se comprueba (settleFocusAndMouse).
// Foco explícito en "Dirección larga" en todos los estados de este lote (F-005 §5.2), puesto aquí y no heredado.
import { test } from "@playwright/test";
import {
  CAPTURE_SCHEMES,
  CAPTURE_SIZES,
  captureDir,
  expectCompiledApp,
  saveCapture,
  settleFocusAndMouse,
  skipUnlessCapturesRequested,
  useSizeAndScheme,
} from "./capture-support";
import { LIST_CAPTURE_STATES } from "./link-list-capture-states";
import { createListSupport, type ListSupport } from "./link-list-support";
import { longUrlInput } from "./shorten-form-checks";

const OUTPUT_DIR = captureDir("VS-003", "lote-2");

test.describe("Capturas del listado, lote 2 (estados 1, 5, 7, 11 y cargando al abrir)", () => {
  skipUnlessCapturesRequested();

  let support: ListSupport;
  test.beforeAll(async () => {
    test.setTimeout(180_000);
    support = await createListSupport();
  });
  test.beforeEach(async () => {
    await support.reset();
  });
  test.afterAll(async () => {
    await support?.close();
  });

  for (const state of LIST_CAPTURE_STATES) {
    for (const size of CAPTURE_SIZES) {
      for (const scheme of CAPTURE_SCHEMES) {
        test(`captura ${state.file} — ${size.name} — ${scheme.name}`, async ({ page }) => {
          // Cada captura fija aquí su tamaño, su modo, su estado, su foco, su desplazamiento y el mouse.
          await useSizeAndScheme(page, size, scheme);
          const { release } = await state.reach(page, support);
          await settleFocusAndMouse(page, longUrlInput(page), `foco del ${state.file} en Dirección larga (F-005 §5.2)`);
          await expectCompiledApp(page);
          await saveCapture(page, OUTPUT_DIR, `${state.file}-${size.name}-${scheme.name}`);
          release?.();
        });
      }
    }
  }
});
