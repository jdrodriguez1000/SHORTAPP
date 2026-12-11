# Tareas del proyecto
**Última actualización:** 2026-12-11
**Último ID usado:** T-020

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
| T-018 | Lote de mantenimiento MANT tras VS-002 (antes de VS-003) | Alta | In Progress | — |
| T-019 | VS-003 "Ver mis enlaces": definición, diseño y plan | Alta | Backlog | T-018 |
| T-004 | Propuesta para VEGU: walking skeleton mínima (D-022) | Media | Backlog | — |
| T-020 | DBG-004: corte intermitente de la suite unitaria en el portátil | Media | Backlog | — |

## Detalle
| ID | Tarea | Prioridad | Estado | Depende de | Nota |
|---|---|---|---|---|---|
| T-018 | Lote de mantenimiento MANT tras VS-002 (antes de VS-003) | Alta | In Progress | — | Alcance y nivel en D-052; rama `chore/T-018-mantenimiento` en `../SHORTAPP-T-018`; criterios y evidencia en `_project/mant/T-018/`. **Lote 1 hecho** (grupos 1 y 3 + D-037 en archivos de VS-001; CI 48894932355 en verde). **Falta:** lote 2 (guardas: DT-025, DT-008, DT-007, DT-024, casos en `guards.test.mjs` primero), security ∥ reviewer, PR con `--body-file`, aceptación del usuario. Al fusionar: L-093, L-096, L-098 y L-094 pasan a `Promovida`; DT-007/008/024/025 a `Atendida` (en `main`) |
| T-019 | VS-003 "Ver mis enlaces": definición, diseño y plan | Alta | Backlog | T-018 | Arrancar con el architect (fila de `roadmap.md`). Llevar: cerrar sesión y "Ya tengo un código" (DT-017), BRK-U-3/4/5 y Enter sin JavaScript en `/login` (`VS-002.md` §7), la sesión que vence mientras se acorta y abrir `/login` con sesión vigente |
| T-020 | DBG-004: corte intermitente de la suite unitaria en el portátil | Media | Backlog | — | Propuesto, sin lanzar (requiere aprobación del usuario y tope de 45 min). Pregunta: ¿por qué `npm test` corta 15 de 33 archivos a la vez ("Hook timed out in 60000ms") de forma intermitente en el portátil, en `main` y en la rama, si la CI pasa? Datos en `_project/mant/T-018/evidencia.md` (rama de T-018): `main` 0 de 3, rama con D-037 2 de 3. Relacionado: DBG-001, D-036, D-037, D-053 |
| T-004 | Propuesta para VEGU: walking skeleton mínima (D-022) | Media | Backlog | — | VS-001 cerrada 2026-12-09: medir por lote instalación (1, 2, 4) frente a funcionalidad (3, 5–7) y días hasta producción (métricas en `clasificacion-9c.md`); redactar el texto exacto para PI-4 (`engineering.md`), regla 2 del molde de `roadmap.md` y la definición del architect. Junto con L-030, L-031, D-029 (comprobada en la retrospectiva de VS-002: funcionó) y las demás `→ VEGU`. Relacionado (2026-12-10): los pilotos de velocidad vuelven a VEGU por `_project/para-vegu.md` (D-042) |
