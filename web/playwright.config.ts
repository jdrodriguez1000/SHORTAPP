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
        reuseExistingServer: !process.env.CI,
      },
});
