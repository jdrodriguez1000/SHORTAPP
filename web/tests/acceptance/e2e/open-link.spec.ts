// Abrir la dirección corta en el navegador (VS-001, lote 7, paso P-9). F-002: TC-041 (CA-16), TC-056 (CA-18) y la
// parte de navegador de TC-046 (CA-17; F-002 §5.5 y §5.6). TC-042 a TC-046, TC-057 y el estado 3 están en
// integration/open-link.test.ts.
// Cada prueba usa un navegador nuevo, sin usuario ni clave (plan §3 P-9). Los enlaces se crean con la API real y
// direcciones únicas por corrida (plan §5.6).
// Rojo esperado antes del código (plan §3 P-9): /{shortCode} responde la página 404 por defecto de Next.js: sin 307,
// sin Location, sin el h1 "Enlace no encontrado" y sin el título de pestaña de §6.2.
import { test } from "@playwright/test";
import { scenarioNotFoundInBrowser, scenarioTc041, scenarioTc056 } from "./open-link-checks";

test.describe("Abrir la dirección corta (P-9)", () => {
  test("TC-041 — crear un enlace a https://ejemplo.com/destino y abrir su shortUrl en un navegador nuevo, sin clave: una redirección 307 lleva a la longUrl y nunca se pide la clave", async ({
    page,
    request,
  }) => {
    await scenarioTc041(page, request);
  });

  test("TC-056 — abrir dos veces la misma shortUrl en el mismo navegador: las dos aperturas llegan a la app (307 con no-store, no desde la caché) y las dos terminan en la longUrl", async ({
    page,
    request,
  }) => {
    await scenarioTc056(page, request);
  });

  for (const width of [1366, 320]) {
    test(`TC-046 — en el navegador, a ${width} px: abrir /aB3x-9 sin clave muestra «Enlace no encontrado» con sus textos exactos, no redirige, no pide clave y no tiene desplazamiento horizontal`, async ({
      page,
    }) => {
      await scenarioNotFoundInBrowser(page, width);
    });
  }
});
