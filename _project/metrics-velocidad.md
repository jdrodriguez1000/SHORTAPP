# Métricas de velocidad — pilotos PV (D-042)

> **Para qué:** comparar cada piloto de velocidad (`PV-XX`) con la medida de partida. La meta es más lotes en verde por día con los defectos iguales o menores; si los defectos suben, el piloto se revierte.
> **Reglas:** la medida de partida (§1) no se edita. Cada lote o slice nueva agrega una fila en §2. Fechas absolutas. Cómo se mide cada cifra está en §3.

## 1. Medida de partida (tomada el 2026-12-10, antes de los pilotos)

| Métrica | VS-001 | VS-002 (lotes 1–4) | Fuente |
|---|---|---|---|
| Lotes en verde por día | ~4 (lotes 1–4 el 2026-12-07; 5–8 el 2026-12-08), contando solo días de construcción | 4 (lotes 1–4 el 2026-12-10) | Commits "Cierre de sesión … lote N cerrado/terminado" |
| Días por slice | 4 (definición el 2026-12-06 → fusión el 2026-12-09, PR #1) | En curso (definida el 2026-12-09) | `git log` |
| Cierres de sesión completos por día | 2026-12-06: 2 · 12-07: 7 · 12-08: 7 · 12-09: 4 · 12-10: 7 | — | `git log --all`, "Cierre de sesión" |
| Commits por tipo, 2026-12-04 a 2026-12-10 (`main` + rama de VS-002) | `feat` 21 + `test` 27 = **48** frente a `docs` 65 + cierres 28 = **93** (también: `chore` 14, `Merge` 5, `refactor` 2, `ci` 2, `fix` 1) | | `git log main origin/feature/VS-002-entrar-con-codigo --since=2026-12-04` |
| Capturas tomadas por lote | lote 1: 4 · lote 2: 16 · lote 3: 8 · lote 6: 80 · lote 7: 104 | lote 1: 8 · lote 4: 41 | `evidence/capturas/lote-N/` |
| Capturas que recibió el designer por lote | No se registró | No se registró | — |
| Defectos que llegaron a la aceptación del usuario | 0 registrados (aceptación del commit `0d0d83d`) | — | `VS-001.md` |
| Defectos en producción | 0 registrados | — | `_persistence/` |

**Límites de la medida:** los defectos en la aceptación y en producción no se contaban de forma explícita; desde ahora se cuentan como: hallazgo del usuario en la previsualización o en la aceptación que obliga a cambiar código + fallo visto en producción. "Lotes por día" de VS-001 ignora los días de definición, diseño, plan y revisión de cierre; "días por slice" sí los cuenta.

## 2. Mediciones con pilotos

| Fecha | Slice · lote | Pilotos activos | Lotes en verde ese día | Cierres completos / checkpoints | Capturas al designer (recibidas / omitidas por hash) | Defectos en aceptación o producción | Nota |
|---|---|---|---|---|---|---|---|
| 2026-12-10 | VS-002 · lote 5 (P-5) | PV-P7, PV-P2, PV-P6, PV-CAP | 1 (tester A 16:08 → designer C 17:22, ~1 h 15 min; CI 48660097433 de `9fa72c9`) | 0 / 1 | 30 / 35 (24 nuevas + 6 del estado 2 con otro cuadro de la animación) | 0 (prueba en la previsualización 3 de 3 ok) | 0 bloqueantes; 105 líneas contra ~95; el usuario no revisó pasos intermedios (por hitos) |
| 2026-12-11 | VS-002 · lote 6 (P-6) | PV-P7, PV-P2, PV-P6, PV-CAP | 1 (commit en rojo 06:44 → designer C 07:07; el tester arrancó antes, hora sin registrar; CI 48778301245 de `ff017fb`) | 0 / 1 | 39 / 50 (32 nuevas + 7 del estado 2 con otro cuadro de la animación) | Pendiente (prueba en la previsualización) | 0 bloqueantes; 100 líneas contra ~140; 1 fallo sin explicar del coder (1 de 4, primera petición real con servidor recién arrancado), no se repitió en la CI; un aviso de memoria baja detuvo una espera |
| 2026-12-11 | VS-002 · lote 7 (P-7) | PV-P7, PV-P2, PV-P6, PV-CAP | 1 (tester A lanzado ~07:10 → CI en verde ~12:41 UTC = 07:41; CI 48784313970 de `ff1dec9`) | 0 / 1 | — (sin pantalla) | Pendiente | 0 bloqueantes; 112 líneas contra ~145; 2 archivos fuera del mapa (solo `export`); el tester vio 2 de 44 cortes de 30 s → DBG-003 aprobado por el usuario |
| 2026-12-11 | VS-002 · lote 8 (P-8) | PV-P7, PV-P2, PV-P6, PV-CAP | 1 (tester A en paralelo con DBG-003 → designer C ~11:50 locales; CI 48797554275 de `35b3d4d`) | 1 cierre completo al final del día (3 lotes en el día: 6, 7 y 8) | 96 / el resto por hash (48 nuevas, 7 del estado 2 por la rueda, 41 del panel de VS-001 por la cookie y DT-004) | Pendiente (prueba en la previsualización) | 0 bloqueantes; 193 líneas contra ~150; 3 decisiones con ficha antes del coder (D-048); 2 cortes de red reales con la base `dev`, ahora visibles en 10 s (DBG-003) |
| 2026-12-11 | VS-002 · lote 9 (P-9, P-10) | PV-P7, PV-P2, PV-P6, PV-CAP | 1 (tester A ~11:00 → JOURNEY-2 en verde 11:47 locales; CI 48827522242 de `c897c2e`) | 0 / 1 | 8 / 0 (todas nuevas: estado 6) | 0 (lote 8: 10 de 10; lote 9: celular y bloqueo 3a–3d ok, 3e pendiente) | 0 bloqueantes; 67 líneas contra ~85; las capturas las corrió el Manager (guarda del coder); 1 corte de `networkidle` 1 de 3 sin explicar |
| 2026-12-11 | VS-002 · cierre de la slice (revisión Alto, ronda 1, aceptación, producción `v0.006.000`) | PV-P7, PV-P2, PV-P6, PV-CAP | 4 en el día (lotes 6–9) + revisión de cierre, aceptación y producción | 2 / 3 (el día) | — | 0 (aceptación sobre `d1e19b6`; producción sin fallos) | Slice: 3 días, 15,1 h, 9 lotes (VS-001: 4 días, 14,5 h, 8 lotes). Commits `feat` + `test`: 25 de 73 (34 %) antes del piloto → 18 de 60 (30 %) después |

## 4. Veredictos al cerrar VS-002 (aprobados por el usuario el 2026-12-11)

| Piloto | Veredicto | Motivo corto |
|---|---|---|
| PV-P2 | Adoptar | Cierres completos 7 → 2 por día sin perder nada; la proporción de commits no sirve para medirlo (incluye reportes de revisión) |
| PV-P6 | Adoptar | 0 bloqueos; lo que esperó quedó junto en T-018 con poco costo; se confirma al cerrar T-018 |
| PV-P7 | Adoptar como opción | Mismo ritmo por lote con más trabajo en el día; 0 defectos en la aceptación; el usuario no dejó de entender nada |
| PV-CAP | Ajustar | Funciona, pero las animaciones cambian el hash: capturas sin animaciones (T-018) |

## 3. Cómo se mide

- **Lotes en verde por día:** lotes con CI en verde y designer C terminado ese día.
- **Cierres y checkpoints:** `git log --oneline --since=<día> --until=<día+1> --grep "Cierre de sesión"` y `--grep "\[PV-P2\] checkpoint"`.
- **Commits por tipo:** primera palabra del resumen del commit.
- **Capturas al designer:** lo dice el paquete del designer (D-046).
- **Antes / después del piloto:** corte en el commit de fusión del PR #6 (2026-12-10 16:04); "antes" cuenta desde el 2026-12-09.
