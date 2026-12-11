// JOURNEY-1 — prueba de punta a punta (VS-001, lote 8, paso P-10). Pasos en published-journey-checks.ts.
// VS-002, lote 8 (P-8): el panel se abre con una sesión creada en la base de las pruebas (plan VS-002 §5.8), que
// contra BASE_URL no existe. P-10 la reemplaza por JOURNEY-2, que entra pidiendo el código y vuelve a correr publicada.
import { test } from "@playwright/test";
import { runJourney } from "./published-journey-checks";

test.describe("Recorrido publicado (P-10)", () => {
  test.skip(!!process.env.BASE_URL, "Contra BASE_URL no hay base de pruebas: el recorrido publicado es JOURNEY-2 (P-10).");

  test("JOURNEY-1 — entrar con sesión, acortar, copiar y abrir", async ({ browser }) => {
    await runJourney(browser);
  });
});
