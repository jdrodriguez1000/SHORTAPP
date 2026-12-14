// Capturas de "Ver la dirección corta y copiarla", para la revisión visual del designer (VS-001, lote 6, paso P-7).
// Estados de F-001 §5.2: 3 a 9, 11, 12 y 13, cada uno con el foco que dice la tabla, puesto aquí de forma explícita.
// Anchos 1366, 1024, 640 y 320 (D-019); claro y oscuro (prefers-color-scheme emulado).
// Salida: _project/slices/VS-003/evidence/capturas/lote-6/ (VS-003 plan §5.9, P-3: desde que el panel muestra el
// listado, estas capturas usan los enlaces INVENTADOS de la maqueta, no los de la base `dev`, y no pisan la evidencia
// de VS-001; los enlaces que crean los estados 12 y 13 también quedan solo en la base en memoria).
// No son pruebas de aceptación.
// L-036 (lote 7): antes de cada captura, el mouse se aleja de los controles y se comprueba (los estados 5 a 9 se
// alcanzan con un clic en Acortar).
// DT-004 (VS-002, lote 8; L-040): los estados con foco en un botón (4, 11, 12 y 13) se alcanzan con el teclado, para
// que el anillo de foco se dibuje.
// Igual que en los lotes 2 y 3: las capturas salen de la app COMPILADA (no de next dev, que pinta el botón "N").
// Solo corren con CAPTURES=1 y CI=true (la configuración usa "npm run start" cuando existe CI).
// Datos de la maqueta aprobada (_project/design/F-001/mockup.html); las direcciones que se crean son únicas por corrida.
import { expect, test, type Locator, type Page } from "@playwright/test";
import {
  DESCRIPTION_151,
  LONG_URL_2049,
  MSG_DESCRIPTION_REQUIRED,
  MSG_DESCRIPTION_TOO_LONG,
  MSG_GENERAL_ERROR,
  MSG_LONG_URL_INVALID,
  MSG_LONG_URL_TOO_LONG,
  SENDING_BUTTON,
  answerNextPost,
  expectCopied,
  expectPostSent,
  expectSuccessState,
  fillForm,
  holdLinkPosts,
  openReadyPanel,
  prepareClipboard,
  submitForm,
  trackLinkPosts,
  withRun,
} from "./shorten-checks";
import { descriptionInput, expectEmptyState, expectLinkListSettled, longUrlInput } from "./shorten-form-checks";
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
import { connectPanelWithInventedLinks } from "./link-list-checks";
import { createListSupport, type ListSupport } from "./link-list-support";

const OUTPUT_DIR = captureDir("VS-003", "lote-6");

const LONG = "https://www.eltiempo.com/bogota/movilidad/nuevas-rutas-de-transmilenio-para-2027-845123";
const DESC = "Noticia: nuevas rutas de TransMilenio para 2027";

type CaptureState = {
  file: string;
  /** Lleva la pantalla al estado y devuelve el elemento que debe tener el foco según F-001 §5.2. */
  reach: (page: Page) => Promise<Locator>;
};

async function rejected(page: Page, values: { longUrl: string; description: string }, errorTestId: string, message: string) {
  await fillForm(page, values);
  await submitForm(page, "click");
  await expect(page.getByTestId(errorTestId), "mensaje del estado").toHaveText(message);
}

/** Con el teclado: de "Descripción", Tab hasta Acortar y Enter (L-040). */
async function sendWithKeyboard(page: Page): Promise<void> {
  await descriptionInput(page).press("Tab");
  await expect(page.getByTestId("shorten-button"), "Tab llega a Acortar").toBeFocused();
  await page.keyboard.press("Enter");
}

/** El elemento con foco dibuja el anillo de :focus-visible (L-040). */
async function expectFocusRing(target: Locator): Promise<void> {
  expect(await target.evaluate((el) => el.matches(":focus-visible")), "el foco se ve (anillo de teclado)").toBe(true);
}

/** Crea de verdad un enlace enviando con el teclado y espera el estado 12. */
async function createWithKeyboard(page: Page): Promise<{ shortUrl: string }> {
  const longUrl = withRun(LONG);
  const tracker = trackLinkPosts(page);
  await fillForm(page, { longUrl, description: DESC });
  await sendWithKeyboard(page);
  const response = await (await expectPostSent(tracker)).response();
  expect(response?.status(), "el enlace se crea: 201").toBe(201);
  const body = (await response!.json()) as Parameters<typeof expectSuccessState>[1];
  await expectSuccessState(page, body);
  return body;
}

