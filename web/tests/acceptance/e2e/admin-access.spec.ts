// TC-005 y TC-006 — panel protegido con el usuario y la clave temporales (plan VS-001 §3 P-3).
// CA-1 de F-001; restricciones C-012 y D-003. Contrato: plan §5.1, §5.4 "GET /admin", §5.5 y §6.1.
// Usuario y clave: siempre process.env.ADMIN_USER y process.env.ADMIN_KEY (plan §5.6); nunca valores escritos aquí.
// Sin credenciales, Chromium sin pantalla no muestra la ventana de usuario y clave: la cancela y deja ver
// el cuerpo de la respuesta 401, igual que pulsar "Cancelar" (F-001 §5.1 B, estado 2).
import { expect, test, type Page } from "@playwright/test";
import {
  adminCredentials,
  basicHeader,
  expectAccessDenied,
  expectNoHorizontalOverflow,
  expectPanel,
  open,
  swapCase,
} from "./admin-access-checks";

/** Variantes equivocadas, calculadas a partir de las variables de entorno (sin escribir valores). */
type Variant = { name: string; make: (c: { username: string; password: string }) => { username: string; password: string } };

const wrongKeys: Variant[] = [
  { name: "la clave con un carácter de más", make: (c) => ({ ...c, password: `${c.password}x` }) },
  { name: "la clave con un carácter de menos", make: (c) => ({ ...c, password: c.password.slice(0, -1) }) },
  { name: "la clave con mayúsculas y minúsculas cambiadas", make: (c) => ({ ...c, password: swapCase(c.password) }) },
  { name: "la clave vacía", make: (c) => ({ ...c, password: "" }) },
];

const wrongUsers: Variant[] = [
  { name: "el usuario con un carácter de más", make: (c) => ({ ...c, username: `${c.username}x` }) },
  { name: "el usuario con mayúsculas y minúsculas cambiadas", make: (c) => ({ ...c, username: swapCase(c.username) }) },
  { name: "usuario y clave intercambiados", make: (c) => ({ username: c.password, password: c.username }) },
];

/**
 * Manda el usuario y la clave en cada petición de la página, en el encabezado Authorization
 * (equivale a lo que manda el navegador tras escribirlos en la ventana; se suma a los encabezados del contexto).
 */
async function sendCredentials(page: Page, c: { username: string; password: string }): Promise<void> {
  await page.setExtraHTTPHeaders({ Authorization: basicHeader(`${c.username}:${c.password}`) });
}

