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
    },
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
  ]),
]);

export default eslintConfig;
