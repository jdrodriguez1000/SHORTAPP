# Para VEGU — lo que ShortApp prueba y devuelve al molde

> **Para qué:** una entrada por piloto de velocidad (`PV-XX`, D-042) o propuesta para VEGU. Lo que no quede aquí no vuelve al molde.
> **Reglas:** la entrada se abre **el mismo día en que empieza el piloto** y se completa a medida que haya datos (medidas en `metrics-velocidad.md`). Campos: Código · Origen · Evidencia · Veredicto (adoptar · ajustar · descartar, con motivo) · Destino en VEGU · Texto genérico (sin ShortApp ni tecnologías) · Líneas que suma.
> **Para encontrar todo:** `grep -rn "PV-" . --exclude-dir=.git --exclude-dir=node_modules` y `git log --oneline --grep "\[PV-"`.

## Pilotos activos (desde el 2026-12-10)

### PV-P2 — Checkpoint corto entre lotes (D-043)
| Campo | Qué va |
|---|---|
| Origen | El cierre completo de 8 pasos se corría como checkpoint: 7 cierres el 2026-12-10 |
| Evidencia | Partida en `metrics-velocidad.md` §1. **2026-12-10 (lote 5 de VS-002):** 2 checkpoints `[PV-P2]` (`dc470b5`, `9803bd3`) y 1 cierre completo (`c7a379d`) para 1 lote, frente a 7 cierres completos el mismo día antes del piloto. Comprobado antes del cierre: con solo el checkpoint, nada quedaba sin subir y `progress.md` bastaba para retomar. La lista "Por registrar" llevó 3 lecciones y 1 observación al cierre (L-080 a L-082) sin perder ninguna. **2026-12-11 (lotes 6, 7 y 8):** 3 lotes en el día con 1 checkpoint `[PV-P2]` por lote (6 y 7) y 1 cierre completo al final (D-047), sin cierre completo intermedio. **Cierre de VS-002 (2026-12-11, medido con `git log`):** cierres completos por día 7 (2026-12-10 antes de las 16:04) → 2 (2026-12-10 tarde) y 2 (2026-12-11), con 6 checkpoints en esos dos días; el 2026-12-11 cupieron 4 lotes, la revisión de cierre, la aceptación y la salida a producción. Commits de producto (`feat` + `test`): 25 de 73 (34 %) antes → 18 de 60 (30 %) con piloto; no mejoró porque los `docs` de después incluyen los reportes de la revisión de cierre: la ganancia es de tiempo por cierre, no de número de commits. 0 lecciones o decisiones perdidas |
| Veredicto | **Adoptar** (aprobado por el usuario el 2026-12-11). Para el molde: medir minutos por cierre en lugar de la proporción de commits de memoria, que no refleja la mejora |
| Destino en VEGU | `AGENTS.md` §4 (protocolo de cierre) y estructura de `progress.md` (sección "Por registrar") |
| Texto genérico | **Checkpoint entre lotes:** al terminar un lote sin terminar la sesión, solo se reescribe el archivo de progreso (dónde quedamos, el siguiente paso y una lista **"Por registrar"** con las decisiones, lecciones, supuestos y restricciones propuestos que aún no están en la memoria) y se hace commit y push. El **cierre completo** va al terminar el día, al terminar una slice o cuando el Manager avise que el contexto pesa, y vacía esa lista. |
| Ampliación (D-047, 2026-12-10) | El usuario fijó cuándo va cada cierre: 2 o 3 lotes por sesión con checkpoint entre lotes; cierre completo al terminar el día, al terminar una slice o cuando el Manager avise que el contexto pesa; si el equipo se queda sin memoria con dos agentes, 1 o 2 lotes por sesión. D-047 es parte de este piloto (su commit de cierre, `c7a379d`, no lleva la marca `[PV-P2]`: esta fila la liga) |
| Líneas que suma | ~3 en `AGENTS.md` (aplicado aquí); D-047 suma ~2 más si se lleva al molde |

### PV-P6 — Infraestructura congelada durante la slice (D-044)
| Campo | Qué va |
|---|---|
| Origen | DBG-001, DBG-002 y T-008 se llevaron ~1 día dentro de las slices |
| Evidencia | **2026-12-10 (lote 5 de VS-002):** 0 casos; nadie propuso tocar CI, guardas, hooks ni agentes. Sigue pendiente un caso de "espera" de antes del piloto: ignorar `web/playwright-report/` en ESLint (L-076), por clasificar con ficha. **2026-12-11 (lotes 6 y 7):** 0 casos que bloquearan; el coder del lote 7 volvió a ver `web/playwright-report/` en ESLint (L-076, 2.ª vez), esperó sin tocar la configuración. El tester de P-8 y el debugger DBG-003 corrieron en paralelo (2 agentes) sin estorbarse. Lo que esperó va a T-018 (mantenimiento tras VS-002). **Cierre de VS-002 (2026-12-11):** 0 casos que bloquearan en toda la slice; esperaron ESLint con `playwright-report` (2 veces, L-076/L-088), la animación en las capturas (3 de 3 lotes), DT-007, DT-008, DT-019, DT-024, DT-025, PV-BIT y los ajustes de la retrospectiva, todos juntos en T-018. Costo de esperar: ruido de ESLint para el coder y que el Manager corriera las capturas del lote 9 (la guarda del coder no las admite); sin retraso medible. Se confirma al cerrar T-018 |
| Veredicto | **Adoptar** (aprobado por el usuario el 2026-12-11) |
| Destino en VEGU | `orchestrator-playbook` §2 y skill `change-triage` (veredicto "bloquea" frente a "entre slices") |
| Texto genérico | Durante una slice, la CI, las guardas, los hooks y las definiciones de agentes solo se tocan si **bloquean** el trabajo. Lo demás se anota como deuda técnica, con su ficha `change-triage` (veredicto "bloquea" o "entre slices"), y se hace en un **lote de mantenimiento entre slices**, con el nivel de riesgo que le toque. |
| Líneas que suma | 1 en el playbook (aplicado aquí) |

