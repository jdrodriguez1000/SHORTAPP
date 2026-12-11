# Tareas del proyecto
**Última actualización:** 2026-12-11
**Último ID usado:** T-019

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
| T-018 | Lote de mantenimiento MANT tras VS-002 (antes de VS-003) | Alta | Backlog | — |
| T-019 | VS-003 "Ver mis enlaces": definición, diseño y plan | Alta | Backlog | T-018 |
| T-004 | Propuesta para VEGU: walking skeleton mínima (D-022) | Media | Backlog | — |

## Detalle
| ID | Tarea | Prioridad | Estado | Depende de | Nota |
|---|---|---|---|---|---|
| T-018 | Lote de mantenimiento MANT tras VS-002 (antes de VS-003) | Alta | Backlog | — | Infraestructura en espera por PV-P6, cada punto con ficha `change-triage` y aprobación (riesgo Alto): PV-BIT (bitácora del agente + hook tras la auto-compactación, `_project/para-vegu.md`); `playwright-report/**` en lo que ignora ESLint (L-076, L-088); DT-007, DT-008, DT-019, DT-024 y DT-025 (guardas, `.env.local` en las pruebas, `gitleaks -v`); desactivar animaciones en las capturas (PV-CAP); la espera de reportes busca marcadores `__X__` (L-089); retrospectiva de VS-002 (`VS-002/reports/clasificacion-9c.md`): planner con pruebas de concurrencia (L-091), playbook §4 capturas del Manager (L-093) y §8 `--body-file` (L-098) y script de variables de breakers (L-096); regla de lint contra uniones sin espacio (L-094, 2 veces) |
| T-019 | VS-003 "Ver mis enlaces": definición, diseño y plan | Alta | Backlog | T-018 | Arrancar con el architect (fila de `roadmap.md`). Llevar: cerrar sesión y "Ya tengo un código" (DT-017), BRK-U-3/4/5 y Enter sin JavaScript en `/login` (`VS-002.md` §7), la sesión que vence mientras se acorta y abrir `/login` con sesión vigente |
| T-004 | Propuesta para VEGU: walking skeleton mínima (D-022) | Media | Backlog | — | VS-001 cerrada 2026-12-09: medir por lote instalación (1, 2, 4) frente a funcionalidad (3, 5–7) y días hasta producción (métricas en `clasificacion-9c.md`); redactar el texto exacto para PI-4 (`engineering.md`), regla 2 del molde de `roadmap.md` y la definición del architect. Junto con L-030, L-031, D-029 (comprobada en la retrospectiva de VS-002: funcionó) y las demás `→ VEGU`. Relacionado (2026-12-10): los pilotos de velocidad vuelven a VEGU por `_project/para-vegu.md` (D-042) |