test.describe("Acceso al panel", () => {
  test.describe("TC-005 — sin usuario ni clave", () => {
    test('TC-005 — abrir /admin sin usuario ni clave: 401 que los vuelve a pedir y "Acceso restringido", sin formulario', async ({
      page,
    }) => {
      const response = await open(page, "/admin");
      await expectAccessDenied(page, response);
    });

    test("TC-005 — recargar /admin sin usuario ni clave los vuelve a pedir (401 con WWW-Authenticate)", async ({
      page,
    }) => {
      await open(page, "/admin");
      const reloaded = await page.reload();
      if (!reloaded) throw new Error("recargar /admin debe dar una respuesta");
      await expectAccessDenied(page, reloaded);
    });

    test("TC-005 — una dirección bajo /admin/ sin usuario ni clave también se protege y no repite la dirección pedida", async ({
      page,
    }) => {
      // matcher ["/admin", "/admin/:path*"] (plan §5.4); "No incluye nada de la dirección pedida" (plan §5.1).
      const marker = "zqmarcador123";
      const response = await open(page, `/admin/${marker}`);
      await expectAccessDenied(page, response);
      const body = await response.text();
      expect(body.includes(marker), "el cuerpo no repite la dirección pedida (plan §5.1)").toBe(false);
    });

    test("TC-005 — un encabezado Authorization mal formado se trata como sin usuario ni clave", async ({ page }) => {
      // Cualquier encabezado mal formado da false (plan §5.1). Cada forma, en su propia apertura.
      const malformed = ["Basic", "Basic %%%no-es-base64%%%", basicHeader("sin-dos-puntos"), basicHeader(":")];
      for (const value of malformed) {
        await page.setExtraHTTPHeaders({ Authorization: value });
        const response = await open(page, "/admin");
        await test.step(`Authorization = ${JSON.stringify(value)}`, async () => {
          await expectAccessDenied(page, response);
        });
      }
    });

    test('TC-005 — a 320 px "Acceso restringido" se ve completa y sin desplazamiento horizontal', async ({ page }) => {
      await page.setViewportSize({ width: 320, height: 568 });
      const response = await open(page, "/admin");
      await expectAccessDenied(page, response);
      await expectNoHorizontalOverflow(page, ['[data-testid="app-brand"]', "h1", '[data-testid="message-text"]']);
    });
  });

  test.describe("TC-006 — usuario o clave distintos a los configurados", () => {
    for (const variant of [...wrongKeys, ...wrongUsers]) {
      test(`TC-006 — con ${variant.name}: 401 que los vuelve a pedir y "Acceso restringido", sin formulario`, async ({
        page,
      }) => {
        const right = adminCredentials();
        const wrong = variant.make(right);
        expect(
          wrong.username !== right.username || wrong.password !== right.password,
          "la variante debe ser distinta de los datos configurados",
        ).toBe(true);
        await sendCredentials(page, wrong);
        const response = await open(page, "/admin");
        await expectAccessDenied(page, response);
      });
    }

    test("TC-006 — con la clave configurada seguida de \":\" y más texto: 401", async ({ page }) => {
      // Se parte en el primer ":" (plan §5.1): la clave recibida es "<clave>:", distinta de la configurada.
      const { username, password } = adminCredentials();
      await page.setExtraHTTPHeaders({ Authorization: basicHeader(`${username}:${password}:`) });
      const response = await open(page, "/admin");
      await expectAccessDenied(page, response);
    });

    test("TC-006 — con usuario y clave correctos pero con un esquema distinto de Basic: 401", async ({ page }) => {
      const { username, password } = adminCredentials();
      await page.setExtraHTTPHeaders({ Authorization: basicHeader(`${username}:${password}`, "Bearer") });
      const response = await open(page, "/admin");
      await expectAccessDenied(page, response);
    });
  });

  test.describe("TC-006 — el navegador responde al 401 con el usuario y la clave configurados", () => {
    // Sin send: "always": el navegador manda el usuario y la clave solo después del 401 con
    // WWW-Authenticate, como cuando la persona los escribe en la ventana (F-001 §5.1 A).
    test.use({
      httpCredentials: async ({}, provide) => {
        await provide(adminCredentials());
      },
    });

    test('TC-006 — tras el 401, con el usuario y la clave configurados se ve el panel "Acortar un enlace"', async ({
      page,
    }) => {
      const response = await open(page, "/admin");
      await expectPanel(page, response);
    });
  });

  test.describe("TC-006 — con el usuario y la clave configurados", () => {
    test.beforeEach(async ({ page }) => {
      await sendCredentials(page, adminCredentials());
    });

    test('TC-006 — con el usuario y la clave configurados se ve el panel "Acortar un enlace"', async ({ page }) => {
      const response = await open(page, "/admin");
      await expectPanel(page, response);
    });

    test("TC-006 — recargar el panel con el usuario y la clave configurados lo sigue mostrando", async ({ page }) => {
      await open(page, "/admin");
      const reloaded = await page.reload();
      if (!reloaded) throw new Error("recargar /admin debe dar una respuesta");
      await expectPanel(page, reloaded);
    });

    test("TC-006 — a 320 px el panel se ve completo y sin desplazamiento horizontal", async ({ page }) => {
      await page.setViewportSize({ width: 320, height: 568 });
      const response = await open(page, "/admin");
      await expectPanel(page, response);
      await expectNoHorizontalOverflow(page, [
        '[data-testid="app-brand"]',
        '[data-testid="app-section"]',
        "h1",
        '[data-testid="page-lead"]',
      ]);
    });
  });

  test.describe("TC-006 — esquema sin distinguir mayúsculas", () => {
    for (const scheme of ["basic", "BASIC"]) {
      test(`TC-006 — con el esquema "${scheme}" y el usuario y la clave configurados se ve el panel`, async ({
        page,
      }) => {
        // "el encabezado empieza por Basic (esquema sin distinguir mayúsculas)" (plan §5.1).
        const { username, password } = adminCredentials();
        await page.setExtraHTTPHeaders({ Authorization: basicHeader(`${username}:${password}`, scheme) });
        const response = await open(page, "/admin");
        await expectPanel(page, response);
      });
    }
  });
});
