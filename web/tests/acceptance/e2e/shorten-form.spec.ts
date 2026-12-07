// Formulario para acortar, estado vacío (VS-001, lote 3, paso P-4). F-001: TC-040 (CA-14, C-003),
// estado 3 de §5.2, textos exactos (plan §6.1) y la transición "Enter en Dirección larga" de §5.6.
// En P-4 el envío todavía no hace nada (llega en P-7): ninguna prueba de este archivo envía el formulario.
// Usuario y clave: siempre process.env.ADMIN_USER y process.env.ADMIN_KEY (plan §5.6).
import { test } from "@playwright/test";
import {
  expectEmptyState,
  expectEnterOnLongUrlMovesFocus,
  expectFormAttributes,
  expectFormLayout,
  expectFormTexts,
  expectOnlyTwoTextFields,
  openPanel,
} from "./shorten-form-checks";

test.describe("Formulario para acortar (P-4)", () => {
  test("TC-040 — el formulario no tiene campo para el código corto: exactamente dos campos de texto, long-url-input y description-input", async ({
    page,
  }) => {
    await openPanel(page);
    await expectOnlyTwoTextFields(page);
  });

  test("estado 3 — al entrar al panel los dos campos están vacíos, sin errores, sin aviso ni resultado, y el foco está en Dirección larga", async ({
    page,
  }) => {
    await openPanel(page);
    await expectEmptyState(page);
  });

  test("estado 3 — al recargar el panel vuelve al estado vacío con el foco en Dirección larga", async ({ page }) => {
    await openPanel(page);
    await page.reload();
    await expectEmptyState(page);
  });

  test("textos exactos del formulario y título de la pestaña (plan §6.1)", async ({ page }) => {
    await openPanel(page);
    await expectFormTexts(page);
  });

  test("atributos del formulario, de los campos y del botón (plan §5.5): sin maxlength, teclado de dirección web, Enter Siguiente e Ir", async ({
    page,
  }) => {
    await openPanel(page);
    await expectFormAttributes(page);
  });

  test.describe("Enter en Dirección larga (F-001 §5.6)", () => {
    const variants = [
      { name: "con los dos campos vacíos", values: { longUrl: "", description: "" } },
      {
        name: "con una dirección válida y la descripción vacía",
        values: { longUrl: "https://ejemplo.com/enter", description: "" },
      },
      {
        name: "con los dos campos llenos y válidos",
        values: { longUrl: "https://ejemplo.com/enter?x=1#a", description: "Prueba de Enter" },
      },
      {
        name: "con una dirección inválida",
        values: { longUrl: "ejemplo.com", description: "Prueba de Enter" },
      },
    ];
    for (const variant of variants) {
      test(`Enter en Dirección larga ${variant.name}: no sale ninguna petición a /api/links y el foco pasa a description-input`, async ({
        page,
      }) => {
        await openPanel(page);
        await expectEnterOnLongUrlMovesFocus(page, variant.values);
      });
    }
  });

  test.describe("anchos (design-system §1; F-001 §5.5)", () => {
    // 1366 y 1024: portátil; 640: el más angosto del intermedio; 639: el más ancho de celular; 320: el mínimo.
    const widths = [
      { width: 1366, height: 768 },
      { width: 1024, height: 768 },
      { width: 640, height: 800 },
      { width: 639, height: 800 },
      { width: 320, height: 568 },
    ];
    for (const size of widths) {
      test(`a ${size.width} px el formulario cabe sin desplazamiento horizontal, con la tarjeta, los campos y Acortar según su tramo`, async ({
        page,
      }) => {
        await page.setViewportSize(size);
        await openPanel(page);
        await expectOnlyTwoTextFields(page);
        await expectFormLayout(page, size.width);
      });
    }
  });
});
