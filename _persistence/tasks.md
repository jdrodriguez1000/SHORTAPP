# Tareas del proyecto
**Última actualización:** 2026-12-09
**Último ID usado:** T-008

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
| T-007 | Debugger: tiempos agotados de PGlite en `npm test` local (D-027) | Media | Backlog | — |
| T-008 | Retrospectiva de VS-001: cambios a las definiciones de architect, designer y planner | Media | Backlog | — |
| T-004 | Propuesta para VEGU: walking skeleton mínima (D-022) | Media | Backlog | — |
| T-005 | VS-002: revisar la copia de datos de producción en las previsualizaciones | Baja | Backlog | — |

## Detalle
| ID | Tarea | Prioridad | Estado | Depende de | Nota |
|---|---|---|---|---|---|
| T-007 | Debugger: tiempos agotados de PGlite en `npm test` local (D-027) | Media | Backlog | — | `npm test` en el portátil agota tiempos al crear PGlite (coder 2/6 en lote 7 y 3/3 en ronda 1; Manager 1/1, 13 de 248; reviewer 20 de 248 con `--maxWorkers=2` en paralelo con el security); CI siempre verde. Pregunta: por qué y qué cambio mínimo lo hace confiable; pista DT-012 (base nueva por prueba). Tiempo máximo 45 min. Lanzar antes de construir VS-002 (VS-001 ya cerrada); el debugger trabaja sobre `main` (`git worktree add --detach`) |
| T-008 | Retrospectiva de VS-001: cambios a las definiciones de architect, designer y planner | Media | Backlog | — | Propuestos en `_project/slices/VS-001/reports/clasificacion-9c.md` (Retrospectiva de agentes): (a) architect, bordes con "formas equivalentes de escribir la misma entrada"; (b) designer, estado "texto del usuario largo sin espacios"; (c) planner, "tipo de contenido aceptado y encabezados de seguridad de cada ruta". Cada uno con ficha `change-triage`; riesgo Alto (cadena de entrega), aprueba el usuario; antes de definir VS-002 |
| T-004 | Propuesta para VEGU: walking skeleton mínima (D-022) | Media | Backlog | — | VS-001 cerrada 2026-12-09: medir por lote instalación (1, 2, 4) frente a funcionalidad (3, 5–7) y días hasta producción (métricas en `clasificacion-9c.md`); redactar el texto exacto para PI-4 (`engineering.md`), regla 2 del molde de `roadmap.md` y la definición del architect. Junto con L-030, L-031 y las demás `→ VEGU` |
| T-005 | VS-002: revisar la copia de datos de producción en las previsualizaciones | Baja | Backlog | — | Cada rama `preview/<rama>` de Neon nace como copia de `main` (D-020): con enlaces reales, las previsualizaciones (sin protección de Vercel, D-013) tendrán una copia. Decidir al definir VS-002, cuando cambia el acceso |