### PV-P7 — Tutor por hitos (D-045)
| Campo | Qué va |
|---|---|
| Origen | Explicar y aprobar cada lote es el mayor costo deliberado |
| Evidencia | **2026-12-10 (lote 5 de VS-002):** el lote fue de tester A a designer C en ~1 h 15 min (16:08 → 17:22) sin que el usuario revisara pasos intermedios; el Manager informó al terminar cada etapa. El usuario solo intervino en la prueba en la previsualización (3 de 3 ok) y para pedir detenerse antes del lote 6. No dijo haber dejado de entender algo; preguntó cómo funciona la memoria al cerrar sin el cierre completo y cuándo cerrar (de ahí D-047). **2026-12-11 (lote 6):** de tester A a designer C sin revisión del usuario en pasos intermedios; el usuario intervino 2 veces (lanzar y "continúa" tras un aviso de memoria baja). Lotes 7 y 8: intervino en los hitos (aprobar DBG-003, sus fichas y las 3 decisiones del lote 8) y preguntó por el lote 9 y por la auto-compactación (de ahí PV-BIT); 3 lotes en verde en el día. **Cierre de VS-002 (2026-12-11):** 4 lotes en verde por día con y sin piloto, pero con piloto el mismo día cupieron además la revisión de cierre, la aceptación y la salida a producción; VS-002 en 3 días (15,1 h, 9 lotes) frente a VS-001 en 4 días (14,5 h, 8 lotes). 0 defectos en su aceptación (pruebas a mano 10 de 10 y 9 de 9). **Respuesta del usuario (2026-12-11): no dejó de entender nada** |
| Veredicto | **Adoptar como opción** que elige cada usuario, no como valor por defecto (aprobado por el usuario el 2026-12-11) |
| Destino en VEGU | `AGENTS.md` §1 (perfil del usuario): el nivel como campo que se elige en la Fase 0 |
| Texto genérico | **Nivel de tutor** (se elige en la Fase 0; el usuario puede cambiarlo cuando quiera): *completo*, el usuario revisa cada paso · *por hitos*, se explica a fondo solo lo nuevo, el usuario aprueba definición, diseño, plan, nivel de riesgo de cada entrega y aceptación, y puede pedir ver cualquier lote · *ejecutor*, solo aprueba hitos y acepta. |
| Líneas que suma | ±0 en `AGENTS.md` (aplicado aquí: reemplaza los 4 pasos del tutor) |

### PV-CAP — Cumplir la regla de capturas por hash (D-046)
| Campo | Qué va |
|---|---|
| Origen | El designer recibía todas las capturas del lote (41 en el lote 4 de VS-002) aunque la regla pide solo las que cambiaron |
| Evidencia | **2026-12-10 (lote 5 de VS-002):** 65 capturas tomadas; el designer recibió 30 (24 nuevas + 6 del estado 2 que cambiaron de hash solo por el cuadro de la animación de la rueda, sin cambio visible) y se omitieron 35 iguales al lote 4. Resultado: 0 bloqueantes, 0 pegas, 0 mejoras; 0 defectos en la prueba en la previsualización. Antes: el lote 4 envió las 41. Observación: una animación cambia el hash sin cambiar la pantalla; si se repite, considerar desactivar animaciones en las capturas. **2026-12-11 (lote 6):** 89 tomadas; al designer 39 (32 nuevas + 7 del estado 2, otra vez solo por la rueda), omitidas 50; 0 bloqueantes, 0 pegas, 0 mejoras. La observación de la animación **se repitió** (2 de 2 lotes): candidata a ficha `change-triage` (desactivar animaciones en las capturas; toca pruebas del tester, entre lotes). **Lote 8:** 96 al designer (48 nuevas, 7 otra vez por la rueda —3 de 3 lotes—, 41 del panel de VS-001 que cambiaron de verdad), 0 bloqueantes; va a T-018. **Lote 9:** 8 al designer, todas nuevas. **Cierre de VS-002 (2026-12-11):** 0 defectos visuales en la aceptación del usuario ni en producción; la animación cambió el hash sin cambio visible en 3 de 3 lotes con pantalla que la mostraban |
| Veredicto | **Ajustar** (aprobado por el usuario el 2026-12-11): la regla funciona, pero las animaciones cambian el hash sin cambio visible. El ajuste se aplica en T-018 |
| Destino en VEGU | `orchestrator-playbook` §2 ("Revisión visual por lote") |
| Texto genérico | Las capturas de revisión visual se toman con las **animaciones y transiciones desactivadas**, para que una pantalla sin cambio visible dé el mismo hash que en el lote anterior. |
| Líneas que suma | 1 en el playbook |

