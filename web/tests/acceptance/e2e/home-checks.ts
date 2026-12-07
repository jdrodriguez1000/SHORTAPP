// Comprobaciones de la página de inicio (SMOKE-1), compartidas por home.spec.ts.
// Contrato: plan VS-001 §5.4 "GET /" (200, título ShortApp, AppHeader sin sección),
// §5.5 (data-testid "app-brand" y "app-section") y §6.3 (textos exactos).
// Están en un módulo aparte para poder comprobarlas contra una página de referencia
// sin repetirlas (autorrevisión del tester, punto 9).
import { expect, type Page } from "@playwright/test";

/** Título de la pestaña en el inicio (plan §6.3). */
export const HOME_TITLE = "ShortApp";
/** Texto de la marca de AppHeader (plan §6.3 y §5.5). */
export const BRAND_TEXT = "ShortApp";

/** Abre "/" y exige la respuesta 200 (plan §5.4). */
export async function openHome(page: Page): Promise<void> {
  const response = await page.goto("/");
  expect(response, "abrir / debe dar una respuesta").not.toBeNull();
  expect(response?.status(), "GET / responde 200 (plan §5.4)").toBe(200);
}

/** Contenido exacto de la página de inicio (plan §5.4, §5.5 y §6.3). */
export async function expectHomeContent(page: Page): Promise<void> {
  // Igualdad exacta del título, sin normalizar espacios; se reintenta por si llega tarde.
  await expect
    .poll(() => page.title(), { message: "título de la pestaña = ShortApp (plan §6.3)" })
    .toBe(HOME_TITLE);
  await expect(page.locator("html"), "idioma de la página (plan §3 P-1)").toHaveAttribute(
    "lang",
    "es-CO",
  );
  const brand = page.getByTestId("app-brand");
  await expect(brand, "marca de AppHeader (plan §5.5 y §6.3)").toHaveText(BRAND_TEXT);
  await expect(brand, "la marca se ve").toBeVisible();
  // AppHeader sin sección en el inicio (plan §5.4): "Panel" es solo del panel (§5.5).
  await expect(page.getByTestId("app-section"), "inicio sin sección").toHaveCount(0);
}

/** Sin desplazamiento horizontal y con la marca completa dentro de la ventana (design-system.md, principio 1). */
export async function expectNoHorizontalOverflow(page: Page): Promise<void> {
  const sizes = await page.evaluate(() => {
    const root = document.documentElement;
    const brandEl = document.querySelector('[data-testid="app-brand"]');
    const box = brandEl?.getBoundingClientRect();
    return {
      scrollWidth: root.scrollWidth,
      clientWidth: root.clientWidth,
      brandLeft: box?.left ?? null,
      brandRight: box?.right ?? null,
      brandScrollWidth: brandEl instanceof HTMLElement ? brandEl.scrollWidth : null,
      brandClientWidth: brandEl instanceof HTMLElement ? brandEl.clientWidth : null,
    };
  });
  expect(sizes.scrollWidth, `sin desplazamiento horizontal: ${JSON.stringify(sizes)}`).toBeLessThanOrEqual(
    sizes.clientWidth,
  );
  expect(sizes.brandLeft, "la marca empieza dentro de la ventana").not.toBeNull();
  expect(sizes.brandLeft as number, "la marca empieza dentro de la ventana").toBeGreaterThanOrEqual(0);
  expect(sizes.brandRight as number, "la marca termina dentro de la ventana").toBeLessThanOrEqual(
    sizes.clientWidth,
  );
  // La marca no queda recortada por su propia caja (texto escondido).
  expect(sizes.brandScrollWidth as number, "la marca no se corta").toBeLessThanOrEqual(
    sizes.brandClientWidth as number,
  );
}
