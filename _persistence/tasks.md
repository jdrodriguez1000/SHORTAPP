# Tareas del proyecto
**Última actualización:** 2026-12-10
**Último ID usado:** T-013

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
| T-013 | VS-002: construir el lote 3 (P-3, pedir un código) | Alta | Backlog | — |
| T-004 | Propuesta para VEGU: walking skeleton mínima (D-022) | Media | Backlog | — |

## Detalle
| ID | Tarea | Prioridad | Estado | Depende de | Nota |
|---|---|---|---|---|---|
| T-013 | VS-002: construir el lote 3 (P-3, pedir un código) | Alta | Backlog | — | Lote 2 cerrado (`55a9cab`, CI 48556620372 en verde, tablas e índice único en la rama de Neon de la previsualización). Lote 3: (1) **tester trabajo A** en `../SHORTAPP-VS-002`: `web/tests/acceptance/integration/request-code.test.ts` contra `requestAccessCodeHandler` (plan §3 P-3 "Prueba que va primero", §5.1, §5.2, §5.4, §6.3; lecciones L-035, L-055, L-029); sin pantalla nueva, sin capturas. (2) Manager verifica sus 15 puntos (corre él las pruebas y lee cada rojo) y hace el commit en rojo `test(acceptance): VS-002 — ...`. (3) **coder** P-3 (mueve `jsonResponse`/`readJsonBody` a `src/server/http/json.ts`; `email.ts`, `access-code-email.ts`, `request-access-code-handler.ts`); E2E afectada: `shorten-form.spec.ts` (toca `create-link-handler.ts`). Cierre: autorrevisión, push, CI en verde. Estimación ~130 líneas. Nivel esperado: Alto |
| T-004 | Propuesta para VEGU: walking skeleton mínima (D-022) | Media | Backlog | — | VS-001 cerrada 2026-12-09: medir por lote instalación (1, 2, 4) frente a funcionalidad (3, 5–7) y días hasta producción (métricas en `clasificacion-9c.md`); redactar el texto exacto para PI-4 (`engineering.md`), regla 2 del molde de `roadmap.md` y la definición del architect. Junto con L-030, L-031, D-029 (comprobar en la retrospectiva de VS-002) y las demás `→ VEGU` |
