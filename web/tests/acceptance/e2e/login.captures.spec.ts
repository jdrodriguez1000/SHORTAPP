// Capturas de la pantalla de entrada para la revisión visual del designer (VS-002, lote 1, paso P-1).
// Estado que construye este lote (F-003 §5.2): 1 "Vacío", con el foco en "Correo". Los demás estados llegan con
// sus lotes (envío, errores, avisos y paso 2).
// Anchos 1366, 1024, 640 y 320; claro y oscuro (D-019). Salida: _project/slices/VS-002/evidence/capturas/lote-1/.
// No son pruebas de aceptación. Salen de la app COMPILADA: solo corren con CAPTURES=1 y CI=true.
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
import { emailInput, expectEmptyLogin, expectLoginContent, openLogin } from "./login-checks";

const OUTPUT_DIR = captureDir("VS-002", "lote-1");

test.describe("Capturas de la pantalla de entrada (lote 1)", () => {
  skipUnlessCapturesRequested();

  for (const size of CAPTURE_SIZES) {
    for (const scheme of CAPTURE_SCHEMES) {
      test(`captura F-003 estado 1 vacío — ${size.name} — ${scheme.name}`, async ({ page }) => {
        // Cada captura fija aquí su tamaño, su modo, su estado, su foco, su desplazamiento y el mouse.
        await useSizeAndScheme(page, size, scheme);
        await openLogin(page);
        await expectLoginContent(page);
        await expectEmptyLogin(page);
        await settleFocusAndMouse(page, emailInput(page), "estado 1: foco en Correo (F-003 §5.2)");
        await expectCompiledApp(page);
        await saveCapture(page, OUTPUT_DIR, `f003-estado-1-vacio-${size.name}-${scheme.name}`);
      });
    }
  }
});
