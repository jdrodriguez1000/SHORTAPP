# Progreso del proyecto
**Última actualización:** 2026-12-08 · **Versión del producto:** 0.004.000

> **Reglas del archivo:** gerencial, no acumulativo: se **reemplaza** en cada cierre (historial en git). Máx. **50 líneas**. Estructura fija: Última actualización · Dónde estamos · Última sesión · En curso · Próximos pasos (desde `tasks.md`) · Bloqueos / pendientes del usuario.

## Dónde estamos
- **Fase actual:** slice 1 de 6, **VS-001** "Acortar y abrir un enlace" (walking skeleton): lotes 1 a 7 cerrados; **lote 8 (P-10, E2E publicada)** con el tester A terminado, sin verificar ni commit. Luego, la revisión de cierre.
- **Carpeta de la slice:** `C:\Users\USUARIO\Documents\PROYECTOS\SHORTAPP-VS-001`, rama `feature/VS-001-acortar-y-abrir`, subida hasta `8435dfc`. **Tiene cambios sin commit del tester** (ver abajo). Previsualización: https://shortapp-git-feature-vs-0-c63cee-jdrodriguez1000-8207s-projects.vercel.app
- **Producto:** ShortApp, acortador de enlaces personal en internet (panel privado, redirección pública). Roadmap de 6 slices en `_project/roadmap.md`.

## Última sesión (2026-12-08, noche — corta, por límite de uso)
- Tester A del lote 8 (pane `tester — VS-001`, agente `tester-l8`; puede seguir abierto): `STATUS: DONE`. Reporte: `reports/tester.md` sección `# Lote 8 - trabajo A - VS-001`.
- Entregó, sin commit: `published-journey.spec.ts` + `published-journey-checks.ts` (JOURNEY-1, verde en local; control con clave equivocada → 401 en la entrada), `test.skip` con `BASE_URL` en `home.captures.spec.ts`, aserción de `open-link-checks.ts` que ya no muestra el valor de `Authorization` (L-042), `evidence/lote-8/journey-1-local.md` y el borrador `evidence/lote-8/dispositivo.md`.
- Temporal a borrar: `web/tests/acceptance/e2e/zz-journey.temp.spec.ts` (prueba de las pruebas, esperado 10 passed).
- Lecciones L-042 a L-044 (del tester).

## En curso
- T-002 (VS-001): lote 8, etapa 7a (verificación del Manager del trabajo A).

## Próximos pasos (desde tasks.md)
0. **T-006 (primero, pedido del usuario): cambiar la clave temporal del panel** en Vercel (Production y Preview) y en `web/.env.local`, sin mostrarla; comprobar 401 con la vieja y 200 con la nueva en la previsualización.
1. **Verificar el trabajo A** (etapa 7a): los 15 puntos de su autorrevisión; correr `npx playwright test tests/acceptance/e2e/zz-journey.temp.spec.ts` (10 passed) y `published-journey.spec.ts` en local; luego **borrar el temporal** (`zz-` en `web/tests` = 0) y hacer el commit `test(acceptance): VS-001 — JOURNEY-1 publicada (P-10)` en la rama; subirla y esperar la CI.
2. **Corridas publicadas** (plan §3 P-10 "Cómo corre"): primero el rojo de control **solo** con `published-journey.spec.ts` y una `ADMIN_KEY` equivocada en la terminal (debe dar 401 en el paso 2); luego `npx playwright test tests/acceptance/e2e` con `BASE_URL` = previsualización (las capturas deben salir "skipped"). Guardar ambas en `evidence/lote-8/`. TC-039 (búsqueda §7.2). Completar `<PREVIEW_URL>`/`<SHORT_URL>` en `dispositivo.md` y pasárselo al usuario.
3. Revisión de cierre de nivel Alto (breakers, reviewer con mutación, security); antes, decidir la base de pruebas de los breakers (candidata: una rama de Neon por breaker, D-020). Luego aceptación, PR, producción y cierre de la slice (versión, métricas, retrospectiva con L-020 y L-041, T-004).

## Bloqueos / pendientes del usuario
- **Decidido por el usuario:** la clave salió una vez en la terminal del tester (no en archivos); se cambia como primera tarea de la próxima sesión (T-006).
- Bordes que esperan: caracteres invisibles y puerto `:443` (VS-005); rutas `/a/b` (VS-006); filtro de forma de `openShortLinkHandler` (revisión de cierre).
- Marcadores sin decidir: base de pruebas de los breakers, herramientas del reviewer y del security, capturas del informe final.
- Vigilar: `npm test` agotó el tiempo 2 de 6 veces al coder (PGlite en frío); si reaparece, proponer el debugger.
- Nota: el despliegue de producción de `main` en Vercel falla ("Root Directory web does not exist") hasta fusionar VS-001: esperado (L-017).
