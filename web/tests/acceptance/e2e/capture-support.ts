// Apoyo de los archivos de capturas (lote 7 de VS-001 en adelante).
// DT-013 (VS-002, lote 1): aquí vive lo que se repetía en los *.captures.spec.ts: anchos y modos (D-019), carpeta de
// salida, "solo a pedido y con la app compilada", dejar el estado explícito y guardar la imagen.
// L-036: ningún estado alcanzado con un clic se captura con el mouse encima de un control (el navegador lo pintaría con
// su estilo de "mouse encima"). El mouse se lleva a la esquina superior derecha (la cabecera, sin controles) y se
// comprueba que ningún control quedó bajo él.
import path from "node:path";
import { expect, test, type Locator, type Page } from "@playwright/test";

/** Anchos de D-019: el de referencia del portátil y el más angosto de cada tramo (design-system §1). */
export const CAPTURE_SIZES = [
  { name: "1366", viewport: { width: 1366, height: 768 } },
  { name: "1024", viewport: { width: 1024, height: 768 } },
  { name: "640", viewport: { width: 640, height: 800 } },
  { name: "320", viewport: { width: 320, height: 568 } },
] as const;
export const CAPTURE_SCHEMES = [
  { name: "claro", colorScheme: "light" },
  { name: "oscuro", colorScheme: "dark" },
] as const;

export type CaptureSize = (typeof CAPTURE_SIZES)[number];
export type CaptureScheme = (typeof CAPTURE_SCHEMES)[number];

/** Carpeta de salida: _project/slices/<slice>/evidence/capturas/<lote>/. */
export function captureDir(slice: string, lot: string): string {
  return path.resolve(__dirname, "../../../../_project/slices", slice, "evidence/capturas", lot);
}

/** Dentro de test.describe: las capturas se toman a pedido y desde la app compilada (D-019). */
export function skipUnlessCapturesRequested(): void {
  test.skip(process.env.CAPTURES !== "1", "Las capturas se toman a pedido (CAPTURES=1), con la app compilada.");
  test.skip(!process.env.CI, "Con CI=true la configuración levanta la app compilada (npm run start).");
}

/** Fija el tamaño y el modo (claro u oscuro) de una captura. */
export async function useSizeAndScheme(page: Page, size: CaptureSize, scheme: CaptureScheme): Promise<void> {
  await page.setViewportSize(size.viewport);
  await page.emulateMedia({ colorScheme: scheme.colorScheme });
}

/** Estado explícito: sin foco y arriba del todo. */
export async function blurAndScrollTop(page: Page): Promise<void> {
  await page.evaluate(() => {
    (document.activeElement as HTMLElement | null)?.blur();
    window.scrollTo(0, 0);
  });
}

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

/**
 * Deja el estado explícito antes de capturar: el foco donde dice la tabla de estados (o sin foco, con null), la página
 * arriba (después del foco, para que el foco no la mueva) y el mouse lejos de los controles.
 */
export async function settleFocusAndMouse(page: Page, focusTarget: Locator | null, why: string): Promise<void> {
  if (focusTarget) {
    await focusTarget.focus();
  } else {
    await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
  }
  await page.evaluate(() => window.scrollTo(0, 0));
  await moveMouseAway(page);
  if (focusTarget) {
    await expect(focusTarget, why).toBeFocused();
  } else {
    expect(await page.evaluate(() => document.activeElement === document.body), "sin foco").toBe(true);
  }
  expect(await page.evaluate(() => window.scrollY), "captura desde arriba").toBe(0);
}

/** El indicador de desarrollo de Next.js vive en <nextjs-portal>: en la app compilada no existe. */
export async function expectCompiledApp(page: Page): Promise<void> {
  await expect(page.locator("nextjs-portal"), "captura de la app compilada, no de next dev").toHaveCount(0);
}

/**
 * Guarda la página completa como <outputDir>/<name>.png. Sin animaciones (T-018, PV-CAP): una rueda que gira cambiaría
 * el hash sin cambio visible, y la comparación por hash (D-046) mandaría al designer capturas iguales.
 */
export async function saveCapture(page: Page, outputDir: string, name: string): Promise<void> {
  await page.screenshot({ path: path.join(outputDir, `${name}.png`), fullPage: true, animations: "disabled" });
}
