# Tareas del proyecto
**Última actualización:** 2026-12-14
**Último ID usado:** T-024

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
| T-022 | VS-003 "Ver mis enlaces": construcción (6 lotes), revisión y producción | Alta | In Progress | — |
| T-023 | Mantenimiento entre VS-003 y VS-004: entrada y formulario | Media | Backlog | T-022 |
| T-024 | Mantenimiento del proceso: espera de reportes, lista del architect y guardas | Media | Backlog | T-022 |
| T-004 | Propuesta para VEGU: walking skeleton mínima (D-022) | Media | Backlog | — |
| T-020 | DBG-004: corte intermitente de la suite unitaria en el portátil | Media | Backlog | — |

## Detalle
| ID | Tarea | Prioridad | Estado | Depende de | Nota |
|---|---|---|---|---|---|
| T-022 | VS-003 "Ver mis enlaces": construcción (6 lotes), revisión y producción | Alta | In Progress | — | Lotes 1 y 2 terminados (CI verde en `b5e494d`); H-1 pasó (D-061). Sigue el lote 3 (P-4, P-5) en `../SHORTAPP-VS-003`. Lote 6: recorrido a mano con la dirección corta de producción a 1024, 640 y 320 px (P-2 del designer). No correr a la vez las E2E y `npm run test:pg` |
| T-023 | Mantenimiento entre VS-003 y VS-004: entrada y formulario | Media | Backlog | T-022 | Unos 8 pasos (`VS-003.md` §7.1): DT-017, BRK-U-3, BRK-U-4 y su familia, sesión que vence al acortar (Q-11), `/login` con sesión (Q-12), pegar el correo completo (Q-13), copiar falla sin aviso, doble confirmación (QD-4) y DT-022. Q-11 a Q-13 traen recomendación en `reports/architect.md`, sin aprobar |
| T-024 | Mantenimiento del proceso: espera de reportes, lista del architect y guardas | Media | Backlog | T-022 | L-113 al playbook §3 y L-114 a la lista del architect (fichas del 2026-12-14: esperar, regla 5), DT-038 y DT-039. Además (2026-12-14): L-120 al playbook §8 y al molde del plan (el usuario copia `.env.local`), L-122 a la lista del coder (bases de prueba por hook) y la propuesta del tester de una carpeta fija e ignorada para sus temporales (con ficha). Riesgo Alto (cadena de entrega). Puede ir junto con T-023 |
| T-020 | DBG-004: corte intermitente de la suite unitaria en el portátil | Media | Backlog | — | Propuesto, sin lanzar (requiere aprobación del usuario y tope de 45 min). Pregunta: ¿por qué `npm test` corta 15 de 33 archivos a la vez ("Hook timed out in 60000ms") de forma intermitente en el portátil, en `main` y en la rama, si la CI pasa? Datos en `_project/mant/T-018/evidencia.md` (rama de T-018): `main` 0 de 3, rama con D-037 2 de 3. Relacionado: DBG-001, D-036, D-037, D-053. 2.ª aparición el 2026-12-14 (VS-003 lote 2: 6 de 39 archivos en la 1.ª corrida, verde en la 2.ª) |
| T-004 | Propuesta para VEGU: walking skeleton mínima (D-022) | Media | Backlog | — | VS-001 cerrada 2026-12-09: medir por lote instalación (1, 2, 4) frente a funcionalidad (3, 5–7) y días hasta producción (métricas en `clasificacion-9c.md`); redactar el texto exacto para PI-4 (`engineering.md`), regla 2 del molde de `roadmap.md` y la definición del architect. Junto con L-030, L-031, D-029 (comprobada en la retrospectiva de VS-002: funcionó) y las demás `→ VEGU`. Relacionado (2026-12-10): los pilotos de velocidad vuelven a VEGU por `_project/para-vegu.md` (D-042). Ese documento quedó al día el 2026-12-14, con los pasos para llevarlo |
