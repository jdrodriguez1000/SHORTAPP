import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    rules: {
      // La única hoja de estilos es /styles.css (D-011): la usan las pantallas de React
      // y las páginas HTML que arma el servidor, por eso se enlaza con <link> a mano.
      "@next/next/no-css-tags": "off",
      // DT-009: ninguna función con más de 10 caminos; la misma medida del reviewer (D-024).
      complexity: ["error", 10],
      // T-018 (G1-c, L-094): una unión sin espacio tras un Edit (`clave:"…"`, `a,b`) falla el lint.
      // Reglas de ESLint 9 "en retiro" (disponibles hasta ESLint 11); al subir, cambiarlas por @stylistic.
      "key-spacing": "error",
      "comma-spacing": "error",
    },
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // T-018 (G1-a, L-076, L-088): carpetas que generan las corridas de Playwright, no son código del proyecto.
    "playwright-report/**",
    "test-results/**",
  ]),
]);

export default eslintConfig;
