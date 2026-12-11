// JOURNEY-2 — prueba de punta a punta publicada (VS-002, lote 9, paso P-10). Pasos en published-journey-checks.ts.
// Sin BASE_URL corre contra el servidor local (carpeta de correos); con BASE_URL, contra la previsualización, leyendo
// el código de Resend con RESEND_READ_API_KEY. Contra BASE_URL la corre el Manager (plan §3 P-10): envía 1 correo real.
import { test } from "@playwright/test";
import { runJourney } from "./published-journey-checks";

test("JOURNEY-2 — pedir el código, entrar, acortar y abrir sin sesión", async ({ browser }) => {
  // Triple del límite normal: contra la previsualización el correo puede tardar hasta 30 s en aparecer (plan §5.7).
  test.slow();
  await runJourney(browser);
});
