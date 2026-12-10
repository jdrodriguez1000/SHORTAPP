// LOGIN-1 — Pantalla de entrada, paso 1: pedir el código (VS-002, lote 1, paso P-1; F-003 estado 1).
// En P-1 el envío todavía no hace nada (llega en P-4): ninguna petición sale de esta pantalla.
// Sin usuario, clave ni sesión: /login se abre sin ellos (plan §5.4).
import { test } from "@playwright/test";
import {
  emailInput,
  expectEmptyLogin,
  expectLoginAttributes,
  expectLoginContent,
  expectLoginLayout,
  expectNoValidationWhileTyping,
  expectSubmitDoesNothing,
  openLogin,
} from "./login-checks";

test.describe("Pantalla de entrada (P-1)", () => {
  test("LOGIN-1 — /login responde 200 con el título, la marca sin sección, el h1, el texto de apoyo, Correo y Enviar código", async ({
    page,
  }) => {
    await openLogin(page);
    await expectLoginContent(page);
  });

  test("LOGIN-1 — atributos del formulario, del campo Correo y del botón: sin maxlength, teclado de correo, tecla Enviar", async ({
    page,
  }) => {
    await openLogin(page);
    await expectLoginAttributes(page);
  });

  test("LOGIN-1 — estado 1: Correo vacío y con foco, sin error, sin ayuda, sin avisos y sin el paso 2", async ({ page }) => {
    await openLogin(page);
    await expectEmptyLogin(page);
  });

  test("LOGIN-1 — recargar después de escribir vuelve al paso 1 vacío con el foco en Correo", async ({ page }) => {
    await openLogin(page);
    await emailInput(page).fill("dueno@gmail.com");
    await page.reload();
    await page.waitForLoadState("networkidle");
    await expectEmptyLogin(page);
  });

  test("LOGIN-1 — no hay validación mientras se escribe ni al salir del campo", async ({ page }) => {
    await openLogin(page);
    await expectNoValidationWhileTyping(page, "due no@gmail");
  });

  const values = [
    { name: "con Correo vacío", typed: "" },
    { name: "con un correo bien escrito", typed: "dueno@gmail.com" },
    { name: "con un correo mal escrito", typed: "dueno@gmail" },
  ];
  for (const value of values) {
    test(`LOGIN-1 — Enter en Correo ${value.name}: en P-1 no envía nada ni cambia la pantalla`, async ({ page }) => {
      await openLogin(page);
      await expectSubmitDoesNothing(page, "enter", value.typed);
    });
    test(`LOGIN-1 — clic en Enviar código ${value.name}: en P-1 no envía nada ni cambia la pantalla`, async ({ page }) => {
      await openLogin(page);
      await expectSubmitDoesNothing(page, "click", value.typed);
    });
  }

  // 1366 y 1024: portátil; 640: el más angosto del intermedio; 639: el más ancho de celular; 320: el mínimo.
  const sizes = [
    { width: 1366, height: 768 },
    { width: 1024, height: 768 },
    { width: 640, height: 800 },
    { width: 639, height: 800 },
    { width: 320, height: 568 },
  ];
  for (const size of sizes) {
    test(`LOGIN-1 — a ${size.width} px: columna de 480, tarjeta, campo y botón según su tramo, sin desplazamiento horizontal`, async ({
      page,
    }) => {
      await page.setViewportSize(size);
      await expectLoginLayout(page, size.width);
    });
  }
});
