# Para VEGU — lo que ShortApp prueba y devuelve al molde

> **Para qué:** una entrada por piloto de velocidad (`PV-XX`, D-042) o propuesta para VEGU. Lo que no quede aquí no vuelve al molde.
> **Reglas:** la entrada se abre **el mismo día en que empieza el piloto** y se completa a medida que haya datos (medidas en `metrics-velocidad.md`). Campos: Código · Origen · Evidencia · Veredicto (adoptar · ajustar · descartar, con motivo) · Destino en VEGU · Texto genérico (sin ShortApp ni tecnologías) · Líneas que suma.
> **Para encontrar todo:** `grep -rn "PV-" . --exclude-dir=.git --exclude-dir=node_modules` y `git log --oneline --grep "\[PV-"`.

## Estado (al 2026-12-14)
- **Llevado a VEGU:** nada todavía. El usuario decide cuándo (2026-12-11: "aún no").
- **Listo para llevar:** pilotos PV-P2, PV-P6, PV-P7 (opción) y PV-CAP; secciones A a E.
- **Sin evidencia aún:** PV-P1A, PV-P1B, PV-BIT, T-004 (texto de la walking skeleton) y las 8 propuestas del usuario.
- **Nuevas (2026-12-15):** propuestas F, G y G.1, y la **decisión del usuario: un solo VEGU con niveles Lite, Intermedio y Full** (sección "Un solo VEGU con niveles", borrador sin aprobar). VS-003 suspendida mientras tanto (D-062).
- **Recomendación del Manager (sin decidir):** llevarlo al cerrar VS-003, cuando se sepa si las guardas nuevas estorban en el trabajo diario; si antes nace otro proyecto, adelantar la sección A.

