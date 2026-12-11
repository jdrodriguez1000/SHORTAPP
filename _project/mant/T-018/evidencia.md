# T-018 — Evidencia

> La escribe el Manager. Criterios en `criterios.md`. Fechas en hora de Colombia.

## Lote 1 — grupos 1 y 3 (2026-12-11)

| ID | Rojo (antes del cambio) | Verde (después) |
|---|---|---|
| CA-1 | `npm run lint` con `playwright-report/trace/x.js` y `test-results/x.js` (`var = ;`): exit 1, 2 errores "Parsing error" en esos archivos | Mismos archivos: exit 0, ninguno revisado |
| CA-2 | `CI=true CAPTURES=1 npx playwright test request-code.captures.spec.ts -g "f003-estado-2-enviando"` dos veces con la app compilada: **8 de 8** capturas con `sha256` distinto entre corridas | Con `animations: "disabled"`: **8 de 8 iguales**; la rueda se ve en la imagen (revisada `1366-claro`). Las capturas de VS-002 se restauraron con `git checkout` al terminar |
| CA-3 | `src/zz-spacing-probe.ts` con `{ a:"x" }` y `f(a: number,b: number)`: lint en verde, sin avisos | Lint en rojo: `key-spacing` (1) y `comma-spacing` (1) en la sonda. Casos viejos: **2** (`src/db/schema.ts` `pgTable,timestamp`; `src/server/links/create-link.test.ts` línea 74), corregidos; sonda borrada; lint exit 0 |
| CA-4 | — | `planner.md` §3, punto 7: prueba con peticiones a la vez contra la base real para reglas de "como máximo N" / "uno a la vez" |
| CA-5 | — | Playbook §2 ("Revisión visual por lote": las capturas las corre el Manager) y §4 (comandos con variables delante) |
| CA-6 | — | Playbook §8: `gh pr merge <n> --merge --match-head-commit <hash> --body-file <archivo>` |
| CA-7 | El script no existía en el repositorio | `.claude/scripts/env-breakers.sh` con archivos inventados: (1) normal, exit 0, destino con `AUTH_HASH_SECRET`, `AUTHORIZED_EMAIL` y la `DATABASE_URL` nueva, sin `RESEND_*`; la salida no contiene ningún valor (0 apariciones de la marca `SECRETO`); (2) sin argumentos, exit 2; (3) destino existente, exit 2; (4) conexión que no es `postgres(ql)://`, exit 2, sin archivo; (5) origen que falta, exit 2, sin archivo; (6) mismo archivo, exit 2. Playbook §8, paso 3 de los breakers |
| CA-8 | Condición vieja contra un reporte con `# Lote 3`, `__COLA__` y `STATUS: DONE`: **termina** | Condición nueva: **sigue** esperando; sin el hueco, termina; un `__VIEJO__` de una sección anterior no cuenta |
| CA-9 | — | `npm run lint` exit 0 (1 aviso preexistente: `LoginScreen.tsx:194`, `no-location-assign-relative-destination`) · `npm run typecheck` exit 0 · `npm test`: ver abajo |

### `npm test` (suite unitaria) — fallo intermitente preexistente
- **En la rama, antes de D-037:** 2 de 2 corridas en rojo (3 y 2 archivos, "Hook timed out in 60000ms"); `create-link.test.ts` y `open-link.test.ts` solos: 84 de 84 en verde.
- **Causa probable de esos dos:** eran los únicos archivos con varias bases de PGlite en un mismo `beforeAll` (3 y 2), lo que D-037 prohíbe. **Arreglo aprobado por el usuario** (ficha regla 3): una base por `beforeAll`.
- **En la rama, después de D-037:** 3 corridas: ✅ 600/600 (189 s) · ❌ 15 de 33 archivos con cortes de 60 s (213 pasaron, 384 sin correr) · ✅ 600/600 (181 s).
- **Medida de `main` sin T-018** (carpeta limpia `--detach`, `npm ci`, 3 corridas seguidas): ❌ 1 archivo (`create-link`) · ❌ **15 de 33** · ❌ 2 archivos (`create-link`, `open-link`). **0 de 3 en verde.**
- **Lectura:** el fallo existe en `main` (no lo trae T-018). D-037 en esos dos archivos sí ayuda (0 de 3 → 2 de 3), pero queda otro fallo intermitente que corta 15 archivos a la vez, en `main` y en la rama: causa sin probar.
- **Decisión del usuario (2026-12-11):** medir `main` (hecho) y hacer el commit del lote 1 con 2 de 3 en verde; decide la CI. El corte de 15 archivos queda como pendiente para el debugger.
- **CI de la rama** (run 48894932355, sobre `6ec4fd3`): ✅ lint, tipos, `npm test` 600/600, `test:pg` 19/19, E2E 210 en verde.
