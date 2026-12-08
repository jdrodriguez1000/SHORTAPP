// JOURNEY-1 — prueba de punta a punta publicada (VS-001, lote 8, paso P-10). Pasos en published-journey-checks.ts.
// Corre en local (sin BASE_URL) y contra la previsualización: cd web, luego npx playwright test
// tests/acceptance/e2e con BASE_URL, ADMIN_USER y ADMIN_KEY (plan §3 P-10).
// Rojo de control (L-009): con una ADMIN_KEY equivocada en la terminal (manda sobre web/.env.local, porque
// process.loadEnvFile no pisa una variable que ya existe), falla en el paso 2, en la entrada al panel: 401 y sin
// shorten-form, con el mensaje "JOURNEY-1, entrada al panel …". No falla por tiempo de espera.
import { test } from "@playwright/test";
import { runJourney } from "./published-journey-checks";

test.describe("Recorrido publicado (P-10)", () => {
  test("JOURNEY-1 — entrar con clave, acortar, copiar y abrir", async ({ browser }) => {
    await runJourney(browser);
  });
});
