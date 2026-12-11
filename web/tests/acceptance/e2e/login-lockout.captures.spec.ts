// Capturas del bloqueo para la revisión visual del designer (VS-002, lote 9, paso P-9): estado 6 de F-004 §5.2, con
// los valores de la maqueta (código 012345 y el foco en Entrar). Anchos 1366, 1024, 640 y 320; claro y oscuro (D-019).
// Salida: _project/slices/VS-002/evidence/capturas/lote-9/.
// Las respuestas de las dos rutas son simuladas y el correo es inventado: no pide códigos ni toca la base.
// No son pruebas de aceptación. Salen de la app COMPILADA: solo corren con CAPTURES=1 y CI=true.
import { expect, test } from "@playwright/test";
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
import { reachStepTwo } from "./request-code-step2-checks";
import { codeInput, LOCKED_MOCK, LOCKED_TEXT, mockVerify, sendCode, signInButton } from "./session-access-checks";

const OUTPUT_DIR = captureDir("VS-002", "lote-9");

test.describe("Capturas del bloqueo (lote 9)", () => {
  skipUnlessCapturesRequested();

  for (const size of CAPTURE_SIZES) {
    for (const scheme of CAPTURE_SCHEMES) {
      test(`captura f004-estado-6-bloqueo — ${size.name} — ${scheme.name}`, async ({ page }) => {
        await useSizeAndScheme(page, size, scheme);
        await reachStepTwo(page, "dueno@gmail.com");
        await mockVerify(page, LOCKED_MOCK);
        await codeInput(page).fill("012345");
        await sendCode(page, "keyboard"); // L-040: con un clic no se dibuja el anillo de foco del botón
        await expect(page.getByTestId("login-locked-alert")).toHaveText(LOCKED_TEXT);
        await expect(signInButton(page), "el foco que pone la app, antes de fijarlo para la foto").toBeFocused();
        await settleFocusAndMouse(page, signInButton(page), "estado 6: foco en Entrar (F-004 §5.2)");
        await expectCompiledApp(page);
        await saveCapture(page, OUTPUT_DIR, `f004-estado-6-bloqueo-${size.name}-${scheme.name}`);
      });
    }
  }
});
