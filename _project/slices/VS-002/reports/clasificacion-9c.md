# Clasificación de hallazgos y métricas — VS-002

> Lo escribe el Manager. La tabla de la etapa 9c y la sección `## Métricas de la slice` se agregan al cerrar la slice; mientras tanto, aquí quedan las notas por lote que las métricas necesitan.

## Notas por lote (para las métricas)

### Lote 3 (P-3) — 2026-12-10
- **Commits:** `d749641` plan §5.4 · `41385e9` test(acceptance) rojo · `6343e53` test(P-3) · `681284e` feat(P-3) · `2c47a32` refactor(P-3) · `d4ea81a` test(acceptance) tiempo · `ed8fd70` reportes. CI 48571775156 en verde sobre `ed8fd70` (21 archivos, 416/416; E2E 105 en verde, 140 capturas saltadas).
- **Líneas:** estimación ~130 · reales 115 agregadas, 16 quitadas (`web/src` sin pruebas) · desvío −12 %.
- **Preguntas del tester (ficha de evaluación):** 3, las tres "Ahora" y aprobadas por el usuario: `AUTHORIZED_EMAIL` vacía o en blanco = falta (500); JSON que no es objeto = 400 `INVALID_EMAIL`; pedir con otro correo no anula el código pendiente del autorizado. Plan §5.4 actualizado (`d749641`).
- **Autorrevisión:** tester ronda 1: 2 ❌ propios (puntos 7 y 9), corregidos por él; ajuste: 0 ❌. Coder: 0 ❌. Manager, etapa 7a: 0 puntos sin confirmar (7 y 8 con corrida propia y función vacía temporal: 78 y luego 83 en rojo por la razón correcta); los puntos 9 y 15 del tester (37 + 8 daños) se tomaron de su reporte, sin repetirlos.
- **Fallo sin explicar (coder):** `Hook timed out in 60000ms` en el `beforeAll` de `request-code.test.ts`, que creaba 3 bases PGlite: 2 de 3 corridas de `npm test`. Es el **segundo** fallo del mismo tipo que DBG-001, así que el Manager propuso el debugger (obligatorio). **El usuario eligió no lanzarlo**. Motivo: la cuenta de tiempos de DBG-001 (18–25 s por base bajo carga) explica el corte y el arreglo es barato, solo pruebas; si volvía a fallar, se lanzaba el debugger sin discutirlo. Arreglo: una base por `beforeAll` (tester, `d4ea81a`; coder en su archivo, `2c47a32`). Comprobación del Manager: 3 de 3 corridas seguidas de `npm test` en verde (416/416, 113–119 s, 0 cortes). La causa queda como **muy probable**, no probada.
- **Debugger:** no usado (decisión del usuario, arriba).

### Lote 9 (P-9, P-10) — 2026-12-11
- **Commits:** `c7cfbee` test(acceptance) rojo · `1539651` test(P-9) · `e4629c4` feat(P-9) · `d6bece3` refactor(P-9) · `f2f94e4` reporte · `c897c2e` capturas (las corrió el Manager: la guarda del coder no admite `CI=true CAPTURES=1`) · `27dc9cf` designer C · `160b3f1` P-10 · `12de7b6` TC-076. CI 48827522242 en verde sobre `c897c2e` (600/600; E2E 210 en verde, 269 capturas saltadas).
- **Líneas:** estimación ~85 · reales 67 agregadas, 4 quitadas (`web/src` sin pruebas; `styles.css` sin cambios) · desvío −21 %.
- **P-10:** `JOURNEY-2` contra la previsualización (`27dc9cf`): rojo de control `RESEND_READ_API_KEY_MISSING` en "3. leer el código" y verde en 11,1 s (`evidence/lote-9/journey-2.md`). TC-076: 4 valores, 0 en archivos y en 220 commits (lo corrió el usuario). TC-095 nombres: 0.
- **Prueba a mano del usuario:** lote 8, 10 de 10 (`evidence/lote-8/dispositivo.md`); lote 9, celular 2a–2d y bloqueo 3a–3d bien; 3e (entra a los 15 min) pendiente al escribir esta nota.
- **Autorrevisión:** tester ronda 1: 1 ❌ (punto 13, complejidad 12), ronda 2: 0. Coder ronda 1: 1 ❌ (L-082, espacio perdido en `texts.ts`), ronda 2: 0. Designer C: 0 hallazgos. Manager, etapa 7a: 0 sin confirmar (27 integración y 7 E2E en rojo por la razón correcta, corrida propia).
- **Fallo sin explicar (coder):** `session-access.spec.ts` › "F-004 estado 7 — 400 INVALID_BODY con enter": `networkidle` superó 30 s al abrir `/login`, 1 de 3, sobre `c7cfbee`; pasó sola y en la CI. Primera vez con esta forma (no es `pg`); se vigila.