const states: CaptureState[] = [
  {
    file: "estado-3-vacio",
    reach: async (page) => {
      await expectEmptyState(page);
      return longUrlInput(page);
    },
  },
  {
    file: "estado-4-enviando",
    reach: async (page) => {
      await holdLinkPosts(page); // no se libera: la captura muestra el envío en curso
      await fillForm(page, { longUrl: withRun(LONG), description: DESC });
      await sendWithKeyboard(page);
      await expect(page.getByTestId("shorten-button"), "estado 4").toHaveText(SENDING_BUTTON);
      return page.getByTestId("shorten-button");
    },
  },
  {
    file: "estado-5-direccion-invalida",
    reach: async (page) => {
      await rejected(page, { longUrl: "ejemplo.com/pagina", description: DESC }, "long-url-error", MSG_LONG_URL_INVALID);
      return longUrlInput(page);
    },
  },
  {
    file: "estado-6-direccion-demasiado-larga",
    reach: async (page) => {
      await rejected(page, { longUrl: LONG_URL_2049, description: DESC }, "long-url-error", MSG_LONG_URL_TOO_LONG);
      return longUrlInput(page);
    },
  },
  {
    file: "estado-7-descripcion-vacia",
    reach: async (page) => {
      await rejected(page, { longUrl: withRun(LONG), description: "" }, "description-error", MSG_DESCRIPTION_REQUIRED);
      return descriptionInput(page);
    },
  },
  {
    file: "estado-8-descripcion-demasiado-larga",
    reach: async (page) => {
      await rejected(page, { longUrl: withRun(LONG), description: DESCRIPTION_151 }, "description-error", MSG_DESCRIPTION_TOO_LONG);
      return descriptionInput(page);
    },
  },
  {
    file: "estado-9-dos-campos",
    reach: async (page) => {
      await rejected(page, { longUrl: "", description: "" }, "description-error", MSG_DESCRIPTION_REQUIRED);
      await expect(page.getByTestId("long-url-error"), "estado 9: los dos mensajes").toHaveText(MSG_LONG_URL_INVALID);
      return longUrlInput(page);
    },
  },
  {
    file: "estado-11-error-general",
    reach: async (page) => {
      await answerNextPost(page, { kind: "abort" });
      await fillForm(page, { longUrl: withRun(LONG), description: DESC });
      await sendWithKeyboard(page);
      await expect(page.getByTestId("general-error-alert"), "estado 11").toHaveText(MSG_GENERAL_ERROR);
      return page.getByTestId("shorten-button");
    },
  },
  {
    file: "estado-12-exito",
    reach: async (page) => {
      await createWithKeyboard(page);
      return page.getByTestId("copy-button");
    },
  },
  {
    file: "estado-13-copiada",
    reach: async (page) => {
      await prepareClipboard(page);
      const body = await createWithKeyboard(page);
      await expect(page.getByTestId("copy-button"), "el foco quedó en Copiar").toBeFocused();
      await page.keyboard.press("Enter");
      await expectCopied(page, body.shortUrl);
      return page.getByTestId("copy-button");
    },
  },
];

const KEYBOARD_STATES = ["estado-4-enviando", "estado-11-error-general", "estado-12-exito", "estado-13-copiada"];

test.describe("Capturas de acortar y copiar (lote 6)", () => {
  skipUnlessCapturesRequested();

  let support: ListSupport;
  test.beforeAll(async () => {
    test.setTimeout(180_000);
    support = await createListSupport();
  });
  test.afterAll(async () => {
    await support?.close();
  });

  for (const state of states) {
    for (const size of CAPTURE_SIZES) {
      for (const scheme of CAPTURE_SCHEMES) {
        test(`captura ${state.file} — ${size.name} — ${scheme.name}`, async ({ page }) => {
          // Cada captura fija aquí su tamaño, su modo, su acceso, su estado, su desplazamiento y su foco.
          await useSizeAndScheme(page, size, scheme);
          await connectPanelWithInventedLinks(page, support); // enlaces inventados (plan VS-003 §5.9)
          await openReadyPanel(page);
          await expectLinkListSettled(page); // el listado ya respondió: no se captura "Cargando…"
          const focusTarget = await state.reach(page);
          await settleFocusAndMouse(page, focusTarget, `foco del ${state.file} (F-001 §5.2)`);
          if (KEYBOARD_STATES.includes(state.file)) await expectFocusRing(focusTarget);
          await expectCompiledApp(page);
          await saveCapture(page, OUTPUT_DIR, `${state.file}-${size.name}-${scheme.name}`);
        });
      }
    }
  }
});
