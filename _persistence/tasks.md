# Tareas del proyecto
**Última actualización:** 2026-12-10
**Último ID usado:** T-015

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
| T-015 | VS-002: construir el lote 5 (P-5, límite de envíos) | Alta | Backlog | — |
| T-004 | Propuesta para VEGU: walking skeleton mínima (D-022) | Media | Backlog | — |

## Detalle
| ID | Tarea | Prioridad | Estado | Depende de | Nota |
|---|---|---|---|---|---|
| T-015 | VS-002: construir el lote 5 (P-5, límite de envíos) | Alta | Backlog | — | Lote 4 cerrado (2026-12-10, rama en `8c7abb7`, CI 48604458986 de `9a4eca7` en verde). Plan §3 P-5: F-003 · TC-065 (parte "no cuentan para el límite"), TC-069, TC-070, TC-071, TC-072, TC-075 (parte aviso de espera), TC-102, TC-103, TC-108; estados 5, 6 y 7 de F-003. Flujo: tester trabajo A (`# Lote 5`; vaciar también `access_code_requests`, plan §5.8; copiar en el paquete el texto de L-074 y L-075, L-037) → verificar 15 puntos y correr sus pruebas → commit en rojo → coder (`# Lote 5 — VS-002`) → push → CI → capturas (Manager, D-019) → designer C. Antes: puerto 3000 libre. Nivel esperado: Alto. **Primer lote con pilotos PV (D-042 a D-046):** tutor por hitos (informar al terminar, sin esperar revisión), checkpoint `[PV-P2]` al cerrarlo, paquete del designer solo con capturas cambiadas por hash (recibidas/omitidas) y una fila en `_project/metrics-velocidad.md` §2 |
| T-004 | Propuesta para VEGU: walking skeleton mínima (D-022) | Media | Backlog | — | VS-001 cerrada 2026-12-09: medir por lote instalación (1, 2, 4) frente a funcionalidad (3, 5–7) y días hasta producción (métricas en `clasificacion-9c.md`); redactar el texto exacto para PI-4 (`engineering.md`), regla 2 del molde de `roadmap.md` y la definición del architect. Junto con L-030, L-031, D-029 (comprobar en la retrospectiva de VS-002) y las demás `→ VEGU`. Relacionado (2026-12-10): los pilotos de velocidad vuelven a VEGU por `_project/para-vegu.md` (D-042) |
