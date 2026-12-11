// TC-006 de VS-001 (con acceso se ve el FORMULARIO, CA-1), ahora con sesión (VS-002, lote 8, paso P-8; CA-29, CA-31).
// Contrato: plan VS-001 §3 P-4 (título de la pestaña), §5.5 (shorten-form) y §6.1; plan VS-002 §5.4 y §5.8.
import { expect, test } from "@playwright/test";
import { putSessionCookie, signIn } from "./session-support";
import { expectPanel, PANEL_TAB_TITLE } from "./shorten-form-checks";

test.describe("Acceso al panel — formulario (P-4)", () => {
  test("TC-006 — con una sesión vigente se ve el formulario para acortar y el título de la pestaña del panel", async ({
    page,
  }) => {
    await signIn(page.context());
    const response = await page.goto("/admin");
    await expectPanel(page, response!);
    await expect(page.getByTestId("shorten-form"), "formulario visible (CA-1)").toBeVisible();
    await expect
      .poll(() => page.title(), { message: "título de la pestaña del panel (plan §6.1, P-4)" })
      .toBe(PANEL_TAB_TITLE);
  });

  test("TC-006 — con un valor de sesión inventado no aparece el formulario: lleva a la entrada", async ({ page }) => {
    await putSessionCookie(page.context(), "A".repeat(43));
    await page.goto("/admin");
    await expect(page.getByRole("heading", { level: 1 }), "pantalla de entrada (CA-29)").toHaveText("Entrar al panel");
    expect(new URL(page.url()).pathname, "redirigido a /login (plan §5.4)").toBe("/login");
    await expect(page.getByTestId("shorten-form"), "sin formulario (CA-29)").toHaveCount(0);
  });
});
