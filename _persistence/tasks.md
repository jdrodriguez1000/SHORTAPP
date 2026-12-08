# Tareas del proyecto
**Última actualización:** 2026-12-08
**Último ID usado:** T-006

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
| T-006 | Cambiar la clave temporal del panel (`ADMIN_KEY`) | Alta | Backlog | — |
| T-004 | Propuesta para VEGU: walking skeleton mínima (D-022) | Media | Backlog | T-002 |
| T-005 | VS-002: revisar la copia de datos de producción en las previsualizaciones | Baja | Backlog | T-002 |

## Detalle
| ID | Tarea | Prioridad | Estado | Depende de | Nota |
|---|---|---|---|---|---|
| T-002 | VS-001 — Acortar y abrir un enlace (walking skeleton) | Alta | In Progress | — | Plan aprobado 2026-12-06 (`_project/slices/VS-001/plan.md`, 8 lotes; stack D-008 a D-016). Preparación §2.5 terminada 2026-12-07 (rama `feature/VS-001-acortar-y-abrir` en `../SHORTAPP-VS-001`, subida). Lotes 1 (P-1, P-2), 2 (P-3), 3 (P-4) y 4 (P-5) cerrados 2026-12-07: CI en verde; base Neon conectada por la integración de Vercel (D-020). Lotes 5 (P-6, 211 líneas) y 6 (P-7, +255 netas) cerrados 2026-12-08, ambos aceptados sobre el límite por el usuario: CI en verde (`501e0fb`), revisión visual sin hallazgos, 5 pruebas del usuario en el portátil ok. Lote 7 (P-8, P-9, +100 líneas) cerrado 2026-12-08: CI en verde (`9a5f944`), revisión visual sin hallazgos, 4 pruebas del usuario ok. Lote 8 (P-10): tester A terminado 2026-12-08 (`STATUS: DONE`, JOURNEY-1 verde en local, sin commit en la carpeta de la slice); falta la verificación 7a del Manager, las corridas publicadas y la lista del celular. Después, revisión de cierre. Panel con usuario y clave temporales (D-003, D-005) |
| T-006 | Cambiar la clave temporal del panel (`ADMIN_KEY`) | Alta | Backlog | — | Pedido del usuario 2026-12-08: **primera tarea de la próxima sesión**. El usuario y la clave de `web/.env.local` salieron una vez en base64 en la terminal del tester del lote 8 (L-042). El usuario pone la clave nueva en Vercel (Production y Preview) y en `web/.env.local` de la carpeta de la slice (y de la principal si existe), sin mostrarla; redesplegar la previsualización y confirmar 401 con la vieja y 200 con la nueva antes de las corridas publicadas del lote 8 |
| T-004 | Propuesta para VEGU: walking skeleton mínima (D-022) | Media | Backlog | T-002 | Al cerrar VS-001: medir por lote instalación (1, 2, 4) frente a funcionalidad (3, 5–7) y días hasta producción; redactar el texto exacto para PI-4 (`engineering.md`), regla 2 del molde de `roadmap.md` y la definición del architect. Junto con L-030, L-031 y las demás `→ VEGU` |
| T-005 | VS-002: revisar la copia de datos de producción en las previsualizaciones | Baja | Backlog | T-002 | Cada rama `preview/<rama>` de Neon nace como copia de `main` (D-020): con enlaces reales, las previsualizaciones (sin protección de Vercel, D-013) tendrán una copia. Decidir al definir VS-002, cuando cambia el acceso |
