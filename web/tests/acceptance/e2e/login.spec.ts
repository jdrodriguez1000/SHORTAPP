// LOGIN-1 — Pantalla de entrada, paso 1: pedir el código (VS-002, lote 1, paso P-1; F-003 estado 1).
// El envío llegó en el lote 4 (P-4): sus pruebas están en "Enviar (P-4)", abajo, y en request-code.spec.ts.
// Sin usuario, clave ni sesión: /login se abre sin ellos (plan §5.4).
import { test } from "@playwright/test";
import { resetAccessTables } from "./access-support";
import {
  emailInput,
  expectEmptyLogin,
  expectLoginAttributes,
  expectLoginContent,
  expectLoginLayout,
  expectNoValidationWhileTyping,
  openLogin,
} from "./login-checks";
import { scenarioAuthorizedRequest, scenarioInvalidEmail } from "./request-code-checks";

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

  // Desde P-4, Enter y el clic envían (plan §5.10, 1 a 3). Piden códigos: tablas vacías y nunca contra BASE_URL.
  test.describe("Enviar (P-4)", () => {
    test.skip(!!process.env.BASE_URL, "Necesita la base y la carpeta de correos de pruebas (plan §5.8).");
    test.beforeEach(async () => {
      await resetAccessTables();
    });

    const actions = [
      { name: "Enter en Correo", how: "enter" },
      { name: "clic en Enviar código", how: "click" },
    ] as const;
    for (const action of actions) {
      test(`TC-067 — LOGIN-1 — ${action.name} con Correo vacío: envía una petición y muestra el error de correo`, async ({
        page,
      }) => {
        await scenarioInvalidEmail(page, action.how, "");
      });
      test(`TC-058 — LOGIN-1 — ${action.name} con el correo autorizado: envía una petición y muestra el mensaje neutro`, async ({
        page,
      }) => {
        await scenarioAuthorizedRequest(page, action.how);
      });
      test(`TC-067 — LOGIN-1 — ${action.name} con un correo mal escrito: envía una petición y muestra el error de correo`, async ({
        page,
      }) => {
        await scenarioInvalidEmail(page, action.how, "dueno@gmail");
      });
    }
  });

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
