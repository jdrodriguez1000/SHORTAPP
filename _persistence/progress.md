# Progreso del proyecto
**Última actualización:** 2026-12-07 · **Versión del producto:** 0.004.000

> **Reglas del archivo:** gerencial, no acumulativo: se **reemplaza** en cada cierre (historial en git). Máx. **50 líneas**. Estructura fija: Última actualización · Dónde estamos · Última sesión · En curso · Próximos pasos (desde `tasks.md`) · Bloqueos / pendientes del usuario.

## Dónde estamos
- **Fase actual:** slice 1 de 6, **VS-001** "Acortar y abrir un enlace" (walking skeleton): **lote 1 de 8 cerrado** (P-1 y P-2). Sigue el lote 2 (P-3: panel `/admin` protegido con usuario y clave).
- **Carpeta de la slice:** `C:\Users\USUARIO\Documents\PROYECTOS\SHORTAPP-VS-001`, rama `feature/VS-001-acortar-y-abrir`, **subida a GitHub** (último commit `180a59c`).
- **Producto:** ShortApp, acortador de enlaces personal en internet (panel privado, redirección pública). Roadmap de 6 slices en `_project/roadmap.md`.

## Última sesión (2026-12-07)
- Tester A lote 1: SMOKE-1 a 1366 y 320 px + capturas (solo locales); prueba de las pruebas 17/17 verificada por el Manager; rojo `7bd6ebb`.
- Coder P-1 (`3424d1d`, 77 líneas vs ~95): `layout.tsx` (es-CO, título, `/styles.css`), `AppHeader.tsx`, `page.tsx`, `styles.css` con tokens de Grafito. Manager: borró restos de la plantilla y fijó `engines` Node 24.x (`4e4f0ef`).
- P-2: `.github/workflows/ci.yml` (`6a3fb0c`). Rojo comprobado en rama temporal `ci-red-check` (ya borrada): primero falló por tipos → D-017 (`next typegen && tsc`); luego por SMOKE-1 como se esperaba. CI de la rama en verde (corrida 47825989809).
- Vercel: proyecto `shortapp`, Root Directory `web`, Node 24.x, protección apagada (L-011). Previsualización revisada por el Manager (200, es-CO, ShortApp) y por el usuario en portátil (modo oscuro OK) y celular (sin desborde).
- `web/AGENTS.md` en git (D-018). Lecciones L-010 a L-014.

## En curso
- T-002 (VS-001): lote 1 cerrado; lote 2 sin empezar. Ningún pane abierto.

## Próximos pasos (desde tasks.md)
1. Lanzar en paralelo: **designer, trabajo C** con las capturas de `evidence/capturas/lote-1/` (cabecera del inicio) y **tester, trabajo A del lote 2** (`admin-access.spec.ts`, P-3).
2. Antes del coder del lote 2: el usuario elige usuario y clave temporales y los pone en Vercel (`ADMIN_USER`, `ADMIN_KEY`) y en `web/.env.local` (sin dictarlos en el chat).
3. Commit en rojo `test(acceptance)` y lanzar al **coder** (lote 2, P-3); cierre con búsqueda de secretos §7.2.
4. Crear `_project/status.html` y publicarla en GitHub Pages (T-003, D-014).

## Bloqueos / pendientes del usuario
- Lote 2: elegir usuario y clave temporales y ponerlos en Vercel y `web/.env.local`.
- Lote 4: crear cuenta Neon Free, proyecto `shortapp` y ramas `preview` y `dev`.
- Bordes que esperan: caracteres invisibles (VS-005); rutas de varios segmentos `/a/b` (VS-006, para el architect).
- Marcadores aún sin decidir: base de pruebas de los breakers, herramientas del reviewer y del security (duplicación, código sin uso, detector de secretos, mutación) y capturas del informe final.
- Nota: el despliegue de producción de `main` en Vercel queda vacío hasta fusionar VS-001 (esperado).
