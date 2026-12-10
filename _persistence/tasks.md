# Tareas del proyecto
**Última actualización:** 2026-12-10
**Último ID usado:** T-016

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
| T-016 | VS-002: construir el lote 6 (P-6, pantalla para escribir el código) | Alta | Backlog | — |
| T-004 | Propuesta para VEGU: walking skeleton mínima (D-022) | Media | Backlog | — |

## Detalle
| ID | Tarea | Prioridad | Estado | Depende de | Nota |
|---|---|---|---|---|---|
| T-016 | VS-002: construir el lote 6 (P-6, pantalla para escribir el código) | Alta | Backlog | — | Lote 5 cerrado (2026-12-10, rama en `0538617`, CI 48660097433 de `9fa72c9` en verde, prueba en la previsualización 3 de 3). Plan §3 P-6: F-003 · TC-058 (completo), TC-061, estados 9, 10 y 11; F-004 · estado 1 y estructura §5.1 (Entrar no hace nada aún). Flujo: tester trabajo A (`# Lote 6`; paquete listo en el scratchpad de la sesión del 2026-12-10, se rehace desde el plan; copiar L-074, L-075, L-080, L-081, L-037) → verificar 15 puntos y correr sus pruebas → commit en rojo → coder (`# Lote 6 — VS-002`; copiar L-082) → push → CI → capturas por hash contra `lote-5/` → designer C. Antes: puerto 3000 libre. Nivel esperado: Normal (solo pantalla). Pilotos PV: checkpoint `[PV-P2]` y fila en `metrics-velocidad.md` §2. Un intento del 2026-12-10 se detuvo a pedido del usuario sin cambios |
| T-004 | Propuesta para VEGU: walking skeleton mínima (D-022) | Media | Backlog | — | VS-001 cerrada 2026-12-09: medir por lote instalación (1, 2, 4) frente a funcionalidad (3, 5–7) y días hasta producción (métricas en `clasificacion-9c.md`); redactar el texto exacto para PI-4 (`engineering.md`), regla 2 del molde de `roadmap.md` y la definición del architect. Junto con L-030, L-031, D-029 (comprobar en la retrospectiva de VS-002) y las demás `→ VEGU`. Relacionado (2026-12-10): los pilotos de velocidad vuelven a VEGU por `_project/para-vegu.md` (D-042) |
