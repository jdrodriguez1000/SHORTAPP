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
