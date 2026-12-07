# Rojo de la CI — P-2 (VS-001, lote 1)
**Fecha:** 2026-12-07 · **Lo corrió:** el Manager (plan §3 P-2)

Rama temporal `ci-red-check` desde `7bd6ebb` (test(acceptance), página de la plantilla) + `ci.yml`. Ya borrada del remoto y en local.

| Corrida | Commit | Resultado | Paso que falló | Razón |
|---|---|---|---|---|
| 47825308326 | `9839b4d` | failure | `npm run typecheck` | `TS2304: Cannot find name 'LayoutProps'`: en una copia limpia no existen los tipos de rutas de Next 16. **No era el rojo esperado.** Arreglo aprobado por el usuario: `"typecheck": "next typegen && tsc --noEmit"` (plan §5.6 actualizado) |
| 47825695104 | `eadc26b` | failure | `npm run test:e2e` | Las 2 SMOKE-1: `Expected: "ShortApp"` · `Received: "Create Next App"`. Lint, tipos, unitarias y build en verde. **Rojo por la razón correcta** |

## Verde de la CI en la rama
| Corrida | Commit | Resultado | Cifras |
|---|---|---|---|
| 47825989809 | `2c545c0` | success | E2E: 2 passed (SMOKE-1 a 1366 y 320), 4 skipped (capturas, solo locales a propósito); vitest sin archivos (`--passWithNoTests` hasta P-5) |
