# Tareas del proyecto
**Última actualización:** 2026-12-10
**Último ID usado:** T-014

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
| T-014 | VS-002: construir el lote 4 (P-4, el código llega al Gmail) | Alta | Backlog | — |
| T-004 | Propuesta para VEGU: walking skeleton mínima (D-022) | Media | Backlog | — |

## Detalle
| ID | Tarea | Prioridad | Estado | Depende de | Nota |
|---|---|---|---|---|---|
| T-014 | VS-002: construir el lote 4 (P-4, el código llega al Gmail) | Alta | Backlog | — | **Preparación hecha (2026-12-10):** `resend` 6.43.1 + variables de prueba en `ci.yml` + `playwright.config.ts` §5.8 (`034e7ca`, CI 48580490956 en verde); Vercel Preview con `AUTHORIZED_EMAIL`, `RESEND_API_KEY` y `AUTH_HASH_SECRET`; `web/.env.local` de la slice con las 3 (confirmado por el usuario y por H-1); H-1 (a) hecha (`d47a2f5`, `evidence/lote-4/h1.md`); H-1 (b) → antes del lote 9 (D-039). Falta: (1) **tester trabajo A** en `../SHORTAPP-VS-002`: `web/tests/acceptance/e2e/request-code.spec.ts` (plan §3 P-4, §5.7, §5.8, §5.9, §5.10, §6.1), reemplazar las 6 pruebas de "Enviar no hace nada" de `login.spec.ts`, archivo de capturas de los estados que toca (F-003 estados 2, 3, 4, 8, 12 y 9 en parte); vaciar `access_codes` y `sessions` antes de cada prueba (§5.8). (2) Manager verifica 15 puntos y hace el commit en rojo. (3) **coder** P-4 (E2E afectadas: `login.spec.ts`, `shorten-form.spec.ts`; capturas). (4) Cierre: autorrevisión, push, CI, TC-076 (búsqueda de valores §7.2), el usuario pide un código desde la previsualización y lo recibe (`evidence/lote-4/dispositivo.md`), revisar en Resend que salió 1 solo correo, designer C. Estimación ~165 líneas (si pasa de 200, el coder avisa). Nivel esperado: Alto |
| T-004 | Propuesta para VEGU: walking skeleton mínima (D-022) | Media | Backlog | — | VS-001 cerrada 2026-12-09: medir por lote instalación (1, 2, 4) frente a funcionalidad (3, 5–7) y días hasta producción (métricas en `clasificacion-9c.md`); redactar el texto exacto para PI-4 (`engineering.md`), regla 2 del molde de `roadmap.md` y la definición del architect. Junto con L-030, L-031, D-029 (comprobar en la retrospectiva de VS-002) y las demás `→ VEGU` |
