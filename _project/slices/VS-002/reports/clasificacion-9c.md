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
