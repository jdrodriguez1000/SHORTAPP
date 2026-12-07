# Tareas del proyecto
**Última actualización:** 2026-12-07
**Último ID usado:** T-003

> **Reglas del archivo:**
> - Cada tarea: `ID (T-XXX)` · `Tarea` · `Prioridad` (Alta / Media / Baja) · `Estado` · `Depende de` · `Nota`. Estados: `Backlog`, `In Progress`, `Completed`, `Suspended`, `Cancelled`.
> - **Solo tareas abiertas** (`Backlog`, `In Progress`). Las `Completed` / `Suspended` / `Cancelled` se retiran y quedan en git (`git log --grep "T-XXX"`).
> - Suspender o cancelar exige motivo y una `D-XXX`. Una suspendida se retoma con **el mismo ID**. Los IDs nunca se reutilizan.
> - Índice ordenado por prioridad (Alta → Media → Baja), `In Progress` primero; se reescribe desde el detalle en cada cierre.
> - Una tarea no pasa a `In Progress` con dependencias sin `Completed`; si una dependencia se suspende o cancela, revisar las que dependen de ella.
> - Máximo **2 tareas `In Progress`**. Límite del archivo: **150 líneas**.

## Índice (tareas abiertas, por prioridad)
| ID | Tarea | Prioridad | Estado | Depende de |
|---|---|---|---|---|
| T-002 | VS-001 — Acortar y abrir un enlace (walking skeleton) | Alta | In Progress | — |
| T-003 | Página de avance `_project/status.html` publicada en GitHub Pages | Media | Backlog | — |

## Detalle
| ID | Tarea | Prioridad | Estado | Depende de | Nota |
|---|---|---|---|---|---|
| T-002 | VS-001 — Acortar y abrir un enlace (walking skeleton) | Alta | In Progress | — | Plan aprobado 2026-12-06 (`_project/slices/VS-001/plan.md`, 8 lotes; stack D-008 a D-016). Preparación §2.5 terminada 2026-12-07 (rama `feature/VS-001-acortar-y-abrir` en `../SHORTAPP-VS-001`, subida). Lotes 1 (P-1, P-2), 2 (P-3), 3 (P-4) y 4 (P-5) cerrados 2026-12-07: CI en verde; base Neon conectada por la integración de Vercel (D-020). Sigue: tester A del lote 5 (P-6) → commit en rojo → coder P-6. Panel con usuario y clave temporales (D-003, D-005) |
| T-003 | Página de avance `_project/status.html` publicada en GitHub Pages | Media | Backlog | — | D-014: workflow `.github/workflows/status-page.yml` que publica solo ese archivo; colores de "Grafito" (D-007); se actualiza en cada cierre |
