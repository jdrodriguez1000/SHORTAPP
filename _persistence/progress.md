# Progreso del proyecto
**Última actualización:** 2026-12-07 · **Versión del producto:** 0.004.000

> **Reglas del archivo:** gerencial, no acumulativo: se **reemplaza** en cada cierre (historial en git). Máx. **50 líneas**. Estructura fija: Última actualización · Dónde estamos · Última sesión · En curso · Próximos pasos (desde `tasks.md`) · Bloqueos / pendientes del usuario.

## Dónde estamos
- **Fase actual:** slice 1 de 6, **VS-001** "Acortar y abrir un enlace" (walking skeleton): **preparación §2.5 terminada**. Siguiente etapa: tester, trabajo A del lote 1 (SMOKE-1), luego coder.
- **Carpeta de la slice:** `C:\Users\USUARIO\Documents\PROYECTOS\SHORTAPP-VS-001`, rama `feature/VS-001-acortar-y-abrir` (solo local, aún sin subir; se sube al cerrar el lote 1).
- **Producto:** ShortApp, acortador de enlaces personal en internet (panel privado, redirección pública). Roadmap de 6 slices en `_project/roadmap.md`.

## Última sesión (2026-12-07)
- **`main` `8f5d037`:** llenados los `COMPLETAR AL DECIDIR:` ya decididos (AGENTS.md, playbook, engineering-proyecto, project-context + término `normalizedUrl`, roadmap regla 6, design-system, tdd-cycle) y las guardas de coder y tester, con 5 pruebas nuevas en `guards.test.mjs` (11/11 en verde). Se suma `npm test` a la guarda del coder.
- **Rama, `f53d99c`:** `create-next-app@16.4.5` en `web/` (Next 16.4.5, React 19.3.0), `@types/node@^24` (D-016), `vitest@5.0.3`, `@playwright/test@1.64.1`, Chromium; `vitest.config.mts`, `playwright.config.ts`, scripts y `.gitignore` (`!.env.example`, resultados de Playwright). Auditoría: 0 vulnerabilidades. typecheck, lint, test y `playwright --list` en verde.
- **Rama, `15a9727`:** pruebas de humo R-4 (portapapeles) y R-5 (caché de redirección) con control: ambas OK → TC-004 y TC-056 van sin plan B.
- Repositorio público y minutos de Actions en 0 USD: verificados.
- DT-001 (ESLint 9 sin soporte), D-016, lecciones L-007 a L-009.

## En curso
- T-002 (VS-001): lote 1 sin empezar. Ningún pane abierto.

## Próximos pasos (desde tasks.md)
1. Leer completo `orchestrator-playbook` y lanzar al **tester** (trabajo A, lote 1: SMOKE-1) con `--cwd` en la carpeta de la slice; mostrar antes el paquete de contexto al usuario.
2. Commit en rojo `test(acceptance)` y lanzar al **coder** (lote 1, P-1 y P-2).
3. En P-1: fijar `engines` con Node 24 y elegir Node 24 en Vercel (D-016); el usuario importa el repo en Vercel.
4. Crear `_project/status.html` y publicarla en GitHub Pages (T-003, D-014).

## Bloqueos / pendientes del usuario
- Lote 1: importar el repositorio en Vercel (Root Directory = `web`, Node 24) y apagar Deployment Protection en previews.
- Lote 2: elegir usuario y clave temporales y ponerlos en Vercel y `web/.env.local` (sin dictarlos en el chat).
- Lote 4: crear cuenta Neon Free, proyecto `shortapp` y ramas `preview` y `dev`.
- Bordes que esperan: caracteres invisibles (VS-005); rutas de varios segmentos `/a/b` (VS-006, para el architect).
- Marcadores aún sin decidir: base de pruebas de los breakers, herramientas del reviewer y del security (duplicación, código sin uso, detector de secretos, mutación) y capturas del informe final.
