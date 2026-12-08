// Apoyo de los archivos de capturas (lote 7 en adelante).
// L-036: ningún estado alcanzado con un clic se captura con el mouse encima de un control (el navegador lo pintaría con
// su estilo de "mouse encima"). El mouse se lleva a la esquina superior derecha (la cabecera, sin controles) y se
// comprueba que ningún control quedó bajo él.
import { expect, type Page } from "@playwright/test";

export async function moveMouseAway(page: Page): Promise<void> {
  const viewport = page.viewportSize();
  expect(viewport, "la captura fija su tamaño de ventana").not.toBeNull();
  await page.mouse.move(viewport!.width - 2, 2);
  expect(
    await page.evaluate(() =>
      Array.from(
        document.querySelectorAll("button:hover, a:hover, input:hover, textarea:hover, select:hover, label:hover, [role='button']:hover"),
        (el) => el.getAttribute("data-testid") ?? el.tagName,
      ),
    ),
    "ningún control queda bajo el mouse en la captura (L-036)",
  ).toEqual([]);
}
