# Progreso del proyecto
**Última actualización:** 2026-12-06 · **Versión del producto:** 0.004.000

> **Reglas del archivo:** gerencial, no acumulativo: se **reemplaza** en cada cierre (historial en git). Máx. **50 líneas**. Estructura fija: Última actualización · Dónde estamos · Última sesión · En curso · Próximos pasos (desde `tasks.md`) · Bloqueos / pendientes del usuario.

## Dónde estamos
- **Fase actual:** slice 1 de 6, **VS-001** "Acortar y abrir un enlace" (walking skeleton): **plan aprobado** (2026-12-06). Siguiente etapa: 6 (rama y carpeta de la slice) + preparación del plan §2.5. Aún no hay código.
- **Producto:** ShortApp, acortador de enlaces personal en internet (panel privado, redirección pública). Roadmap de 6 slices en `_project/roadmap.md`.

## Última sesión (2026-12-06, tarde)
- **Planner:** plan en `_project/slices/VS-001/plan.md`: 10 pasos del esbozo en **8 lotes** (~0 a ~170 líneas), contratos HTTP exactos (§5.4), textos (§6), trazabilidad de los 57 TC (§7). El Manager verificó los 16 puntos en disco: todos confirmados.
- El usuario aceptó todas las recomendaciones → **D-008 a D-015** (stack Next.js 16 en `web/`, Neon + Drizzle, Vitest + PGlite, Playwright, GitHub Actions, CSS propio, contratos del servidor, `/` solo cabecera, protección de Vercel apagada en previews, página de avance en GitHub Pages, coder sin `npm install`). D-004 reemplazada por D-008.
- Plan aprobado. Lecciones L-005 y L-006.

## En curso
- T-002 (VS-001): etapa 6, sin empezar. Pane del planner cerrado.

## Próximos pasos (desde tasks.md)
1. **Llenar los `COMPLETAR AL DECIDIR:`** ya decididos (D-008 a D-015) en `AGENTS.md`, `orchestrator-playbook`, `engineering-proyecto.md`, `project-context` (agregar término "Dirección normalizada" → `normalizedUrl`), `roadmap.md` regla 6 y las guardas de coder y tester (plan §2.6). Es riesgo Alto (cadena de entrega): mostrar el diff al usuario.
2. **Etapa 6:** `git worktree add ../SHORTAPP-VS-001 -b feature/VS-001-acortar-y-abrir main`.
3. **Preparación (plan §2.5), en modo tutor:** `create-next-app@16.4.5 web` (AGENTS.md: **No**, L-005), `!.env.example`, Vitest y Playwright (auditoría antes/después), configs de §5.6, commit `chore(VS-001)`, verificar Actions, pruebas de humo R-4 (portapapeles) y R-5 (caché de redirección).
4. Lanzar al **tester** (trabajo A, lote 1: SMOKE-1) y luego al coder.
5. Crear `_project/status.html` y publicarla en GitHub Pages (T-003, D-014).

## Bloqueos / pendientes del usuario
- Lote 1: importar el repositorio en Vercel (Root Directory = `web`) y apagar Deployment Protection en previews.
- Lote 2: elegir usuario y clave temporales y ponerlos en Vercel y `web/.env.local` (sin dictarlos en el chat).
- Lote 4: crear cuenta Neon Free, proyecto `shortapp` y ramas `preview` y `dev`.
- Borde que espera (VS-005): caracteres invisibles en extremos; comportamientos provisionales R-10 del plan. Propuesto por el planner: rutas de varios segmentos (`/a/b`) → borde que espera (VS-006), para el architect.
