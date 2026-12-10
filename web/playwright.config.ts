// Configuración de Playwright (pruebas de punta a punta, E2E). Plan VS-001 §5.6.
import { existsSync } from "node:fs";
import { defineConfig, devices } from "@playwright/test";

// En el portátil, las variables (usuario y clave del panel, base de datos) vienen de .env.local.
if (existsSync(".env.local")) {
  process.loadEnvFile(".env.local");
}

// Contra una dirección publicada (BASE_URL) no se levanta el servidor local.
const baseURL = process.env.BASE_URL ?? "http://localhost:3000";
const bypassSecret = process.env.VERCEL_AUTOMATION_BYPASS_SECRET;

// Plan VS-002 §5.7 y §5.8: en el portátil y en la CI (sin BASE_URL), la app escribe cada correo
// como archivo en esta carpeta y no llama a Resend; el servidor que arranca Playwright la hereda.
if (!process.env.BASE_URL) {
  process.env.EMAIL_OUTBOX_DIR ||= "test-results/outbox"; // ||= : un valor vacío no apaga la carpeta (lote 4, P1)
}

export default defineConfig({
  testDir: "tests/acceptance/e2e",
  // En la CI, un test.only olvidado hace fallar la corrida.
  forbidOnly: !!process.env.CI,
  retries: 0,
  workers: 1,
  reporter: [["list"], ["html", { open: "never" }]],
  use: {
    baseURL,
    locale: "es-CO",
    timezoneId: "America/Bogota",
    trace: "retain-on-failure",
    // Solo si la protección de Vercel estuviera activa en las previsualizaciones.
    ...(bypassSecret
      ? {
          extraHTTPHeaders: {
            "x-vercel-protection-bypass": bypassSecret,
            "x-vercel-set-bypass-cookie": "true",
          },
        }
      : {}),
  },
  // Un solo dispositivo: el portátil (D-006, D-010).
  projects: [
    {
      name: "chromium-desktop",
      use: { ...devices["Desktop Chrome"], viewport: { width: 1366, height: 768 } },
    },
  ],
  webServer: process.env.BASE_URL
    ? undefined
    : {
        command: process.env.CI ? "npm run start" : "npm run dev",
        url: "http://localhost:3000",
        // Plan VS-002 §5.8: nunca reutilizar un `npm run dev` abierto a mano (sin la carpeta de
        // correos enviaría correos reales). Si el puerto 3000 está ocupado, Playwright avisa y se detiene.
        reuseExistingServer: false,
      },
});
