# Tareas del proyecto
**Última actualización:** 2026-12-09
**Último ID usado:** T-007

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
| T-004 | Propuesta para VEGU: walking skeleton mínima (D-022) | Media | Backlog | T-002 |
| T-007 | Debugger: tiempos agotados de PGlite en `npm test` local (D-027) | Media | Backlog | T-002 |
| T-005 | VS-002: revisar la copia de datos de producción en las previsualizaciones | Baja | Backlog | T-002 |

## Detalle
| ID | Tarea | Prioridad | Estado | Depende de | Nota |
|---|---|---|---|---|---|
| T-002 | VS-001 — Acortar y abrir un enlace (walking skeleton) | Alta | In Progress | — | Plan aprobado 2026-12-06 (`_project/slices/VS-001/plan.md`, 8 lotes; stack D-008 a D-016). Preparación §2.5 terminada 2026-12-07 (rama `feature/VS-001-acortar-y-abrir` en `../SHORTAPP-VS-001`, subida). Lotes 1 (P-1, P-2), 2 (P-3), 3 (P-4) y 4 (P-5) cerrados 2026-12-07: CI en verde; base Neon conectada por la integración de Vercel (D-020). Lotes 5 (P-6, 211 líneas) y 6 (P-7, +255 netas) cerrados 2026-12-08, ambos aceptados sobre el límite por el usuario: CI en verde (`501e0fb`), revisión visual sin hallazgos, 5 pruebas del usuario en el portátil ok. Lote 7 (P-8, P-9, +100 líneas) cerrado 2026-12-08: CI en verde (`9a5f944`), revisión visual sin hallazgos, 4 pruebas del usuario ok. Lote 8 (P-10) cerrado 2026-12-08: 7a verificada, CI verde (`a01b87f`, 231 + 79 E2E), control 401 y E2E 79/132 contra la previsualización, TC-039 0 resultados, celular 15/15 (confirmación global del usuario). Revisión de cierre (nivel Alto) ronda 1: guardas y herramientas listas (`4e6ca12`, D-023, D-024); breakers con 9 hallazgos reproducidos; 9c aprobada (D-025): corregir BRK-C-2, BRK-U-2, BRK-U-1; bordes a VS-003/VS-005; DT-005. Ronda 1 hecha 2026-12-09 (R1-1 a R1-3, CI verde `2a8894d`); reviewer ∥ security ronda 1: 3 bloqueantes y SEC-1 → ronda 2 (D-026) hecha (R2-1 a R2-4, CI verde `61d9f74`, 271 + 89 E2E); reviewer ∥ security ronda 2: 0 bloqueantes, 0 Crítica/Alta; REV-11 y REV-12 esperan decisión del usuario (bordes a VS-005 recomendado, o ronda 3). Sigue: esa decisión → verificación del Manager §7 → aceptación en la previsualización → PR → producción → cierre de la slice. Panel con usuario y clave temporales (D-003, D-005) |
| T-004 | Propuesta para VEGU: walking skeleton mínima (D-022) | Media | Backlog | T-002 | Al cerrar VS-001: medir por lote instalación (1, 2, 4) frente a funcionalidad (3, 5–7) y días hasta producción; redactar el texto exacto para PI-4 (`engineering.md`), regla 2 del molde de `roadmap.md` y la definición del architect. Junto con L-030, L-031 y las demás `→ VEGU` |
| T-007 | Debugger: tiempos agotados de PGlite en `npm test` local (D-027) | Media | Backlog | T-002 | `npm test` en el portátil agota tiempos al crear PGlite (coder 2/6 en lote 7 y 3/3 en ronda 1; Manager 1/1, 13 de 248; reviewer 20 de 248 con `--maxWorkers=2` en paralelo con el security); CI siempre verde. Pregunta: por qué y qué cambio mínimo lo hace confiable; pista DT-012 (base nueva por prueba). Tiempo máximo 45 min. Lanzar al cerrar VS-001 |
| T-005 | VS-002: revisar la copia de datos de producción en las previsualizaciones | Baja | Backlog | T-002 | Cada rama `preview/<rama>` de Neon nace como copia de `main` (D-020): con enlaces reales, las previsualizaciones (sin protección de Vercel, D-013) tendrán una copia. Decidir al definir VS-002, cuando cambia el acceso |
