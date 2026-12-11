// Capturas de "pedir el código" para la revisión visual del designer (VS-002, lote 6, paso P-6).
// Nuevos en este lote: estados 9 (completo), 10 y 11 de F-003 §5.2 y estado 1 de F-004 §5.2 (es la misma pantalla que
// el 9 de F-003: sus dos capturas deben salir iguales). Se repiten los de los lotes 4 y 5 (2 a 8 y 12, con el mismo
// nombre) para compararlos por hash. El estado 12 es el correo: lo dibuja Gmail, así que se guarda su texto. El estado
// 1 de F-003 está en login.captures.spec.ts.
// Anchos 1366, 1024, 640 y 320; claro y oscuro (D-019). Salida: _project/slices/VS-002/evidence/capturas/lote-6/.
// Los estados de pantalla usan la respuesta simulada y correos inventados: no piden códigos ni muestran el real.
// No son pruebas de aceptación. Salen de la app COMPILADA: solo corren con CAPTURES=1 y CI=true.
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { expect, test, type Page } from "@playwright/test";
import { listOutbox, newOutboxFiles, readOutboxMail, resetAccessTables, authorizedEmail } from "./access-support";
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
import { emailInput, LONG_TEXT_255, openLogin, requestCodeButton } from "./login-checks";
import {
  INVALID_EMAIL_MOCK,
  INVALID_EMAIL_TEXT,
  mockRoute,
  OK_MOCK,
  REQUEST_ERROR_TEXT,
  SEND_FAILED_MOCK,
  SENDING_BUTTON,
} from "./request-code-checks";
import { LIMITS } from "./request-code-limit-checks";
import { expectStepTwo, LONG_EMAIL_254 } from "./request-code-step2-checks";

const OUTPUT_DIR = captureDir("VS-002", "lote-6");
const LIMIT_FILES: Record<number, string> = {
  5: "f003-estado-5-espere-un-minuto",
  6: "f003-estado-6-maximo-por-hora",
  7: "f003-estado-7-maximo-por-dia",
};

/** Envía con el teclado desde el botón, para que el anillo de foco se dibuje (L-040). */
async function sendFromButton(page: Page, email: string): Promise<void> {
  await emailInput(page).fill(email);
  await emailInput(page).press("Tab");
  await expect(requestCodeButton(page)).toBeFocused();
  await page.keyboard.press("Enter");
}

async function sendFromField(page: Page, email: string): Promise<void> {
  await emailInput(page).fill(email);
  await emailInput(page).press("Enter");
}

