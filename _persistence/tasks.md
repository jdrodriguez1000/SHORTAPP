# Tareas del proyecto
**Última actualización:** 2026-12-10
**Último ID usado:** T-011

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
| T-011 | VS-002: preparar la rama y construir el lote 1 (P-1) | Alta | Backlog | — |
| T-004 | Propuesta para VEGU: walking skeleton mínima (D-022) | Media | Backlog | — |

## Detalle
| ID | Tarea | Prioridad | Estado | Depende de | Nota |
|---|---|---|---|---|---|
| T-011 | VS-002: preparar la rama y construir el lote 1 (P-1) | Alta | Backlog | — | Plan aprobado (D-035). Orden: (1) `git worktree add ../SHORTAPP-VS-002 -b feature/VS-002-entrar-con-codigo main`, `npm ci` en `web/` y copiar `web/.env.local` sin mostrarlo; confirmar repo público y minutos de Actions (plan §2.4); (2) commit aparte de DT-009 (`complexity: ["error", 10]` en `eslint.config.mjs`, lint en verde); (3) tester A del lote 1 (LOGIN-1, capturas del estado 1, DT-013 en `capture-support.ts`) → commit en rojo; (4) coder P-1; (5) cierre del lote: `git rm web/README.md` (DT-013) y push. Antes del lote 4: cuenta de Resend del usuario, H-1 e instalar `resend` 6.43.1 con auditoría |
| T-004 | Propuesta para VEGU: walking skeleton mínima (D-022) | Media | Backlog | — | VS-001 cerrada 2026-12-09: medir por lote instalación (1, 2, 4) frente a funcionalidad (3, 5–7) y días hasta producción (métricas en `clasificacion-9c.md`); redactar el texto exacto para PI-4 (`engineering.md`), regla 2 del molde de `roadmap.md` y la definición del architect. Junto con L-030, L-031, D-029 (comprobar en la retrospectiva de VS-002) y las demás `→ VEGU` |
