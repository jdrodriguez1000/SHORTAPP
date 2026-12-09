// TC-006 (parte que depende de P-4) — con el usuario y la clave configurados se ve el FORMULARIO (CA-1)
// y el título de la pestaña del panel. Escrito en el lote 2 y activo desde el lote 3 (P-4).
// Contrato: plan §3 P-4 (título de la pestaña), §5.5 (shorten-form) y §6.1.
import { expect, test } from "@playwright/test";
import { adminCredentials, basicHeader, expectAccessDenied, expectPanel, open } from "./admin-access-checks";
import { PANEL_TAB_TITLE } from "./shorten-form-checks";

test.describe("Acceso al panel — formulario (P-4)", () => {
  test("TC-006 — con el usuario y la clave configurados se ve el formulario para acortar y el título de la pestaña del panel", async ({
    page,
  }) => {
    const { username, password } = adminCredentials();
    await page.setExtraHTTPHeaders({ Authorization: basicHeader(`${username}:${password}`) });
    const response = await open(page, "/admin");
    await expectPanel(page, response);
    await expect(page.getByTestId("shorten-form"), "formulario visible (CA-1)").toBeVisible();
    await expect
      .poll(() => page.title(), { message: "título de la pestaña del panel (plan §6.1, P-4)" })
      .toBe(PANEL_TAB_TITLE);
  });

  test("TC-006 — con una clave distinta no aparece el formulario aunque ya exista en el panel", async ({ page }) => {
    const { username, password } = adminCredentials();
    await page.setExtraHTTPHeaders({ Authorization: basicHeader(`${username}:${password}x`) });
    const response = await open(page, "/admin");
    await expectAccessDenied(page, response);
  });
});
