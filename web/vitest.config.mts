// Configuración de Vitest (pruebas unitarias y de integración). Plan VS-001 §5.6.
import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    // Las pruebas corren en Node.js, sin navegador.
    environment: "node",
    // DBG-001: el primer arranque de PGlite tarda 10–25 s si corre otra suite a la vez; el
    // límite por defecto de los hooks (10 s) lo cortaba. 60 s deja margen sin ocultar cuelgues.
    hookTimeout: 60_000,
    // El atajo "@/..." apunta a src/. fileURLToPath (y no .pathname) para que en Windows
    // la ruta quede como C:\... y no como /C:/... Con la clave de texto "@/" Vitest no lo
    // resolvía en Windows ("Cannot find package '@/db/schema'"); la expresión regular sí.
    alias: [{ find: /^@\//, replacement: fileURLToPath(new URL("./src/", import.meta.url)) }],
    // Dos grupos (plan VS-002 §5.8, ronda 1 de cierre): "unit" con PGlite (npm test) y "pg"
    // contra un PostgreSQL real (npm run test:pg), para lo que solo se ve con peticiones a la
    // vez: PGlite atiende de a una y nunca lo mostraría (BRK-C-1 a BRK-C-3).
    projects: [
      {
        test: {
          name: "unit",
          // Pruebas del coder (junto al código) y pruebas de integración del tester.
          include: ["src/**/*.test.ts", "tests/acceptance/integration/**/*.test.ts"],
          exclude: ["src/**/*.pg.test.ts"],
        },
      },
      {
        test: {
          name: "pg",
          include: ["src/**/*.pg.test.ts", "tests/acceptance/concurrency/**/*.test.ts"],
          // Todas vacían las mismas tablas de la misma base: un archivo a la vez.
          fileParallelism: false,
          setupFiles: ["tests/pg-env.setup.ts"],
          testTimeout: 60_000,
        },
      },
    ],
  },
});
