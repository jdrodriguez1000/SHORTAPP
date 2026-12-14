// Capturas de "escribir el código" para la revisión visual del designer (VS-002, lote 8, paso P-8).
// Estados 2, 3, 4, 5, 7 y 8 de F-004 §5.2, con los valores de la maqueta. El 1 sale en request-code.captures.spec.ts y
// el 6 (bloqueo) es de P-9. Anchos 1366, 1024, 640 y 320; claro y oscuro (D-019).
// Salida: _project/slices/VS-002/evidence/capturas/lote-8/.
// Las respuestas de las dos rutas son simuladas y los correos inventados. El estado 8 usa una sesión de prueba para
// que, tras "Entrar", se vea el panel de verdad.
// VS-003 (plan §5.9, P-3): el estado 8 muestra el panel, que ya trae el listado; usa los enlaces INVENTADOS de la
// maqueta (base en memoria) y su salida pasa a _project/slices/VS-003/evidence/capturas/lote-6/, para no pisar la
// evidencia de VS-002. Los demás estados no muestran el panel y siguen en lote-8 de VS-002.
// No son pruebas de aceptación. Salen de la app COMPILADA: solo corren con CAPTURES=1 y CI=true.
import { expect, test, type Page } from "@playwright/test";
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
import { LONG_EMAIL_254, reachStepTwo } from "./request-code-step2-checks";
import {
  CODE_FORMAT_MOCK,
  CODE_FORMAT_TEXT,
  codeInput,
  INTERNAL_ERROR_MOCK,
  INVALID_CODE_MOCK,
  INVALID_CODE_TEXT,
  mockVerify,
  sendCode,
  SIGNED_IN_MOCK,
  signInButton,
  SIGNING_IN,
  VERIFY_ERROR_TEXT,
  type VerifyMock,
} from "./session-access-checks";
import { connectPanelWithInventedLinks } from "./link-list-checks";
import { createListSupport, type ListSupport } from "./link-list-support";
import { signIn } from "./session-support";
import { expectLinkListSettled } from "./shorten-form-checks";

const OUTPUT_DIR = captureDir("VS-002", "lote-8");
const PANEL_OUTPUT_DIR = captureDir("VS-003", "lote-6");

type State = {
  file: string;
  email: string;
  code: string;
  mock: VerifyMock;
  hold?: boolean;
  how: "enter" | "keyboard";
  /** Espera lo que distingue al estado y devuelve dónde debe estar el foco (F-004 §5.2). */
  reached: (page: Page) => Promise<ReturnType<typeof codeInput>>;
};

const fieldError = (text: string) => async (page: Page) => {
  await expect(page.getByTestId("access-code-error")).toHaveText(text);
  await expect(codeInput(page)).toBeFocused(); // el foco que pone la app, antes de fijarlo para la foto
  return codeInput(page);
};

const STATES: State[] = [
  {
    file: "f004-estado-2-entrando",
    email: "dueno@gmail.com",
    code: "012345",
    mock: SIGNED_IN_MOCK,
    hold: true,
    how: "keyboard", // L-040: con un clic no se dibuja el anillo de foco del botón
    async reached(page) {
      await expect(signInButton(page)).toHaveText(SIGNING_IN);
      await expect(signInButton(page)).toBeFocused();
      return signInButton(page);
    },
  },
  {
    file: "f004-estado-3-codigo-no-valido",
    email: "dueno@gmail.com",
    code: "012345",
    mock: INVALID_CODE_MOCK,
    how: "enter",
    reached: fieldError(INVALID_CODE_TEXT),
  },
  {
    file: "f004-estado-4-forma-del-codigo",
    email: "dueno@gmail.com",
    code: "12345",
    mock: CODE_FORMAT_MOCK,
    how: "enter",
    reached: fieldError(CODE_FORMAT_TEXT),
  },
  {
    file: "f004-estado-5-texto-largo",
    email: LONG_EMAIL_254,
    code: "0123456789".repeat(20),
    mock: CODE_FORMAT_MOCK,
    how: "enter",
    reached: fieldError(CODE_FORMAT_TEXT),
  },
  {
    file: "f004-estado-7-error-general",
    email: "dueno@gmail.com",
    code: "012345",
    mock: INTERNAL_ERROR_MOCK,
    how: "keyboard",
    async reached(page) {
      await expect(page.getByTestId("verify-error-alert")).toHaveText(VERIFY_ERROR_TEXT);
      await expect(signInButton(page)).toBeFocused();
      return signInButton(page);
    },
  },
];

test.describe("Capturas de escribir el código (lote 8)", () => {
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
      const suffix = `${size.name}-${scheme.name}`;

      for (const state of STATES) {
        test(`captura ${state.file} — ${size.name} — ${scheme.name}`, async ({ page }) => {
          await useSizeAndScheme(page, size, scheme);
          await reachStepTwo(page, state.email);
          const { release } = await mockVerify(page, state.mock, state.hold);
          await codeInput(page).fill(state.code);
          await sendCode(page, state.how);
          const focus = await state.reached(page);
          await settleFocusAndMouse(page, focus, `${state.file}: foco según F-004 §5.2`);
          await expectCompiledApp(page);
          await saveCapture(page, OUTPUT_DIR, `${state.file}-${suffix}`);
          release();
        });
      }

      test(`captura f004-estado-8-panel — ${size.name} — ${scheme.name}`, async ({ page }) => {
        test.skip(!!process.env.BASE_URL, "Necesita la base de pruebas para abrir la sesión.");
        await useSizeAndScheme(page, size, scheme);
        await connectPanelWithInventedLinks(page, support); // enlaces inventados (plan VS-003 §5.9)
        await signIn(page.context());
        await reachStepTwo(page, "dueno@gmail.com");
        await mockVerify(page, SIGNED_IN_MOCK);
        await codeInput(page).fill("012345");
        await sendCode(page, "enter");
        await page.waitForURL((url) => url.pathname === "/admin", { waitUntil: "networkidle" });
        await expectLinkListSettled(page); // el listado ya respondió: no se captura "Cargando…"
        const longUrl = page.getByTestId("long-url-input");
        await expect(longUrl, "el panel abre con el foco en Dirección larga").toBeFocused();
        await settleFocusAndMouse(page, longUrl, "estado 8: foco según F-004 §5.2");
        await expectCompiledApp(page);
        await saveCapture(page, PANEL_OUTPUT_DIR, `f004-estado-8-panel-${suffix}`);
      });
    }
  }
});
