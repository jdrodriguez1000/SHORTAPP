# Tareas del proyecto
**Última actualización:** 2026-12-09
**Último ID usado:** T-010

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
| T-009 | Fusionar el PR #4 (`hookTimeout` a 60 s, D-032) con el visto bueno del usuario | Alta | Backlog | — |
| T-010 | VS-002: lanzar al designer (F-003, F-004) | Alta | Backlog | — |
| T-004 | Propuesta para VEGU: walking skeleton mínima (D-022) | Media | Backlog | — |

## Detalle
| ID | Tarea | Prioridad | Estado | Depende de | Nota |
|---|---|---|---|---|---|
| T-009 | Fusionar el PR #4 (`hookTimeout` a 60 s, D-032) con el visto bueno del usuario | Alta | Backlog | — | CI del PR #4 corriendo al cierre (commit `631e8ca`). Tras fusionar: borrar `../SHORTAPP-hook` (`git worktree remove --force`), la rama local y remota; marcar D-027 como reemplazada por D-032 |
| T-010 | VS-002: lanzar al designer (F-003, F-004) | Alta | Backlog | — | Trabajo B en la carpeta principal: pantallas de pedir el código y de escribirlo, estados y textos (propuestos por el architect en §5 de cada feature), "texto largo sin espacios" (D-029), estado "enviando" contra el doble clic. El usuario pidió no lanzarlo el 2026-12-09 |
| T-004 | Propuesta para VEGU: walking skeleton mínima (D-022) | Media | Backlog | — | VS-001 cerrada 2026-12-09: medir por lote instalación (1, 2, 4) frente a funcionalidad (3, 5–7) y días hasta producción (métricas en `clasificacion-9c.md`); redactar el texto exacto para PI-4 (`engineering.md`), regla 2 del molde de `roadmap.md` y la definición del architect. Junto con L-030, L-031, D-029 (comprobar en la retrospectiva de VS-002) y las demás `→ VEGU` |
