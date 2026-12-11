# T-018 — Lote de mantenimiento tras VS-002: criterios de aceptación

> Escritos **antes** de cambiar nada (PI-5), el 2026-12-11. Alcance aprobado por el usuario con fichas `change-triage` (grupos 1, 2 y 3). Nivel de riesgo **Alto**, revisión extra recortada a security + reviewer (aprobado por el usuario). Construye el Manager en `chore/T-018-mantenimiento`.
> Cada criterio dice cómo se comprueba; la evidencia va en `evidencia.md` de esta carpeta.

## Lote 1 — grupos 1 y 3 (configuración y documentos)

| ID | Cambio | Criterio de aceptación | Cómo se comprueba (rojo antes, verde después) |
|---|---|---|---|
| CA-1 | G1-a | Con una carpeta `web/playwright-report/` o `web/test-results/` que contiene JavaScript con errores de lint, `npm run lint` termina en verde | Crear `playwright-report/trace/x.js` y `test-results/x.js` con `var a = 1` sin usar: antes, lint en rojo; después, en verde |
| CA-2 | G1-b | Dos corridas de la captura `f003-estado-2-enviando` (la rueda girando) dan el **mismo hash** en cada tamaño y modo | Correr esa captura dos veces con la app compilada y comparar `sha256sum`: antes, al menos un par distinto; después, los 8 pares iguales. Los archivos de evidencia de VS-002 se restauran con git al terminar |
| CA-3 | G1-c | Un archivo con `const o = { a:"x" }` o `f(a,b)` hace fallar `npm run lint` con `key-spacing` y `comma-spacing` | Archivo temporal en `web/src/`: antes, lint en verde; después, en rojo con esas dos reglas. El código actual queda con **0** avisos de esas reglas (si fueran más de ~10 casos viejos, G1-c pasa a deuda: ficha aprobada) |
| CA-4 | G3-a | `planner.md` exige una prueba de concurrencia contra PostgreSQL real para toda regla de "como máximo N" o "uno a la vez" sobre datos compartidos, y que "casi inalcanzable" no vale si la ruta es pública | Lectura del texto nuevo |
| CA-5 | G3-b | El playbook §4 dice que las capturas del lote las corre el Manager después del coder, y que un comando con variables delante no va en el paquete de un agente | Lectura del texto nuevo |
| CA-6 | G3-c | El playbook §8 fusiona con `gh pr merge <n> --merge --match-head-commit <hash> --body-file <archivo>` | Lectura del texto nuevo |
| CA-7 | G3-d | Existe un script que prepara `web/.env.local` de la carpeta de un breaker o del debugger: copia el de origen cambiando **solo** `DATABASE_URL` por la conexión de su rama de Neon y quitando las claves de Resend; **no imprime valores**; falla sin escribir nada si falta un argumento o el archivo de origen. El playbook §8 lo nombra | Correrlo con archivos inventados (sin secretos reales): salida sin valores, archivo resultante con las claves esperadas; sin argumentos, error y ningún archivo |
| CA-8 | G3-e | La espera del playbook §3 termina solo si además no quedan marcadores `__X__` en la sección del reporte | Correr la espera contra un reporte inventado con `__COLA__` y `STATUS: DONE`: no termina; sin el marcador, termina |
| CA-9 | Base | `npm run lint`, `npm run typecheck` y `npm test` en verde en el portátil; CI en verde en el PR | Salida de los comandos y enlace de la CI |

## Lote 2 — grupo 2 (guardas)
Se escriben al empezar el lote 2: cada guarda nueva lleva primero su caso en `.claude/hooks/guards.test.mjs`, en rojo.