## Nivel de riesgo por entrega
| Entrega | Fecha | Diff | Nivel | Lo decide | Revisiones |
|---|---|---|---|---|---|
| Revisión inicial de cierre (ronda 1) | 2026-12-11 | `main...12de7b6` (436 archivos) | **Alto** (aprobado por el usuario) | migraciones y `src/db/schema.ts` (datos); `src/server/auth/**`, `proxy.ts` (acceso); `api/login/*`, `api/links`, `[shortCode]` (límite de confianza); `package.json` con `resend` y `.github/workflows` (dependencias y cadena) | breaker-user ∥ breaker-code → reviewer ∥ security; designer C ya hecho por lote |

## Etapa 9c — ronda 1 de cierre (2026-12-11)
Reportes: `reports/breaker-user.md` y `reports/breaker-code.md` (sección "VS-002 ronda 1"), sobre `12de7b6`, bases Neon `break-uso` y `break-codigo` (borradas). El Manager reprodujo los 7 casos de breaker-code contra `break-codigo` (7 en rojo, mismos números). Autorrevisión: breaker-user ronda 1 2 ❌ (repetición sin causa y C-013 en 2 capturas, corregidos), ronda 2 0; breaker-code ronda 1 2 ❌ (prosa sin correr y PGlite sin decir), ronda 2 0. Evidencia revisada por el Manager: 4 capturas y `resultados.txt` sin el correo real.

| Hallazgo | Impacto | Probabilidad | Costo | Urgencia | Decisión | Regla | Por qué | Capa que debió atraparlo |
|---|---|---|---|---|---|---|---|---|
| **A** — BRK-U-8 = BRK-C-1: una ráfaga de códigos se prueba entera; el bueno entra tras 19 equivocados | Alto | Baja | Medio | No | **Corregir ahora** (P-11) | 2 (C-011 vía A-008) | El bloqueo revisa antes y cuenta después, fuera de un candado | **planner**: R-9 dio por atómica la suma, sin ver que revisar y contar van separados |
| **B** — BRK-U-6 = BRK-C-2: N pedidos a la vez → N correos | Medio | Baja | Medio | No | **Corregir ahora** (P-11) | 2 (C-020) | El límite revisa, envía y después anota | **planner**: R-9 lo dejó como "casi inalcanzable con un solo dueño", pero la ruta no pide sesión |
| **C** — BRK-U-7 = BRK-C-3: pedidos a la vez dejan varios códigos que sirven | Medio | Baja | Medio (sale con A y B) | No | **Corregir ahora** (P-11) | 2 (C-016) | En READ COMMITTED la anulación no ve el código que otra transacción inserta | **planner**: P-2 dio por mitigado con una transacción, sin prueba contra PostgreSQL real |
| Enter antes de cargar el JavaScript (`/login?email=…`) | Medio | Baja | — | No | **Borde que espera → VS-003** (con BRK-U-4) | 5 | Misma familia que BRK-U-4 de VS-001 | designer (estado sin definir) |
| Dos cookies `shortapp_session` a la vez | — | — | — | — | **Descartar** | 1 | La app nunca crea dos; exige tener una sesión buena; no abre nada | — |
| Falla de la base entre enviar y anotar, o entre marcar y abrir sesión | Bajo | Baja | Medio | No | **Deuda DT-023** (disparador: si aparece un error general al pedir o al entrar) | 5 | Leído en el código, no provocado | — |
| "Atrás" después de entrar en la versión publicada | — | — | — | — | **Sospecha**: la comprueba el usuario en la previsualización | — | No se puede probar en desarrollo | — |

Decisión del usuario: "sí a todo" (2026-12-11). Plan: P-11 agregado (§3), R-9 y §5.8 actualizados.

