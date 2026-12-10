# Tareas del proyecto
**Última actualización:** 2026-12-10
**Último ID usado:** T-012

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
| T-012 | VS-002: construir el lote 2 (P-2, códigos y sesiones en la base) | Alta | Backlog | — |
| T-004 | Propuesta para VEGU: walking skeleton mínima (D-022) | Media | Backlog | — |

## Detalle
| ID | Tarea | Prioridad | Estado | Depende de | Nota |
|---|---|---|---|---|---|
| T-012 | VS-002: construir el lote 2 (P-2, códigos y sesiones en la base) | Alta | Backlog | — | Lote 1 cerrado (`e0baced`, CI 48552655674 en verde). P-2 es de **datos**: el tester no escribe pruebas (L-023); el coder escribe las suyas primero (plan §3 P-2, §5.1, §5.5, §5.6), genera la migración `create_access_codes_and_sessions` y la aplica a `dev` con `npm run db:migrate`. En paralelo: designer trabajo C con las 8 capturas de `evidence/capturas/lote-1/`. Cierre: autorrevisión del coder, push, CI en verde, tablas e índice único comprobados en la consola de Neon de la previsualización (captura en `evidence/lote-2/`). Nivel esperado: Alto |
| T-004 | Propuesta para VEGU: walking skeleton mínima (D-022) | Media | Backlog | — | VS-001 cerrada 2026-12-09: medir por lote instalación (1, 2, 4) frente a funcionalidad (3, 5–7) y días hasta producción (métricas en `clasificacion-9c.md`); redactar el texto exacto para PI-4 (`engineering.md`), regla 2 del molde de `roadmap.md` y la definición del architect. Junto con L-030, L-031, D-029 (comprobar en la retrospectiva de VS-002) y las demás `→ VEGU` |