## Pilotos que esperan a VS-003 (ficha `change-triage` y aprobación del usuario antes de empezar)

### PV-P1A — Hasta 3 agentes a la vez
| Campo | Qué va |
|---|---|
| Origen | Los agentes trabajan en fila aunque no dependan entre sí |
| Ajuste de ShortApp (D-042) | El tester del lote N+1 trabaja en **su propio worktree**: si escribe en la carpeta del coder del lote N, sus pruebas nuevas (en rojo) dejan en rojo la suite del coder. El Manager trae su commit al cerrar el lote N |
| Evidencia · Veredicto · Texto genérico · Líneas | Pendientes |
| Destino en VEGU | `orchestrator-playbook` §2 ("Máximo 2 agentes a la vez") |

### PV-P1B — Slices independientes en paralelo
| Campo | Qué va |
|---|---|
| Origen | Varias slices que dependen solo de una ya terminada se construyen en fila |
| Ajuste de ShortApp (D-042) | Antes de fusionar cada una, se trae `main` a la rama con un **merge** (no rebase): el proyecto fusiona con commit de fusión, liga la aceptación al hash de un commit y prohíbe `push --force`. Tras el merge: CI en verde y aceptación sobre el commit nuevo |
| Evidencia · Veredicto · Texto genérico · Líneas | Pendientes |
| Destino en VEGU | `roadmap.md` (marcar slices paralelas y orden de fusión) y `orchestrator-playbook` §8 |

### PV-BIT — Bitácora del agente que sobrevive a la auto-compactación (propuesta, 2026-12-11)
| Campo | Qué va |
|---|---|
| Origen | 2026-12-11, lote 8 de VS-002: el tester llegó a "4% until auto-compact" y Claude Code compactó (352,5K → 130,5K) con un encargo en cola. Tras la compactación, el agente sigue desde un resumen y puede perder reglas, lecciones o pasos del paquete; varias compactaciones seguidas lo empeoran. Pregunta del usuario: ¿una habilidad que registre lo necesario para continuar? |
| Propuesta | (1) **Habilidad:** el agente mantiene en disco una bitácora corta de la tarea (tarea y título del reporte, hecho, pendiente, reglas y lecciones del paquete, siguiente paso) y la actualiza tras cada paso. (2) **Hook** en el evento de Claude Code posterior a la compactación que inyecta la bitácora del agente en su contexto nuevo, sin depender de que el agente lo recuerde. Patrón ya existente en el equipo para el Manager: `~/.claude/hooks/dev-memory-session-start.sh` (SessionStart `startup|clear|compact`, inyecta `## Ahora` de `progress.md`; en ShortApp no actúa porque `progress.md` no tiene esa sección) |
| Antes de construir | Verificar en la documentación vigente de Claude Code el evento exacto, qué puede inyectar el hook y cómo distingue qué agente corre; dónde vive la bitácora (zona de escritura de cada agente) y que no entre a git |
| Decisión (2026-12-11) | Ficha `change-triage` en T-018: **Deuda DT-033** (impacto Medio, probabilidad Media, costo Alto ~1 lote), aprobada por el usuario. Disparador: otra compactación de un agente a mitad de tarea o un error explicado por una compactación. Verificado: el hook `SessionStart` con `matcher: "compact"` recibe `agent_type` (agentes lanzados con `--agent`) y puede inyectar texto |
| Cuándo (original) | Lote de mantenimiento `MANT-XXX` entre VS-002 y VS-003 (PV-P6: infraestructura congelada durante la slice), con ficha `change-triage` y aprobación del usuario. Riesgo Alto (hooks y definiciones de agentes) |
| Evidencia · Veredicto · Texto genérico · Líneas | Pendientes |
| Destino en VEGU | Skill nueva del molde + hook en `.claude/hooks/`; mención en `orchestrator-playbook` §3 (lanzar un agente) |

## Se gestiona en VEGU, no en ShortApp

### Modo auto y reglas `deny`
- **Decisión del usuario (2026-12-10):** el piloto se lleva y se gestiona en VEGU; ShortApp no le abre decisión ni lo mide.
- Si en el trabajo diario aparece algo útil (bloqueos en "Recently blocked" de `/permissions`, agentes que no abren en auto, algo que se coló por las reglas `deny`), se anota aquí como observación, con fecha.

## No se prueban todavía
- P3 (script de verificación del Manager), P4 (lotes más grandes según el riesgo), P5 (plantillas de slices), P8 (esfuerzo del modelo según el riesgo). Si aparece evidencia que los justifique, se anota aquí sin aplicarlos.
