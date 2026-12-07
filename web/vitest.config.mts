// Configuración de Vitest (pruebas unitarias y de integración). Plan VS-001 §5.6.
import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    // Las pruebas corren en Node.js, sin navegador.
    environment: "node",
    // Pruebas del coder (junto al código) y pruebas de integración del tester.
    include: ["src/**/*.test.ts", "tests/acceptance/integration/**/*.test.ts"],
    // El atajo "@/..." apunta a src/. fileURLToPath (y no .pathname) para que en Windows
    // la ruta quede como C:\... y no como /C:/...
    alias: {
      "@/": fileURLToPath(new URL("./src/", import.meta.url)),
    },
  },
});
