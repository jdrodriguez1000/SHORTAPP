// SMOKE-1 — prueba de humo de la walking skeleton (plan VS-001 §3 P-1 y P-2).
// La corre la CI en cada cambio (P-2). Contrato: plan §5.4 "GET /", §5.6 y §6.3.
import { test } from "@playwright/test";
import { expectHomeContent, expectNoHorizontalOverflow, openHome } from "./home-checks";

test.describe("Página de inicio", () => {
  test("SMOKE-1 — la página de inicio muestra ShortApp", async ({ page }) => {
    // Portátil 1366 × 768 (proyecto chromium-desktop, plan §5.6).
    await openHome(page);
    await expectHomeContent(page);
  });

  test("SMOKE-1 — a 320 px de ancho la marca ShortApp se ve completa y sin desplazamiento horizontal", async ({
    page,
  }) => {
    // Ancho mínimo del celular (design-system.md: "sin desplazamiento horizontal, desde 320 px";
    // plan §3 P-1 "Terminado").
    await page.setViewportSize({ width: 320, height: 568 });
    await openHome(page);
    await expectHomeContent(page);
    await expectNoHorizontalOverflow(page);
  });
});
