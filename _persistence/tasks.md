# Tareas del proyecto
**Última actualización:** 2026-12-06
**Último ID usado:** T-002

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

## Detalle
| ID | Tarea | Prioridad | Estado | Depende de | Nota |
|---|---|---|---|---|---|
| T-002 | VS-001 — Acortar y abrir un enlace (walking skeleton) | Alta | In Progress | — | DoR cumplido 2026-12-06: definición (F-001, F-002, 18 CA, 57 TC, esbozo de 10 pasos) y diseño (D-007) aprobados. Sigue el **planner**: confirma el stack de D-004 con documentación vigente y planes gratuitos, detalla los 10 pasos en lotes y llena los `COMPLETAR AL DECIDIR:` (incluida la página de avance `_project/status.html`). Luego coder… Panel con usuario y clave temporales (D-003, D-005) |