## Pilotos activos (desde el 2026-12-10)
> Veredictos aprobados por el usuario al cerrar VS-002: **D-051** (2026-12-11).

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
| Evidencia | **2026-12-10 (lote 5 de VS-002):** 0 casos; nadie propuso tocar CI, guardas, hooks ni agentes. Sigue pendiente un caso de "espera" de antes del piloto: ignorar `web/playwright-report/` en ESLint (L-076), por clasificar con ficha. **2026-12-11 (lotes 6 y 7):** 0 casos que bloquearan; el coder del lote 7 volvió a ver `web/playwright-report/` en ESLint (L-076, 2.ª vez), esperó sin tocar la configuración. El tester de P-8 y el debugger DBG-003 corrieron en paralelo (2 agentes) sin estorbarse. Lo que esperó va a T-018 (mantenimiento tras VS-002). **Cierre de VS-002 (2026-12-11):** 0 casos que bloquearan en toda la slice; esperaron ESLint con `playwright-report` (2 veces, L-076/L-088), la animación en las capturas (3 de 3 lotes), DT-007, DT-008, DT-019, DT-024, DT-025, PV-BIT y los ajustes de la retrospectiva, todos juntos en T-018. Costo de esperar: ruido de ESLint para el coder y que el Manager corriera las capturas del lote 9 (la guarda del coder no las admite); sin retraso medible. **Cierre de T-018 (2026-12-11, PR #8):** el lote de mantenimiento entre slices atendió todo lo que esperó en 1 día (2 lotes + 2 rondas de revisión security ∥ reviewer, sin tocar la app ni la versión). Costo observado: las guardas esperaron una slice entera con opciones abiertas, y la revisión mostró que cerrarlas por el nombre de la opción no basta (L-106); 4 hallazgos quedaron como deuda con disparador "antes de lanzar agentes en la slice siguiente" (DT-034 a DT-037). Confirmado. **T-021 (2026-12-14, PR #9):** esos 4 se atendieron antes de la slice siguiente, en un mini-lote de una sesión (2 rondas de security, sin tocar la app); la revisión halló 2 vías más de exponer claves, ya existentes, que se corrigieron en el mismo PR |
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
| Evidencia | **2026-12-10 (lote 5 de VS-002):** 65 capturas tomadas; el designer recibió 30 (24 nuevas + 6 del estado 2 que cambiaron de hash solo por el cuadro de la animación de la rueda, sin cambio visible) y se omitieron 35 iguales al lote 4. Resultado: 0 bloqueantes, 0 pegas, 0 mejoras; 0 defectos en la prueba en la previsualización. Antes: el lote 4 envió las 41. Observación: una animación cambia el hash sin cambiar la pantalla; si se repite, considerar desactivar animaciones en las capturas. **2026-12-11 (lote 6):** 89 tomadas; al designer 39 (32 nuevas + 7 del estado 2, otra vez solo por la rueda), omitidas 50; 0 bloqueantes, 0 pegas, 0 mejoras. La observación de la animación **se repitió** (2 de 2 lotes): candidata a ficha `change-triage` (desactivar animaciones en las capturas; toca pruebas del tester, entre lotes). **Lote 8:** 96 al designer (48 nuevas, 7 otra vez por la rueda —3 de 3 lotes—, 41 del panel de VS-001 que cambiaron de verdad), 0 bloqueantes; va a T-018. **Lote 9:** 8 al designer, todas nuevas. **Cierre de VS-002 (2026-12-11):** 0 defectos visuales en la aceptación del usuario ni en producción; la animación cambió el hash sin cambio visible en 3 de 3 lotes con pantalla que la mostraban. **Ajuste aplicado en T-018 (`3b4fb86`, 2026-12-11):** capturas con animaciones desactivadas; la captura de la rueda girando, tomada dos veces, dio **8 de 8 hashes iguales** (antes 8 de 8 distintos; criterio CA-2) |
| Veredicto | **Ajustar** (aprobado por el usuario el 2026-12-11): la regla funciona, pero las animaciones cambian el hash sin cambio visible. Ajuste aplicado y comprobado en T-018 |
| Destino en VEGU | `orchestrator-playbook` §2 ("Revisión visual por lote") |
| Texto genérico | Las capturas de revisión visual se toman con las **animaciones y transiciones desactivadas**, para que una pantalla sin cambio visible dé el mismo hash que en el lote anterior. |
| Líneas que suma | 1 en el playbook |

## Pilotos que esperan a VS-003 (ficha `change-triage` y aprobación del usuario antes de empezar)

### PV-P1A — Hasta 3 agentes a la vez
| Campo | Qué va |
|---|---|
| Origen | Los agentes trabajan en fila aunque no dependan entre sí |
| Ajuste de ShortApp (D-042) | El tester del lote N+1 trabaja en **su propio worktree**: si escribe en la carpeta del coder del lote N, sus pruebas nuevas (en rojo) dejan en rojo la suite del coder. El Manager trae su commit al cerrar el lote N |
| Evidencia | **2026-12-14 (VS-003):** no se activa (D-060). Según el plan solo serviría para preparar los lotes 4, 5 y parte del 6; dos agentes con E2E a la vez se borrarían las sesiones de la base `dev`, así que haría falta una base por agente, y el portátil ya corta pruebas con carga (T-020) |
| Veredicto · Texto genérico · Líneas | Pendientes |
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
- **Observación 2026-12-11 (T-018):** (1) las reglas `deny` funcionaron en modo auto: bloquearon al Manager un `grep` que solo listaba los nombres de las claves de `.env.local`. (2) Una regla `Read(/**/…)` en la configuración del proyecto vale solo en la carpeta del proyecto; con agentes en carpetas hermanas (worktrees) hace falta `//**/…` (todo el disco; L-107), ya agregado aquí. (3) Una regla `deny` de lectura no frena a un programa que abre el archivo por dentro (p. ej. `git diff` con una ruta de fuera): las guardas de comandos siguen haciendo falta (L-106).

## No se prueban todavía
- P3 (script de verificación del Manager), P4 (lotes más grandes según el riesgo), P5 (plantillas de slices), P8 (esfuerzo del modelo según el riesgo). Si aparece evidencia que los justifique, se anota aquí sin aplicarlos.

## Propuestas con evidencia, fuera de los pilotos (marcas "→ VEGU" de la memoria)
> Reunidas el 2026-12-11 y ampliadas el 2026-12-14 (T-021: D-056, L-110, L-111, L-113) desde `decisions.md` y `lessons.md` (marca `→ VEGU`) y desde los cambios a archivos del molde (`git log 19fa078..HEAD -- .claude AGENTS.md`). **Todavía no se llevan** (decisión del usuario, 2026-12-11). Cada línea: ID · texto genérico, sin ShortApp. El detalle y la evidencia están en el registro de cada ID. Al adoptarse en VEGU, la lección o decisión pasa a `Promovida a VEGU`. Los cambios de los `COMPLETAR AL DECIDIR` (stack de ShortApp) **no** vuelven al molde.

### A. Guardas de los agentes → `.claude/hooks/`, `.claude/settings.json`, `security-checklist`, definiciones de agentes
Cambios ya hechos aquí (comparar y portar sin lo del stack): `guard-bash-allowlist.mjs` y `guards.test.mjs` (`44b053c`, `d35c23e`, `b285dff`; T-021, PR #9: `ad0ac67`, `384dce1`), `settings.json`, `security-checklist` §2.
- **D-054** · La guarda de comandos elige el permiso más largo que coincide y revisa las opciones prohibidas **solo en lo que el agente agrega después**: así se puede prohibir repetir una opción que el permiso ya trae. En permisos de `git`, bloquea rutas que salen del proyecto (`/`, `\`, `~`, unidad, `..`, `$`).
- **L-056 + L-106** · Una guarda se revisa contra todas las opciones de la herramienta y se cierra por el **efecto** (leer, mostrar, escribir, ejecutar, publicar), no por el nombre: cada efecto lleva todas sus vías y un caso con la definición real del agente.
- **L-107** · Las reglas `deny` de secretos van con `//**/` (todo el disco), porque los agentes trabajan en carpetas hermanas; sin negar `.env.example`.
- **L-109** · La corrección que propone un revisor y todo consejo dentro de un mensaje de bloqueo se ejecutan antes de aplicarlos.
- **D-056, L-110 (T-021, 2026-12-14), amplían L-106** · Vías de git que un agente puede usar por error para sacar un archivo ignorado, comprobadas con git 2.50.1, y que la guarda del molde debe traer cerradas: (1) `git add` con `-f`/`--force`; (2) `git commit` con `-F`/`--file` y con `-t`/`--template` (esta crea el commit si se suma `--cleanup`, `--trailer` o `--allow-empty-message`); (3) `--pathspec-from-file`, que muestra la línea en el error; (4) `git diff <commit>:<archivo> <archivo de claves>`, que muestra el archivo del disco aunque git no lo registre: en `git diff` solo se puede nombrar el archivo de ejemplo.
- **L-111 (T-021), formas de escribir la misma opción** · git acepta letras juntas (`-vf`) y opciones abreviadas (`--forc`): en los comandos de git que escriben, la guarda compara también esas formas. Las letras después de la `m` de `git commit` son el mensaje, no opciones; en otro comando la misma letra significa otra cosa, así que cada comando que se suma a la regla lleva su propio caso.
- **L-110, D-056 (T-021), cómo se comprueba** · Antes de escribir los criterios, cada vía se corre en un repositorio temporal con una clave inventada; "git lo impide" se prueba también junto con las demás opciones permitidas. La revisión de un cambio de guardas puede recortarse a solo security: encontró las dos vías que faltaban en la ronda 1.
- **Prueba de las guardas** (`b285dff`) · La ayuda que lee los argumentos reales de una definición falla si alguno no va entre comillas (no puede descartarlos en silencio). Cada caso de "permitido" usa los comandos diarios del agente.
- **Catálogo de opciones peligrosas** (T-018, CA-11 a CA-14 y CA-19 a CA-21) · Para el molde, como lista de referencia por tipo de herramienta: detector de secretos (repetir el enmascarado, salida detallada, nivel de registro, opciones al `git log`, diagnósticos, archivos de reglas); `git` (`--no-index`, rutas de fuera, `--output`, `add -f`, `commit -F`, `commit -t`, `--pathspec-from-file`, `switch -f`/`--discard-changes`, `diff` con un archivo de claves); mutación (comando de compilación, mutar en el lugar, complementos, incremental); código sin uso (arreglos y borrado de archivos aunque no diga `fix`); lint (formateador como archivo); pruebas (carpeta de salida que se vacía, reportes a archivo, archivos de preparación).
- **Script de variables de un agente** (`env-breakers.sh` + su prueba, L-096) · La carpeta de un agente revisor recibe una copia del archivo local de secretos con **solo** la conexión a su base cambiada y sin claves de servicios externos (también comentadas, con uno o varios `#`); supone valores de una sola línea; no imprime valores; lo corre el usuario.

### B. Manual del Manager → `orchestrator-playbook`
Ya aplicado aquí en el playbook: §2 y §4 capturas por el Manager (L-093), §3 espera sin huecos (L-089), §8 `--body-file` (L-098) y script de variables (L-096) (`f9710cc`).
- **L-089** · La espera del reporte termina solo si la sección pedida no tiene marcadores `__X__`, aunque diga `STATUS: DONE`.
- **L-113** · La espera exige además que el agente esté en `idle` o `done`, y el paquete pide no escribir `STATUS:` hasta terminar la autorrevisión: un borrador puede decir `STATUS: BLOCKED — autorrevisión pendiente`. Usado a mano en T-021; **aún no** está en el comando del playbook de aquí.
- **L-093** · El paquete no pide comandos que la guarda del agente no admite; un comando con variables delante no cabe en ninguna guarda: lo corre el Manager.
- **L-098** · La fusión lleva el mensaje en un archivo (`--body-file`); sin él, el commit de fusión queda solo con el título.
- **L-006** · Un `STATUS: BLOCKED` puede ser solo "faltan decisiones del usuario": el Manager verifica en disco, no por el estado.
- **L-037** · En la carpeta de la slice los agentes no ven las lecciones nuevas de la rama principal: el paquete copia el texto de cada lección que aplica.
- **L-070** · Cada ruta que nombra un paquete se comprueba con `git ls-files` antes de enviarlo.
- **L-061, L-065, L-104** · Antes de medir un cambio, confirmar con `git diff` que está aplicado; antes de culpar a un lote por un rojo, medir la rama principal en una carpeta limpia.
- **L-072** · El Manager no lee el archivo local de secretos: el usuario escribe los valores con un comando que no imprime nada.
- **L-014** · El rojo de la CI se comprueba en una rama temporal desde el commit en rojo, leyendo **por qué** falla (puede ser de tipos en una copia limpia, no de la prueba).
- **L-057** · Los ejemplos que el Manager escribe en un contrato se ejecutan uno por uno, las dos mitades de cada igualdad.
- **L-066** · Al mover una pieza de pantalla compartida, se toman todas las capturas, se pregunta a git qué imágenes de slices anteriores cambiaron y se explica cada cambio.
- **L-078** · Para investigar un fallo de la CI, el Manager descarga registros y artefactos antes de que venzan y se los da al investigador.
- **D-047** · Forma de trabajo: 2 o 3 lotes por sesión con checkpoint entre lotes; cierre completo al terminar el día, la slice o cuando el contexto pesa (complementa PV-P2).
- **D-042** · Cómo se pilotea un cambio al marco: marca `PV-XX` en decisión, archivo y commit; medida de partida; vuelta por `para-vegu.md`.

### C. Definiciones de agentes → `architect`, `designer`, `planner`, `tester`, `coder`
Ya aplicado aquí: retrospectiva de la primera slice en architect, designer y planner (`21664f8`, **D-029**, comprobada en la segunda slice) y planner con pruebas de concurrencia (`f9710cc`).
- **D-029** · Architect: pedir las formas equivalentes de una misma entrada. Designer: el estado "texto largo sin espacios". Planner: tipo de contenido y encabezados de seguridad por ruta.
- **Planner (L-091)** · Toda regla de "como máximo N" o "uno a la vez" sobre datos compartidos lleva una prueba con peticiones a la vez contra la base real; "casi inalcanzable" no vale si la ruta es pública.
- **L-031** · Las pantallas se estiman desde la maqueta, contando por línea, más un 50 %.
- **L-023** · Antes de lanzar al tester en paralelo, leer en el plan quién escribe la primera prueba del paso.
- **L-041** · En un paso que crea una ruta nueva, la prueba de punta a punta se corre en rojo antes de crear el archivo de la ruta.
- **L-067, L-081** · En un paso de datos, el rojo va en dos tiempos (la tabla no existe → falla por el valor); la aserción del comportamiento va antes de leer una tabla que aún no existe.
- **L-080** · La referencia temporal con que el tester prueba sus pruebas va dentro de un archivo existente y se retira editando.
- **L-003, L-063** · Las maquetas aceptan estado, ancho y modo en la dirección; al capturarlas, la ventana es más alta que el marco más alto.

### D. Cómo se escriben las pruebas → `tdd-cycle`, `tester`
- **L-009, L-024** · Toda prueba de humo lleva su control (el caso malo a propósito); cada daño que prueba una prueba comprueba primero que cambia el resultado.
- **L-034, L-035** · Se compara con el valor exacto esperado, no un valor con otro; los datos de borde de largo fijo se arman calculados, con una guarda que falla si no cuadran.
- **L-042, L-062** · Un encabezado secreto se compara por presencia, nunca por valor; la clave de la prueba se separa de la clave de la app.
- **L-108** · Lo que lee un archivo de configuración se prueba con un archivo inventado, y se comprueba su rojo contra el comportamiento viejo.
- **L-029, L-039, L-055, L-054, L-036** · Pruebas como lista de casos contra la real, una versión vacía y daños; errores del servidor capturados con el manejador real y la base cerrada; cuerpos sin tipo de contenido; desbordes medidos dentro de la tarjeta; capturas sin `hover` ni foco engañosos.
- **D-036, D-037, L-083** · Un recurso caro de prueba (una base en memoria) por hook de preparación, cubierto por su límite de tiempo; toda conexión remota con un límite menor que el de la prueba.

### E. Fase 0, walking skeleton y producción → `AGENTS.md`, `engineering.md` PI-4, `roadmap.md`, architect
- **D-022, L-030 + T-004** · La walking skeleton es un esqueleto mínimo sin reglas del negocio (página → servidor → escribir y leer en la base → CI → previsualización → producción; 3–4 pasos, 1–2 lotes). Pendiente en T-004: medir por lote instalación frente a funcionalidad y redactar el texto exacto de PI-4, la regla 2 del molde de `roadmap.md` y la definición del architect.
- **L-001, L-004** · En la Fase 0 se pregunta cómo se usa algo, no solo dónde corre; lo que escribe un agente sobre el uso se contrasta con lo que dijo el usuario.
- **L-060** · El cupo de un servicio externo se cuenta por día, no solo por hora.
- **L-052** · Los `COMPLETAR AL DECIDIR` de las guardas de revisión se revisan al aprobar el plan de la primera slice, y se le dice al usuario que no están decididos.
- **D-019, L-018** · Las capturas de revisión salen de la app compilada, en el ancho mínimo de cada tramo.
- **L-058** · Producción se comprueba con el dominio que asigna la plataforma, nunca con un nombre supuesto.
- **Notas por herramienta** (solo si el molde tiene notas por stack): **L-005** (el generador del framework ofrece su propio `AGENTS.md`: responder No), **L-007** (cruzar dependencias "peer" con la plantilla del framework), **L-027** (no descargar paquetes para una comprobación de paso), **L-019** (el archivo local de secretos vive en la carpeta de la slice hasta que la rama principal tenga la app).

## Propuestas del usuario sin probar (`temp/my_notes.md`, "Posibles ajustes")
> Escritas por el usuario; **sin evidencia ni decisión**. Se discuten en VEGU antes de cambiar nada (PI-1). Relación con lo existente, anotada por el Manager el 2026-12-11.

| # | Propuesta | Relación con lo que ya hay |
|---|---|---|
| 1 | Renombrar el agente `coder` a `builder` | Solo nombre; toca definiciones, playbook, guardas y reglas del molde |
| 2 | Trabajar durante horas: que un agente sepa cuánto contexto lleva y, cerca de un límite (p. ej. 400K), cierre su tarea, actualice la memoria y otro agente continúe en un contexto nuevo | Piezas parciales: D-047 (el Manager avisa cuando el contexto pesa y se cierra) y PV-BIT / DT-033 (bitácora del agente + hook tras la compactación). Falta investigar en la documentación vigente qué puede saber un agente de su contexto y cómo se hace el relevo |
| 3 | Llevar a VEGU el modo auto | Ya decidido: se gestiona en VEGU (ver "Modo auto y reglas `deny`") |
| 4 | Pasar el architect a una habilidad y hacerlo más robusto en arquitectura (monorepo, microservicios, contenedores, escalabilidad, mantenibilidad) | Sin probar |
| 5 | Evaluar si el planner debe ser una habilidad | Sin probar |
| 6 | Evaluar si el designer debe ser una habilidad | Sin probar |
| 7 | Varias personas en un proyecto: reparto del trabajo, memoria compartida o propia, contexto de cada uno y cómo los coordina la sesión principal | Sin probar; es el cambio más grande. VEGU hoy supone un solo usuario |
| 8 | Renombrar "lotes" y "pasos", o usarlos en inglés | Solo nombre; toca `engineering.md` (PI-4), playbook, plantillas y agentes |

## Propuesta F — Perfil de proceso según el tamaño del proyecto (2026-12-15, sin decidir)
> Nace de una pregunta del usuario el 2026-12-15 ("¿VEGU favorece la sobreingeniería?"). El Manager respondió: **sí, en el proceso, no en el código**. Se analiza más adelante, antes de llevar lo demás (puede cambiar el orden de abajo).

| Campo | Qué va |
|---|---|
| Origen | ShortApp es un acortador de enlaces de **un solo usuario**, sin dinero ni datos de terceros, y paga la misma base que un sistema crítico. `risk-levels.md` dice que "la base nunca se recorta en ningún nivel", y los niveles solo gradúan las revisiones extra. En una app con servidor y base, casi toda entrega sale Alta |
| Evidencia (medida el 2026-12-15, `git ls-files` + `wc -l`, `git log`) | Código de la app (`web/src` sin pruebas + `styles.css`): **1.873 líneas**. Pruebas: **13.702** (7,3 veces la app). Documentos de `_project/`: **12.935**. Memoria `_persistence/`: 1.948. Definiciones de agentes y skills: 2.419. Commits: 283 en total, **28 `feat`** y **168 de documentos o cierres (59 %)**. VS-003 ("ver mis enlaces": listar, paginar, copiar, abrir, cerrar sesión) quedó en **6 lotes**, cada uno con tester, coder, capturas en 4 anchos × 2 modos y designer. Memoria: 61 decisiones, 124 lecciones, listas de autorrevisión de 15–16 puntos por agente |
| Diagnóstico | (1) **Base fija:** la cantidad de agentes, capturas y revisiones no depende del proyecto. (2) **Las listas solo crecen:** cada error suma un punto, una lección o una decisión; la poda (retrospectiva, pregunta 2) existe pero casi no ocurre. (3) **Costo fijo por sesión:** memoria de 6 archivos, checkpoints, fichas, página de avance, métricas y pilotos, haya mucho o poco producto. (4) Los **principios** sí cuidan la simplicidad del código (PI-2, PI-3); el exceso está en la ceremonia alrededor |
| Propuesta | Elegir en la Fase 0 (T-001) un **perfil de proceso**, registrado como decisión y revisable: **Ligero** (personal o interno, pocos usuarios, sin dinero ni datos sensibles) y **Completo** (el proceso actual: usuarios externos, dinero, datos personales de terceros o varios desarrolladores). Diferencias del Ligero, a discutir: (a) sin breakers salvo en acceso y sesiones; reviewer y security al cierre de la slice, no por ronda; mutación opcional; (b) capturas y designer **solo al cierre de la slice**, en 2 anchos (principal y celular) y un modo; (c) lotes de hasta ~400 líneas y una slice de 1–3 lotes; (d) autorrevisiones de ≤ 8 puntos por agente; (e) memoria mínima (`progress`, `tasks`, `decisions`, `lessons`) sin página de avance ni pilotos; (f) toda lección nueva debe **reemplazar o fusionar** una existente si la lista pasa de un tope. Lo que **no** se recorta en ningún perfil: pruebas primero (PI-5), CI en verde, rama + PR, verificación del Manager y aceptación del usuario |
| Contra principal | Con menos revisión se escapan más defectos a la aceptación; y medir la metodología pierde rigor frente a VS-001 y VS-002 |
| Cómo probarlo | Como piloto `PV-LIG` en las slices restantes de ShortApp (VS-003 en adelante), midiendo lo mismo que hoy: horas por slice, defectos que llegan a la aceptación o a producción, y líneas de proceso por línea de app. Si los defectos no suben, adoptar |
| Destino en VEGU | `AGENTS.md` (Fase 0: elegir perfil), `risk-levels.md` (la base por perfil), `engineering.md` PI-4 (tamaño de lote por perfil), `orchestrator-playbook` §2 y las definiciones de agentes (lista corta y lista completa) |
| Veredicto | Sin decidir: se analiza con el usuario más adelante |
| Líneas que suma | Por estimar; la meta es que el perfil Ligero **reste** líneas al molde que se copia |

## Propuesta G — Proceso mínimo que crece por evidencia (2026-12-15, sin decidir)
> Alternativa a la F, pedida por el usuario el mismo día ("¿existe otra forma de construir código sin caer en sobreingeniería?"). Se comparan juntas. **Recomendación del Manager: G**, porque ataca la causa (controles que se acumulan y no salen) y no obliga a acertar un perfil al inicio.

| Campo | Qué va |
|---|---|
| Origen | Igual que la F: hoy VEGU empieza con todos los controles y casi nunca quita ninguno |
| Evidencia | La de la F (59 % de commits de documentos o cierres; pruebas 7,3 veces la app) |
| Propuesta | (1) **Base mínima fija:** prueba primero, CI en verde, rama + PR, aceptación del usuario; un agente construye y otro, independiente, escribe las pruebas de aceptación. (2) **Controles por evidencia:** breakers, reviewer, security, capturas y designer entran solo si la slice toca un riesgo nombrado (acceso y sesiones, datos de terceros, dinero) o si un defecto se escapó; cada control nuevo trae **vencimiento**: si en 3 slices no atrapó nada, sale. (3) **Presupuesto de proceso:** documentos, memoria y revisiones ≤ ~30 % del tiempo o de los commits; si se pasa, se poda antes de seguir. (4) **Pruebas donde duelen:** reglas del negocio y recorridos principales, no cada estado en cada ancho. (5) **Memoria mínima:** git, progreso y decisiones caras de revertir; una lección que no se vuelve prueba o regla automática no se guarda |
| Diferencia con la F | La F pone perfiles sobre el mismo proceso grande; la G hace que el proceso crezca solo con evidencia y se encoja con vencimientos |
| Contra principal | Algunos defectos llegan primero a la aceptación del usuario, antes de que exista el control que los atrapa. Bajo costo en una app personal; alto con usuarios externos |
| Cómo probarlo | Piloto en las slices restantes de ShortApp, midiendo horas por slice, defectos que llegan a la aceptación o a producción y proporción de commits de proceso |
| Destino en VEGU | `risk-levels.md` (la base y los disparadores), `engineering.md`, `orchestrator-playbook` §2 y §9 (vencimiento de controles en la retrospectiva), `AGENTS.md` §2 (memoria) |
| Veredicto | Sin decidir |
| Líneas que suma | Por estimar; la meta es restar |

### G.1 — Nivel de referencia (2026-12-15)
**Regla:** toda pieza que no es código existe solo si responde una pregunta que alguien va a hacer de verdad (prueba → "¿sigue funcionando?"; documento → "¿qué hace y por qué así?"; memoria → "¿dónde quedamos?"). Si nadie la hace, la pieza sobra. El código se construye igual; lo que se acota es lo de alrededor, con una **meta numérica** por pieza que se mide al cerrar cada slice y, si se pasa, se poda antes de seguir.

Referencia para una app pequeña (un usuario, sin dinero), con lo medido en ShortApp para comparar:

| Pieza | Nivel coherente | ShortApp (2026-12-15) |
|---|---|---|
| Código | Slices pequeñas, prueba primero, PR | Igual: bien |
| Pruebas unitarias | Cada regla del negocio con sus bordes (validación, fechas, código corto) | Bien |
| Pruebas del servidor | Cada ruta de la API: el caso que funciona y cada código de error | Bien |
| Pruebas de punta a punta | 1 por historia del usuario + 1 por rechazo importante (≈ 3–6 por slice) | Decenas por lote |
| Proporción pruebas : código | 1 a 2 veces | 7,3 veces |
| Capturas y revisión visual | Una vez al cerrar la slice, dispositivo principal y celular | Cada lote, 4 anchos × 2 modos |
| Documento de la slice | Una página: qué hace, criterios de aceptación, decisiones | Definición + diseño + plan + 5 o más reportes |
| Plan | Lista de pasos con su prueba (≈ media página) | Más de 500 líneas |
| Revisiones | Security y breakers solo si toca acceso o datos; reviewer al cerrar la slice | Casi todo Alto |
| Memoria | Progreso, decisiones y un README de cómo correr la app | 6 archivos, 124 lecciones |
| Proceso | ≤ 30 % de los commits | 59 % |

## Decisión del usuario — Un solo VEGU con niveles (2026-12-15)
> **Decidido:** no se crea un método aparte ("VEGU Lite" o "VEGU 3.0" descartados). Hay **un solo VEGU** que sabe, por dentro, si un proyecto va en nivel **Lite**, **Intermedio** o **Full**. Las propuestas F, G y G.1 son insumos de este diseño. Lo de abajo es el **borrador del Manager**, sin aprobar.

**Cómo se elige el nivel (borrador).** En la Fase 0 (T-001) el Manager hace 5 preguntas y propone el nivel; el usuario lo aprueba y queda como decisión del proyecto, revisable al cerrar cada slice:
1. ¿Quién la usa? (solo el dueño · un grupo conocido · público)
2. ¿Maneja dinero o datos personales de terceros?
3. ¿Cuántas personas desarrollan? (una · varias)
4. ¿Qué pasa si falla en producción? (molestia · pérdida de trabajo o datos · daño a terceros o dinero)
5. ¿Cuánto debe vivir? (prueba o uso personal · años)

Regla: si alguna respuesta cae en la columna de la derecha → **Full**; si todas caen a la izquierda → **Lite**; lo demás → **Intermedio**. Ante la duda se sube (como en `risk-levels.md`).

**Qué cambia por nivel (borrador).**

| Pieza | Lite | Intermedio | Full (el VEGU 2.0 de hoy) |
|---|---|---|---|
| Base (prueba primero, CI, rama + PR, verificación del Manager, aceptación) | Sí | Sí | Sí |
| Agentes | coder + tester independiente | + planner, designer, reviewer | Todos |
| Breakers y security | Solo si la entrega toca acceso o sesiones | Según `risk-levels.md`, solo nivel Alto | Según `risk-levels.md` completo |
| Mutación | No | Informe al cerrar la slice | Informe por revisión |
| Capturas y revisión visual | Al cerrar la slice, 2 anchos, 1 modo | Al cerrar la slice, anchos del sistema | Por lote |
| Tamaño de lote | ~400 líneas, 1–3 lotes por slice | ~300 líneas | ~200 líneas |
| Documentos de la slice | Una página (qué, criterios, decisiones) | Definición + plan corto | Definición, diseño, plan y reportes |
| Autorrevisiones | ≤ 8 puntos | ≤ 12 puntos | Lista completa |
| Memoria | progress, tasks, decisions | + lessons | Los 6 archivos + página de avance |
| Metas G.1 | Pruebas ≤ 2× código; proceso ≤ 30 % de commits | ≤ 3×; ≤ 40 % | Sin tope, se mide |

**Dentro de cada nivel rige la G:** un control fuera del nivel entra solo con evidencia (un defecto que se escapó) y trae vencimiento (3 slices sin atrapar nada → sale). Si un proyecto acumula controles de un nivel superior, el Manager propone subir de nivel; si en 3 slices no hubo escapes, puede proponer bajar.

**Cómo se construye en VEGU (borrador).** Un solo juego de archivos; cada regla o punto que no aplica a todos lleva una marca de nivel (p. ej. `[Full]`, `[Intermedio+]`), y el nivel del proyecto se anota en `AGENTS.md` §1. Alternativa: archivos por nivel (más simples de leer, pero tres copias que mantener). Recomendación: marcas.

**ShortApp:** con las 5 preguntas sale **Lite** (solo el dueño la usa, sin dinero, un desarrollador, una falla es una molestia; la pregunta 2 queda en duda por el correo autorizado). Candidato a ser el primer proyecto que lo prueba, al retomar VS-003.

## Orden sugerido al llevarlo (cuando el usuario lo decida)
1. Pilotos con veredicto: PV-P2, PV-P6, PV-P7 (opción) y PV-CAP.
2. Sección A (guardas): protege secretos en cualquier proyecto.
3. Secciones B y C (playbook y agentes), luego D y E.
4. PV-P1A, PV-P1B y PV-BIT cuando tengan evidencia; las propuestas del usuario, como discusión aparte.

## Cómo llevarlo, paso a paso
1. Sesión abierta **en la carpeta de VEGU**, con este documento como lista de trabajo y el orden de arriba.
2. Comparar cada archivo del molde con el de aquí (`git log 19fa078..HEAD -- .claude AGENTS.md` muestra lo que cambió) y pasar solo lo genérico. **No van:** rutas `web/`, Neon, Resend, Vercel, versiones ni los `COMPLETAR AL DECIDIR` llenos.
3. Las guardas viajan **con sus pruebas** (`guards.test.mjs`, `env-breakers.test.mjs`), adaptadas a las definiciones del molde y en verde allá.
4. Cambio de guardas o agentes = riesgo Alto: ficha `change-triage`, revisión de security y aprobación del usuario.
5. De vuelta aquí: anotar en "Estado" qué se llevó y en qué commit de VEGU, y pasar cada lección o decisión a `Promovida a VEGU`.
