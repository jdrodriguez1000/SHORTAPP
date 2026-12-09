// Capturas de "Ver la dirección corta y copiarla", para la revisión visual del designer (VS-001, lote 6, paso P-7).
// Estados de F-001 §5.2: 3 a 9, 11, 12 y 13, cada uno con el foco que dice la tabla, puesto aquí de forma explícita.
// Anchos 1366, 1024, 640 y 320 (D-019); claro y oscuro (prefers-color-scheme emulado).
// Salida: _project/slices/VS-001/evidence/capturas/lote-7/ (desde el lote 7; las del lote 6 quedan en lote-6/).
// No son pruebas de aceptación.
// L-036 (lote 7): antes de cada captura, el mouse se aleja de los controles y se comprueba (los estados 4, 5 a 9,
// 11, 12 y 13 se alcanzan con un clic en Acortar o en Copiar).
// Igual que en los lotes 2 y 3: las capturas salen de la app COMPILADA (no de next dev, que pinta el botón "N").
// Solo corren con CAPTURES=1 y CI=true (la configuración usa "npm run start" cuando existe CI).
// Datos de la maqueta aprobada (_project/design/F-001/mockup.html); las direcciones que se crean son únicas por corrida.
import path from "node:path";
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
  createViaForm,
  expectCopied,
  expectSuccessState,
  fillForm,
  holdLinkPosts,
  openReadyPanel,
  prepareClipboard,
  submitForm,
  withRun,
} from "./shorten-checks";
import { descriptionInput, expectEmptyState, longUrlInput } from "./shorten-form-checks";
import { moveMouseAway } from "./capture-support";

const OUTPUT_DIR = path.resolve(__dirname, "../../../../_project/slices/VS-001/evidence/capturas/lote-7");

const LONG = "https://www.eltiempo.com/bogota/movilidad/nuevas-rutas-de-transmilenio-para-2027-845123";
const DESC = "Noticia: nuevas rutas de TransMilenio para 2027";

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
  /** Lleva la pantalla al estado y devuelve el elemento que debe tener el foco según F-001 §5.2. */
  reach: (page: Page) => Promise<Locator>;
};

async function rejected(page: Page, values: { longUrl: string; description: string }, errorTestId: string, message: string) {
  await fillForm(page, values);
  await submitForm(page, "click");
  await expect(page.getByTestId(errorTestId), "mensaje del estado").toHaveText(message);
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
      await submitForm(page, "click");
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
      await submitForm(page, "click");
      await expect(page.getByTestId("general-error-alert"), "estado 11").toHaveText(MSG_GENERAL_ERROR);
      return page.getByTestId("shorten-button");
    },
  },
  {
    file: "estado-12-exito",
    reach: async (page) => {
      const { body } = await createViaForm(page, { longUrl: withRun(LONG), description: DESC });
      await expectSuccessState(page, body);
      return page.getByTestId("copy-button");
    },
  },
  {
    file: "estado-13-copiada",
    reach: async (page) => {
      await prepareClipboard(page);
      const { body } = await createViaForm(page, { longUrl: withRun(LONG), description: DESC });
      await expectSuccessState(page, body);
      await page.getByTestId("copy-button").click();
      await expectCopied(page, body.shortUrl);
      return page.getByTestId("copy-button");
    },
  },
];

test.describe("Capturas de acortar y copiar (lote 6)", () => {
  test.skip(process.env.CAPTURES !== "1", "Las capturas se toman a pedido (CAPTURES=1), con la app compilada.");
  test.skip(!process.env.CI, "Con CI=true la configuración levanta la app compilada (npm run start).");

  for (const state of states) {
    for (const size of sizes) {
      for (const scheme of schemes) {
        test(`captura ${state.file} — ${size.name} — ${scheme.name}`, async ({ page }) => {
          // Cada captura fija aquí su tamaño, su modo, su acceso, su estado, su desplazamiento y su foco.
          await page.setViewportSize(size.viewport);
          await page.emulateMedia({ colorScheme: scheme.colorScheme });
          await openReadyPanel(page);
          const focusTarget = await state.reach(page);
          // Foco explícito (el que dice F-001 §5.2) y después el desplazamiento arriba, para que el foco no lo mueva.
          await focusTarget.focus();
          await page.evaluate(() => window.scrollTo(0, 0));
          await moveMouseAway(page);
          await expect(focusTarget, `foco del ${state.file} (F-001 §5.2)`).toBeFocused();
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