const STATES = [
  {
    file: "f003-estado-2-enviando",
    mock: SEND_FAILED_MOCK,
    hold: true,
    async reach(page: Page) {
      await sendFromButton(page, "dueno@gmail.com");
      await expect(requestCodeButton(page)).toHaveText(SENDING_BUTTON);
    },
    focus: (page: Page) => requestCodeButton(page),
  },
  {
    file: "f003-estado-3-correo-no-valido",
    mock: INVALID_EMAIL_MOCK,
    hold: false,
    async reach(page: Page) {
      await sendFromField(page, "dueno@gmail");
      await expect(page.getByTestId("email-error")).toHaveText(INVALID_EMAIL_TEXT);
    },
    focus: (page: Page) => emailInput(page),
  },
  {
    file: "f003-estado-4-correo-de-255",
    mock: INVALID_EMAIL_MOCK,
    hold: false,
    async reach(page: Page) {
      await sendFromField(page, LONG_TEXT_255);
      await expect(page.getByTestId("email-error")).toHaveText(INVALID_EMAIL_TEXT);
    },
    focus: (page: Page) => emailInput(page),
  },
  {
    file: "f003-estado-8-error-general",
    mock: SEND_FAILED_MOCK,
    hold: false,
    async reach(page: Page) {
      await sendFromButton(page, "dueno@gmail.com");
      await expect(page.getByTestId("request-error-alert")).toHaveText(REQUEST_ERROR_TEXT);
    },
    focus: (page: Page) => requestCodeButton(page),
  },
  ...["f003-estado-9-codigo-pedido", "f004-estado-1-vacio"].map((file) => ({
    file,
    mock: OK_MOCK,
    hold: false,
    async reach(page: Page) {
      await sendFromField(page, "dueno@gmail.com");
      await expectStepTwo(page, "dueno@gmail.com"); // exige el foco que pone la app, antes de fijarlo para la foto
    },
    focus: (page: Page) => page.getByTestId("access-code-input"),
  })),
  {
    file: "f003-estado-10-correo-de-254",
    mock: { status: 200, body: { email: LONG_EMAIL_254 } },
    hold: false,
    async reach(page: Page) {
      await sendFromField(page, LONG_EMAIL_254);
      await expectStepTwo(page, LONG_EMAIL_254);
    },
    focus: (page: Page) => page.getByTestId("access-code-input"),
  },
  {
    file: "f003-estado-11-cambiar-correo",
    mock: OK_MOCK,
    hold: false,
    async reach(page: Page) {
      await sendFromField(page, "dueno@gmail.com");
      await expectStepTwo(page, "dueno@gmail.com");
      await page.getByTestId("change-email-button").click();
      await expect(emailInput(page)).toBeFocused();
      await expect(emailInput(page)).toHaveValue("dueno@gmail.com");
    },
    focus: (page: Page) => emailInput(page),
  },
  ...LIMITS.map((alert) => ({
    file: LIMIT_FILES[alert.state],
    mock: alert.mock,
    hold: false,
    async reach(page: Page) {
      await sendFromButton(page, "dueno@gmail.com");
      await expect(page.getByTestId(alert.testId)).toHaveText(alert.text);
    },
    focus: (page: Page) => requestCodeButton(page),
  })),
];

test.describe("Capturas de pedir el código (lote 6)", () => {
  skipUnlessCapturesRequested();

  for (const state of STATES) {
    for (const size of CAPTURE_SIZES) {
      for (const scheme of CAPTURE_SCHEMES) {
        test(`captura ${state.file} — ${size.name} — ${scheme.name}`, async ({ page }) => {
          // Cada captura fija aquí su tamaño, su modo, su estado, su foco, su desplazamiento y el mouse.
          await useSizeAndScheme(page, size, scheme);
          const { release } = await mockRoute(page, state.mock, state.hold);
          await openLogin(page);
          await state.reach(page);
          await settleFocusAndMouse(page, state.focus(page), `${state.file}: foco según F-003 §5.2`);
          await expectCompiledApp(page);
          await saveCapture(page, OUTPUT_DIR, `${state.file}-${size.name}-${scheme.name}`);
          release();
        });
      }
    }
  }

  test("captura f003 estado 12 — texto del correo que genera la app", async ({ request }) => {
    test.skip(!!process.env.BASE_URL, "Necesita la carpeta de correos de pruebas.");
    await resetAccessTables();
    const before = await listOutbox();
    const response = await request.post("/api/login/code", { data: { email: authorizedEmail() } });
    expect(response.status()).toBe(200);
    const files = await newOutboxFiles(before);
    expect(files).toHaveLength(1);
    const mail = await readOutboxMail(files[0]);
    // La evidencia va a un repositorio público (C-013): sin el correo autorizado y con el código de la maqueta.
    const content = [
      `De: ${mail.from}`,
      "Para: (correo autorizado, omitido)",
      `Asunto: ${mail.subject}`,
      "",
      mail.text.replace(/^[0-9]{6}$/m, "012345"),
      "",
    ].join("\n");
    expect(content.toLowerCase().includes(authorizedEmail().toLowerCase()), "sin el correo autorizado").toBe(false);
    await mkdir(OUTPUT_DIR, { recursive: true });
    await writeFile(path.join(OUTPUT_DIR, "f003-estado-12-correo.txt"), content, "utf8");
  });
});