## Métricas de la slice
| Rondas | Nivel por entrega | Breakers (corregidos · bordes · descartados) | Reviewer bloqueantes | Security Crítica/Alta | Designer bloqueantes | Mutación | Debugger |
|---|---|---|---|---|---|---|---|
| 1 (P-11) | Alto | 3 (A, B, C; 6 reportes duplicados entre los dos breakers) · 1 (Enter sin JavaScript → VS-003) · 1 (dos cookies) + 1 deuda (DT-023) | 0 (7 hallazgos → DT-026 a DT-032) | 0 (SEC-1 Baja, SEC-2 Media preexistente → DT-024, DT-025; SEC-3 limpieza) | 0 en todos los lotes | 86,67 % (286/330; 33 estáticos que Stryker no activa, 1 cubierto por el grupo `pg`, el resto equivalentes) | DBG-002 (probable, página de avance), DBG-003 (no reproducido, base `dev`) |

- **Duración:** primer commit de VS-002 2026-12-09 10:16 → fusión (PR #7, `21ccef5`) y etiqueta `v0.006.000` 2026-12-11. **Horas de trabajo** (`hours.py`): 15,1 h en 7 bloques (VS-001: 14,5 h en 5).
- **Tiempo de la suite E2E:** CI 48844093646, 210 pruebas en 2,3 min (VS-001: 89 en 42 s).
- **Líneas estimadas contra reales** (código de la app, sin pruebas, según el reporte del coder de cada lote):

| Lote | Estimación | Reales | Desvío |
|---|---|---|---|
| 1 (P-1) | ~120 | 121 | +1 % |
| 2 (P-2) | ~100 | 93 | −7 % |
| 3 (P-3) | ~130 | 115 | −12 % |
| 4 (P-4) | ~165 | 166 | +1 % |
| 5 (P-5) | ~95 | 105 | +11 % |
| 6 (P-6) | ~140 | 100 | −29 % |
| 7 (P-7) | ~145 | 112 | −23 % |
| 8 (P-8) | ~150 | 193 | +29 % |
| 9 (P-9) | ~85 | 68 | −20 % |
| Ronda 1 (P-11) | ~40 | 57 (neto +26) | +43 % |

- **Autorrevisión (❌ de la ronda 1):** tester por lote 1–2 ❌ (puntos 7, 9, 13, 14 los más frecuentes), coder 0–1 ❌ por lote (L-082 dos veces), designer C 0, breaker-user 2, breaker-code 2, reviewer 2, security 2. Manager en 7a: 0 puntos sin confirmar en los lotes 3 a 9 y en la ronda 1 (corridas propias del rojo).

## Retrospectiva de agentes
1. **¿Qué se escapó y quién debió atraparlo?**
   - Peticiones a la vez (A, B, C) · breakers (9b) · **planner** · R-9 y la "condición defensiva" de P-2 y P-5 dieron por mitigado ("transacción", "suma atómica", "casi inalcanzable con un solo dueño") sin prueba contra PostgreSQL real y sin ver que la ruta no pide sesión.
   - Capturas pedidas al coder con `CI=true CAPTURES=1` (fuera de su guarda) · lote 9 · **Manager** (paquete) · la regla "cada comando del paquete está en su guarda" (playbook §4) no se cumplió.
   - Commit de fusión sin el mensaje completo · cierre · **Manager** · `gh pr merge` sin `--body-file`.
2. **¿Qué punto no sirvió?** Sin historia suficiente (segunda slice con autorrevisión).
3. **¿El cambio anterior funcionó?** D-029 (retrospectiva de VS-001): el architect pidió formas equivalentes (salieron en F-003 CA-21 y en los bordes), el designer el estado "texto largo sin espacios" (estado 5 de F-004 a 320 px, sin desborde) y el planner el tipo de contenido y los encabezados por ruta (§5.4; TC-075 y TC-100). Ninguno de esos errores volvió: **funcionaron**, y van a VEGU con esta evidencia (T-004).

**Cambios propuestos a las definiciones** (cada uno con ficha, para T-018; riesgo Alto, cadena de entrega):
- **planner**, ampliar el punto de riesgos: toda regla de "como máximo N" o "uno a la vez" sobre datos compartidos (límites, bloqueos, únicos) lleva una prueba de concurrencia contra PostgreSQL real (grupo `pg`); "casi inalcanzable" no vale si la ruta es pública.
- **Manager (playbook §4)**: los comandos con variables delante (`CI=true …`) no caben en la guarda del coder: las capturas las corre el Manager. Y en §8, `gh pr merge … --body-file <archivo>`.
