# Tareas del proyecto
**Última actualización:** 2026-12-11
**Último ID usado:** T-018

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
| T-017 | VS-002: prueba del lote 8 en la previsualización, lote 9 (P-9 bloqueo, P-10 recorrido publicado) y revisión de cierre de la slice | Alta | Backlog | — |
| T-004 | Propuesta para VEGU: walking skeleton mínima (D-022) | Media | Backlog | — |
| T-018 | Lote de mantenimiento MANT tras VS-002 (antes de VS-003) | Media | Backlog | T-017 |

## Detalle
| ID | Tarea | Prioridad | Estado | Depende de | Nota |
|---|---|---|---|---|---|
| T-017 | VS-002: prueba del lote 8 en la previsualización, lote 9 (P-9 bloqueo, P-10 recorrido publicado) y revisión de cierre de la slice | Alta | Backlog | — | Lotes 6, 7 y 8 cerrados el 2026-12-11 (rama en `25aaae5`; CI 48797554275 de `35b3d4d` en verde: 567 unitarias, 203 E2E). (1) El usuario prueba en la previsualización: `/admin` lleva a "Entrar al panel", pide el código, entra con el código del Gmail, acorta, y el enlace abre en incógnito. (2) Lote 9: tester A (`# Lote 9`, plan §3 P-9 y P-10; copiar L-074, L-075, L-080, L-081, L-083, L-086, L-090, L-037) → coder (`# Lote 9 — VS-002`, L-082, L-088) → CI → capturas (estado 6 de F-004) → designer C; P-10 lo corre el Manager con `RESEND_READ_API_KEY` (la crea el usuario antes) y su rojo de control. Nivel esperado: Alto (tabla nueva). (3) Revisión de cierre según el nivel real (`risk-levels.md`). Antes de fusionar: `AUTHORIZED_EMAIL`, `RESEND_API_KEY` y otro `AUTH_HASH_SECRET` en Vercel Production; quitar `ADMIN_USER`/`ADMIN_KEY` de Vercel Preview y de `web/.env.local` (TC-095) |
| T-004 | Propuesta para VEGU: walking skeleton mínima (D-022) | Media | Backlog | — | VS-001 cerrada 2026-12-09: medir por lote instalación (1, 2, 4) frente a funcionalidad (3, 5–7) y días hasta producción (métricas en `clasificacion-9c.md`); redactar el texto exacto para PI-4 (`engineering.md`), regla 2 del molde de `roadmap.md` y la definición del architect. Junto con L-030, L-031, D-029 (comprobar en la retrospectiva de VS-002) y las demás `→ VEGU`. Relacionado (2026-12-10): los pilotos de velocidad vuelven a VEGU por `_project/para-vegu.md` (D-042) |
| T-018 | Lote de mantenimiento MANT tras VS-002 (antes de VS-003) | Media | Backlog | T-017 | Infraestructura en espera por PV-P6, cada punto con ficha `change-triage` y aprobación (riesgo Alto): PV-BIT (bitácora del agente + hook tras la auto-compactación, `_project/para-vegu.md`); `playwright-report/**` en lo que ignora ESLint (L-076, L-088: 2 veces); DT-007, DT-008 y DT-019 (guardas y acciones por SHA); desactivar animaciones en las capturas (PV-CAP: la rueda cambia el hash, 3 de 3 lotes); la espera de reportes busca marcadores `__X__` (L-089) |
