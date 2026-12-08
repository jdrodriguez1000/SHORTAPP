# Progreso del proyecto
**Última actualización:** 2026-12-08 · **Versión del producto:** 0.004.000

> **Reglas del archivo:** gerencial, no acumulativo: se **reemplaza** en cada cierre (historial en git). Máx. **50 líneas**. Estructura fija: Última actualización · Dónde estamos · Última sesión · En curso · Próximos pasos (desde `tasks.md`) · Bloqueos / pendientes del usuario.

## Dónde estamos
- **Fase actual:** slice 1 de 6, **VS-001** "Acortar y abrir un enlace": construcción terminada (8 de 8 lotes). **Revisión de cierre (nivel Alto), ronda 1:** breakers hechos y clasificados; faltan las 3 correcciones y luego reviewer ∥ security.
- **Carpeta de la slice:** `C:\Users\USUARIO\Documents\PROYECTOS\SHORTAPP-VS-001`, rama `feature/VS-001-acortar-y-abrir`, subida hasta `025a6f1`, limpia. Previsualización: https://shortapp-git-feature-vs-0-c63cee-jdrodriguez1000-8207s-projects.vercel.app
- **Producto:** ShortApp, acortador de enlaces personal en internet (panel privado, redirección pública). Roadmap de 6 slices en `_project/roadmap.md`.

## Última sesión (2026-12-08, tarde)
- Lote 8 cerrado: 7a verificada (temporal 10/10, local 5/5), commit `a01b87f`, CI verde (231 unitarias, 79 E2E). Contra la previsualización: control con clave falsa → 401 en el paso 2; E2E 79 passed / 132 skipped. TC-039: 0 resultados en 78 commits. Celular y portátil 15/15 (el usuario lo confirmó en conjunto, sin fotos). Evidencia en `evidence/lote-8/`.
- Preparación de la revisión de cierre (D-023, D-024, commit `4e6ca12` en la rama): guardas de breakers, reviewer y security llenadas y probadas; gitleaks 8.30.1; Stryker 10.1.1 en `C:\Users\USUARIO\herramientas\stryker` (L-046); `neonctl` autorizado en la organización de Vercel.
- Breakers (ramas Neon `break-uso`/`break-codigo`, ya borradas junto con sus carpetas y paneles): 9 hallazgos, todos reproducidos por el Manager. Clasificación 9c aprobada por el usuario (D-025), en `reports/clasificacion-9c.md`.

## En curso
- T-002 (VS-001): revisión de cierre, ronda 1 → correcciones.

## Próximos pasos (desde tasks.md)
1. **Ronda 1 como lote pequeño** (manual §2): actualizar `plan.md` §5.4 en la rama con D-025 (Content-Type `application/json` obligatorio → 400 `INVALID_BODY`). Luego **tester A**: E2E de BRK-U-1 (sin desplazamiento horizontal con palabra larga en la descripción, 320 y 1366 px) y BRK-U-2 (envío `text/plain` desde otro sitio → no 201 y la dirección sigue libre), partiendo de las reproducciones en `reports/breaker-user.md`. Commit en rojo.
2. **Coder**: pruebas unitarias en rojo desde `reports/breaker-code.md` para BRK-C-2 (`///`, `\`, `%2E`, `https:///EJEMPLO.COM` → 409, un solo enlace) y BRK-U-2 (`createLinkHandler` con `text/plain` → 400 `INVALID_BODY`); corregir `normalize-long-url.ts` (leer con `new URL`), `create-link-handler.ts` y `styles.css` (BRK-U-1). CI en verde; tester B solo sobre esos commits; designer C si cambia una captura.
3. **Reviewer (con mutación) ∥ security** sobre la rama (paquete: D-024; aviso de L-047; clickjacking pendiente del breaker-user). Luego mi verificación (§7), aceptación en la previsualización, PR, producción y cierre de la slice (versión, métricas, retrospectiva, T-004).

## Bloqueos / pendientes del usuario
- Ninguno para la ronda 1: la clasificación ya está aprobada.
- Al terminar la revisión: aceptación del usuario en la previsualización (commit exacto) y del mensaje de fusión.
- Bordes que esperan nuevos: BRK-U-3/4/5 → VS-003; BRK-C-1/4 → VS-005. Deuda nueva: DT-005.
- Vigilar: `npm test` agotó el tiempo 2 de 6 veces al coder (PGlite en frío); si reaparece, proponer el debugger.
- Nota: el despliegue de producción de `main` en Vercel falla ("Root Directory web does not exist") hasta fusionar VS-001: esperado (L-017).
