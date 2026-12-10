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
| T-014 | VS-002: preparar y construir el lote 4 (P-4, el código llega al Gmail) | Alta | Backlog | — |
| T-004 | Propuesta para VEGU: walking skeleton mínima (D-022) | Media | Backlog | — |

## Detalle
| ID | Tarea | Prioridad | Estado | Depende de | Nota |
|---|---|---|---|---|---|
| T-014 | VS-002: preparar y construir el lote 4 (P-4, el código llega al Gmail) | Alta | Backlog | — | Lote 3 cerrado (`ed8fd70`, CI 48571775156 en verde; notas en `reports/clasificacion-9c.md`). Lote 4: (1) **preparación** (plan §2.4 y §2.5): usuario crea la cuenta de Resend y su clave "Sending access", genera 3 `AUTH_HASH_SECRET` y guarda en Vercel Preview `AUTHORIZED_EMAIL`, `RESEND_API_KEY` y su secreto; Manager: H-1 (§9, R-3), `resend` (D-035: 6.43.1; antes `npm view resend version`) con `npm audit` antes y después, variables de prueba en `ci.yml` (§2.3), `playwright.config.ts` (§5.8), `web/.env.local` sin mostrar valores. (2) **tester trabajo A**: `web/tests/acceptance/e2e/request-code.spec.ts` (plan §3 P-4), reemplazar las 6 pruebas de "Enviar no hace nada" de `login.spec.ts`, capturas de los estados que toca; cada base PGlite en su propio `beforeAll` (D-037). (3) Manager verifica 15 puntos y hace el commit en rojo. (4) **coder** P-4 (E2E afectadas: `login.spec.ts`, `shorten-form.spec.ts`). (5) Cierre: autorrevisión, push, CI, correo recibido en el Gmail desde la previsualización (`evidence/lote-4/dispositivo.md`), designer C. Estimación ~165 líneas (si pasa de 200, el coder avisa). Nivel esperado: Alto |
| T-004 | Propuesta para VEGU: walking skeleton mínima (D-022) | Media | Backlog | — | VS-001 cerrada 2026-12-09: medir por lote instalación (1, 2, 4) frente a funcionalidad (3, 5–7) y días hasta producción (métricas en `clasificacion-9c.md`); redactar el texto exacto para PI-4 (`engineering.md`), regla 2 del molde de `roadmap.md` y la definición del architect. Junto con L-030, L-031, D-029 (comprobar en la retrospectiva de VS-002) y las demás `→ VEGU` |
