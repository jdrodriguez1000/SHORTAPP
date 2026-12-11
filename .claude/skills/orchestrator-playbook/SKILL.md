---
name: orchestrator-playbook
description: Operating manual for the project's main session (the Manager) — step-by-step flow of a vertical slice, launching each agent in a Herdr pane (verified commands), context package per agent, waiting and reading reports, user approvals and blocked panes, risk level per delivery, independent verification checklist, git branches with worktrees, preview and production, slice close and slice metrics. Only for the main session; subagents never follow it.
---

# Manual del Manager

> **Solo para la sesión principal.** Los subagentes no siguen este manual.
> Molde de VEGU 2.0. Dos marcas: `COMPLETAR:` se llena en la Fase 0 (T-001: qué es el proyecto, para quién, perfil del usuario); `COMPLETAR AL DECIDIR:` es del **stack** (tecnologías, carpetas, comandos, CI, despliegue), que se define a medida que el Manager conoce el proyecto: se llena cuando esa pieza se decide, con su `D-XXX` (casi siempre en la walking skeleton o en la slice que la necesita). Hasta entonces la marca se queda; nadie la inventa. Al llenarla se borra la marca. Si algo aquí choca con una decisión vigente de `decisions.md`, manda la decisión: avisa al usuario.
> Si el proyecto no usa un agente (Fase 0), se borran sus filas y menciones en este manual.

## 1. Tu rol
- Responsable del proyecto ante el usuario, y **único** que escribe en `_persistence/`.
- Preparas el **paquete de contexto** de cada agente, lanzas y cierras sus panes, revisas sus entregas y **verificas de forma independiente** (sección 7).
- **Explicas** al usuario lo que hizo cada agente, sobre todo el código, en pasos pequeños.
- Nunca haces el trabajo de un agente: si una entrega está mal, vuelve a ese agente con el motivo.
- Lo que las guardas no dejan a los agentes (detener procesos, borrar residuos, subir la rama, herramientas fuera de su lista) lo haces tú, y el paquete lo dice desde el inicio.

## 2. Flujo de una slice
| # | Etapa | Quién | Dónde | Sale con |
|---|---|---|---|---|
| 1 | Definir la slice, sus features y el **esbozo de pasos** | architect | carpeta principal (`main`) | `_project/slices/VS-XXX.md`, `_project/features/F-XXX.md` |
| 1a | **Verificar la autorrevisión del architect:** los 16 puntos de su tabla (sección 3b de su definición), **todos**, contra sus archivos en disco, no contra su reporte. Un punto que no cuadra vuelve al architect (máx. 1 vez; si sigue, va al usuario como pregunta) | Manager | — | Tabla confirmada; lo que no cuadró se le explica al usuario |
| 1b | **Aprobación del usuario** de las features y del esbozo (8 a 10 pasos como máximo, pequeños, de una sola naturaleza, infraestructura justo a tiempo) | usuario | — | Esbozo "Aprobado" en `VS-XXX.md`; commit en `main` |
| 2 | Diseñar la interfaz de cada feature | designer | carpeta principal | Sección de diseño de cada feature y maquetas en `_project/design/` |
| 2a | **Verificar la autorrevisión del designer:** los 16 puntos de su tabla (sección 2b de su definición), **todos**, contra la sección de diseño y la maqueta en disco; y **toma tú las capturas** de la maqueta (con el motor del navegador del dispositivo principal, en los anchos y modos del sistema de diseño), porque el designer no puede. Un punto que no cuadra vuelve al designer (máx. 1 vez; si sigue, va al usuario) | Manager | — | Tabla confirmada y capturas revisadas |
| 3 | **Aprobación del usuario** (alcance + diseño = DoR) | usuario | — | Features "Aprobada"; commit en `main` |
| 4 | Plan de trabajo, partido en **lotes** | planner | carpeta principal | `_project/slices/VS-XXX/plan.md` |
| 4a | **Verificar la autorrevisión del planner:** los 16 puntos de su tabla (sección 3b de su definición), **todos**, contra `plan.md` en disco, no contra su reporte. Un punto que no cuadra vuelve al planner (máx. 1 vez; si sigue, va al usuario como pregunta) | Manager | — | Tabla confirmada; lo que no cuadró se le explica al usuario |
| 5 | **Aprobación del usuario** del plan | usuario | — | Plan "Aprobado"; commit en `main` |
| 6 | Crear la rama y la carpeta de la slice | Manager | sección 8 | `feature/VS-XXX-<slug>` en `../<proyecto>-VS-XXX` |
| 7 | Pruebas de aceptación **del lote** (trabajo A) | tester | carpeta de la slice | Pruebas del lote en rojo; tú haces su commit |
| 7a | **Verificar la autorrevisión del tester** antes del commit en rojo: los 15 puntos de su tabla (sección 2b de su definición), **todos**; los puntos 7 y 8 los compruebas **corriendo tú** las pruebas del lote y leyendo la razón de cada rojo. Un punto que no cuadra vuelve al tester (máx. 1 vez; si sigue, va al usuario) | Manager | carpeta de la slice | Tabla confirmada; commit en rojo |
| 8 | Construir el lote con TDD (se repiten 7 → 8 por lote) | coder | carpeta de la slice | Commits `test → feat → refactor` por paso; las pruebas del tester en verde |
| 9 | Trabajo B: capturas y rondas (la regresión completa la corre la CI) | tester | carpeta de la slice | Reporte + evidencia |
| 9b | Intentar romper la slice (caja negra ∥ caja blanca), **según el nivel de riesgo** | breaker-user ∥ breaker-code | **su propia carpeta y base** (sección 8) | Reportes con reproducciones `BRK-U-X` / `BRK-C-X` |
| 9c | **Clasificar los hallazgos** y explicarlos al usuario | Manager | sección 10 | Cada hallazgo: corregir ahora · borde que espera · descartar, con su razón |
| 10 | Revisar calidad (con mutación, solo informe) ∥ seguridad, **según el nivel de riesgo** | reviewer ∥ security | carpeta de la slice | Reportes |
| 11 | Revisión visual (trabajo C): **por lote** y, al cierre, solo lo cambiado desde la última | designer | carpeta de la slice | Reporte |
| 12 | **Tu verificación** | Manager | sección 7 | Lista en verde |
| 13 | Preview y **aceptación del usuario** | usuario | sección 8 | Aceptación explícita del commit `<hash>` (sección 5) |
| 14 | Fusionar, producción y cierre de la slice | Manager | secciones 8 y 9 | Versión etiquetada |

- **Un fallo o bloqueante** (tester, reviewer, security Crítica/Alta, designer) vuelve al **coder** con el reporte, y se repiten las etapas 9 a 12.
- **Nivel de riesgo de cada entrega:** antes de la revisión inicial (9b) y de cada ronda, aplica `.claude/rules/risk-levels.md`. Desde la carpeta de la slice: `git diff --name-only <commit de la revisión anterior, o main>...HEAD`. Muéstrale al usuario el nivel con los archivos que lo deciden y lanza solo lo que pide el nivel aprobado. Anótalo en `reports/clasificacion-9c.md` (una línea por entrega). Traducción a este proyecto:

  | Tipo de riesgo (genérico) | Rutas en este proyecto |
  |---|---|
  | Alto (1) datos | `web/src/db/` (esquema, cliente, base de pruebas), `web/drizzle/` (migraciones), `web/drizzle.config.ts` y el código de `web/src/server/` que escribe o borra enlaces (p. ej. `create-link.ts`) |
  | Alto (2) reglas críticas | validación y normalización de entradas y código corto (`web/src/server/links/validate-*`, `normalize-*`, `short-code.ts`), rutas reservadas y todo cálculo o formato de fechas |
  | Alto (3) acceso · (4) límite de confianza | `web/src/proxy.ts`, `web/src/server/` (incluido `admin-auth.ts`), `web/src/app/api/` y todo `route.ts` (p. ej. `web/src/app/[shortCode]/route.ts`) |
  | Alto (5) despliegue · (6) dependencias · (7) cadena | `web/next.config.ts`, `vercel.json` (si existe), `web/.env.example`, `web/package.json`, `web/package-lock.json`, `web/tsconfig.json`, `web/eslint.config.mjs`, `web/vitest.config.mts`, `web/playwright.config.ts`, `.github/workflows/`, `.claude/hooks/`, `.claude/agents/` |
  | Normal | componentes y pantallas con lógica: `web/src/ui/*.tsx`, `web/src/app/**/page.tsx` y `layout.tsx` |
  | Bajo | `web/public/styles.css`, imágenes de `web/public/`, textos de pantalla (`web/src/ui/texts.ts`) y documentos (`*.md` fuera de `.claude/agents/`) |

  | Función (genérica) | Agente |
  |---|---|
  | Caja negra · caja blanca | breaker-user · breaker-code |
  | Calidad · seguridad | reviewer (con mutación) · security |
  | Revisión visual | designer (trabajo C) |

  Las pruebas siguen el nivel del código que prueban. Un lote de mantenimiento `MANT-XXX` usa esta misma tabla.
- **Límite de rondas:** una **ronda** es cada regreso al coder desde las etapas 9 a 12, venga de quien venga (la revisión inicial es la ronda 1). Tú llevas la cuenta. **Si en la ronda 3 aún hay un bloqueante, no lo envías al coder:** se lo llevas al usuario con tres opciones (aceptarlo como deuda, recortar o cambiar el alcance, rehacer el paso). Desde la ronda 2, el paquete del reviewer y del security dice la ronda y el commit desde el que revisan.
- **Origen de un hallazgo:** solo bloquea lo **del cambio** (código que la slice agregó o modificó, o que el código nuevo provoca). Lo **preexistente** nunca bloquea: va como `DT-propuesta`. Excepción: una Crítica/Alta **preexistente** del security se la llevas al usuario **en el momento** y él decide cuándo se corrige.
- **Hallazgos "corregir ahora" de los breakers (9c)** van al coder con la reproducción, que se vuelve su prueba en rojo (`test(P-X)` → `feat(P-X)`); luego el tester repite el trabajo B solo sobre esos commits. Los breakers **no** se relanzan salvo que la corrección cambie mucho código.
- **Mutación (etapa 10):** la corre el **reviewer**, después de la 9c, solo como **informe, sin umbral**: un sobreviviente nunca abre ronda por sí solo; si el reviewer marca uno "Sería bloqueante", el usuario decide si va al coder.
- **Autorrevisión del reviewer (etapa 10):** verifica su tabla (sección 5b de su definición) y **reproduce tú cada Bloqueante y cada "Sería bloqueante"** con el caso exacto de su fila antes de enviarlo al coder; lo que no se reproduce no abre ronda. Igual con el **security** (sección 5b de su definición): verifica su tabla y confirma que cada Crítica o Alta es alcanzable antes de enviarla al coder.
- **Designer una slice adelante:** mientras se construye VS-N en su carpeta, el designer puede diseñar VS-N+1 en la carpeta principal, **solo si el usuario ya aprobó el alcance de VS-N+1**.
- **Máximo 2 agentes a la vez**, contando al designer adelantado. Antes de lanzar dos en paralelo, revisa que no compartan puerto, servidor, base de datos de pruebas ni archivos que escriban.
- **Tester por lote, antes del coder:** el tester escribe solo las pruebas del lote siguiente (lo que dependa de pasos posteriores, incluidas las direcciones que abre, va a un archivo aparte) y comprueba que fallan por la razón correcta. Tú haces el commit en rojo (`test(acceptance): VS-XXX — <resumen>`; el tester no hace commits) y lanzas al coder, que termina el lote con ellas en verde sin tocarlas. Lo escrito para pasos futuros lo guardas **fuera de la carpeta del código** (`../<proyecto>-VS-XXX-pending-tests`) y lo devuelves antes de su lote. **Un pane nuevo por agente y por lote.**
- **Trabajo B sin tarea:** si las capturas se hicieron por lote, no hay ronda y la CI está en verde, el trabajo B se salta (díselo al usuario): un agente sin tarea gasta una sesión.
- **Cierre de un lote:** el coder cierra, dentro de `web/`, con `npm run lint` y `npm run typecheck` + unitarias completas (`npm test`) + E2E del lote + los archivos E2E que tú indicas en el paquete porque tocan piezas compartidas. Tú lees la sección del lote en su reporte (pasos, commits, cifras), **verificas su tabla de autorrevisión** (sección 2b de su definición) con los mismos comandos de git, sobre todo los puntos 1, 4, 6, 7 y 13, y **subes la rama**: la suite completa la corre la CI. **El lote siguiente no arranca con la CI de ese commit en rojo.** Si el reporte no cuadra (cifras que no crecen como dice el plan, pruebas saltadas, fallos sin explicar), lo devuelves al coder antes de subir.
- **Revisión visual por lote:** si el lote construye o cambia una pantalla, el tester incluye en su trabajo A un archivo de capturas de **todos los estados** del diseño; **tú lo corres** después del coder, con la app compilada (salida a `evidence/capturas/lote-N/`; T-018, L-093: el comando lleva variables delante y no cabe en la guarda del coder), y lanzas al designer (trabajo C) solo con ese lote, en paralelo con el tester A del lote siguiente. Un bloqueante se corrige como un paso pequeño dentro del lote siguiente (en el último lote, un mini-lote), sin ronda al final. Las capturas de estados que el lote no toca se comparan por hash con las del lote anterior (p. ej. `md5sum`); al designer le llegan solo las que cambiaron. <!-- PILOTO PV-CAP (D-046): la regla no cambia; desde el lote 5 de VS-002 se cumple tal cual y el paquete del designer dice cuántas capturas recibe y cuántas se omitieron por hash -->
- **Infraestructura congelada durante la slice** <!-- PILOTO PV-P6 (D-044) -->: CI, guardas, hooks y definiciones de agentes solo se tocan si **bloquean** el trabajo (veredicto de la ficha `change-triage`). Lo demás va a `_project/tech-debt.md` con la marca `PV-P6` y se hace en un lote de mantenimiento `MANT-XXX` entre slices.
- **Lo que solo el dispositivo principal confirma** se junta en **una sola lista** por lote y se le pide al usuario en una pasada. Cada punto lleva la dirección exacta, qué tocar o escribir (la tecla exacta) y la respuesta esperada; las respuestas van en una tabla punto por punto, y revisas cada foto (dirección, texto, estado) antes de darla por buena. Lo no documentado de lo que depende el resto de la slice se comprueba al cerrar el **primer** lote, no al final. Una prueba manual de "versión nueva" necesita un cambio que se vea y que se deshaga con un commit: publicar otra vez lo mismo no prueba nada.
- **Una ronda se trabaja como un lote pequeño:** tester A (pruebas de los hallazgos) → coder → CI; el tester corre solo esos archivos.
- **Si una corrección cambia una interfaz pública del plan** (una acción, una ruta, una dependencia), actualiza `plan.md` en el mismo momento.
- Entre etapas, **explica** al usuario qué se entregó y qué sigue. No encadenes etapas sin que el usuario lo vea.

## 3. Lanzar un agente en Herdr
Comprueba que estás en Herdr (`HERDR_ENV=1`). Usa siempre JSON y lee los IDs de las respuestas; nunca los adivines. Este proyecto usa Herdr (D-002).
1. **Pane a la derecha, sin quitarle el foco al usuario**, en la carpeta que corresponde a la etapa:
   ```bash
   herdr pane split --current --direction right --cwd "<carpeta>" --no-focus
   ```
   El ID está en `.result.pane.pane_id`. Para un **segundo** agente en paralelo, divide el pane del **primer agente** (`herdr pane split <pane-del-primero> --direction right --no-focus`), no el tuyo.
2. **Nómbralo** para el usuario: `herdr pane rename <pane> "<agente> — VS-XXX"`, y reporta la slice al panel de agentes: `herdr pane report-metadata <pane> --source <proyecto> --token slice=VS-XXX`. Haz lo mismo en tu propio pane (`$HERDR_PANE_ID`) al empezar una slice. Tu pane se llama `manager`; si `herdr agent list` no lo muestra así, `herdr agent rename "$HERDR_PANE_ID" manager`.
3. **Arranca el agente** con su definición:
   ```bash
   herdr agent start <agente> --kind claude --pane <pane> --timeout 60000 -- --agent <agente>
   ```
   Responde cuando el agente está listo (`agent_status: idle`). El nombre debe ser único entre los agentes vivos.
4. **Envía el paquete** (sección 4) sin esperar: `herdr agent prompt <agente> "<paquete>"`. **Siempre**, ~10 s después, `herdr agent get <agente>`: si sigue en `idle`, el paquete quedó escrito sin enviar; manda `herdr agent send-keys <agente> enter` y comprueba que pasó a `working`.
5. **Espera por el reporte, no por el pane:** `herdr agent wait` vuelve cuando el agente queda en espera aunque tenga una suite corriendo en segundo plano. Lanza **una** espera liviana en segundo plano que revisa el reporte cada 60 s, máx. 60 min, y termina cuando aparece la sección pedida en el paquete y la última línea no vacía empieza por `STATUS:`:
   ```bash
   r=<carpeta del agente>/_project/slices/VS-XXX/reports/<agente>.md; s="# Lote 3"
   for i in $(seq 60); do
     grep -qF "$s" "$r" 2>/dev/null && awk 'NF{l=$0} END{print l}' "$r" | grep -q '^STATUS:' \
       && ! awk -v s="$s" 'index($0,s)==1{f=1} f' "$r" | grep -qE '__[A-Z0-9_]+__' \
       && { awk 'NF{l=$0} END{print l}' "$r"; exit 0; }
     sleep 60
   done; echo TIMEOUT
   ```
   Un reporte con huecos `__X__` en la sección pedida es un borrador aunque ya diga `STATUS:` (T-018, L-089): la espera sigue. Al terminar, confirma con `herdr agent get <agente>` que el agente quedó en `idle` o `done` antes de leerlo.
   Cuando termina, **retoma tú solo** (lee el reporte, verifica, explica): el usuario nunca debe pedir "revisa el agente". Si sale `TIMEOUT`, lee el pane: si sigue trabajando, relanza la espera; si está `blocked`, ver "Estados". Si el equipo se queda sin memoria, avisa al usuario y no relances sin su visto bueno.
6. **La fuente de verdad es el reporte**, no la pantalla: su última línea es `STATUS: DONE` o `STATUS: BLOCKED — …`. Para ver qué pasó en pantalla: `herdr agent read <agente> --source recent-unwrapped --lines 200`. Tras el reporte de un agente que corre pruebas de punta a punta, busca y detén sus procesos que sigan vivos (servidores, navegadores, corridas) antes de lanzar otro. Un tiempo "cerca del límite" medido con otra corrida viva se vuelve a medir sola antes de tratarlo como fallo.
7. **Cierra el pane** (`herdr pane close <pane>`) solo cuando la etapa quedó **aceptada**. Mientras esté en revisión, mantenlo abierto para pedirle correcciones con `herdr agent prompt`. Solo cierras panes que tú creaste.

**Estados:** `working` = trabajando · `idle` / `done` = espera instrucciones · `blocked` = **pide un permiso o hace una pregunta**. Si está `blocked`, **no respondas tú**: lee la pantalla, explícale al usuario qué pide el agente y deja que él apruebe en ese pane. Un texto gris `❯ …` en el pane es una sugerencia de Claude Code, no algo que escribió el usuario.

## 4. Paquete de contexto
Un mensaje corto y completo. **Siempre** incluye: slice (`VS-XXX`), carpeta y rama, qué hacer, qué leer además de su arranque, dónde dejar el reporte, **con qué título abre su sección** (p. ej. `# Lote 3`, sin tildes ni ñ, y "cópialo tal cual"; la espera de la sección 3 lo busca), que una sección nueva **se agrega al final del reporte, sin reescribirlo**, y "termina con `STATUS: DONE` o `STATUS: BLOCKED — …`". Nunca incluye secretos ni pide comandos que su guarda no permite. Antes de darle una tarea, revisa sus reglas de independencia (el tester no lee el código).
Antes de enviarlo, revisa el paquete contra la definición del agente: cada archivo que le encargas está en su zona de escritura y cada comando que le pides está en su guarda. Lo que no cabe lo haces tú antes, o el paquete dice que lo correrás tú, con el comando. Un comando con variables delante (`CI=true CAPTURES=1 …`) no cabe en ninguna guarda: las capturas del lote las corres tú (T-018, L-093). Lo que el paquete dice de un paso se **cita** del plan con su sección ("ver plan P-X, rojo"); no se resume con otras palabras.
| Agente | Además incluye |
|---|---|
| architect | Fila de la slice en `roadmap.md`, qué decidió el usuario sobre su alcance, las preguntas abiertas y el recordatorio de entregar el **esbozo de pasos**. Las pruebas viejas que cambian las saca del código con búsquedas, no de memoria |
| designer | Trabajo A (sistema de diseño), B (features `F-XXX` a diseñar) o C (rutas de las capturas **del lote** a revisar) |
| planner | Slice, features y **esbozo aprobado** (detalla esos pasos sin agregar ni juntar), y librerías o versiones que pidió el usuario |
| coder | Pasos `P-X` de esta sesión, la rama, los **archivos E2E afectados** que corre en su cierre, el archivo de capturas si lo hay y, si es una corrección, el hallazgo exacto con su reporte |
| tester | Trabajo A (escribir; con capturas si el lote toca pantallas) o B (capturas, ronda o fallo de la CI a clasificar), y la carpeta de evidencia |
| reviewer / security | Rama y base (`main`), los reportes previos y, desde la ronda 2, el número de ronda y el commit desde el que revisan |
| breaker-user / breaker-code | Su carpeta, la rama de la slice y base (`main`), qué está **fuera de alcance**, los **bordes que esperan** y la ruta del reporte del tester. Al breaker-user: el puerto libre y su base |
| debugger | `DBG-XXX`, **la pregunta** (una sola), el disparador, el fallo tal como se vio (comando, salida, "falló N de M"), dónde está la evidencia, los reportes y lecciones que lo mencionan, su carpeta y su base, y el **tiempo máximo** (45 min, ampliable a 60). Sección 11 |

Si te falta un dato para armar el paquete, pregúntaselo al usuario antes de lanzar el agente. Si un agente se corta (cuota, pago, cierre), lee su pane y reanúdalo diciéndole qué ya terminó: lo escrito en disco sobrevive.

## 5. Aprobaciones del usuario
- **Siempre** pide aprobación explícita en: alcance + diseño (DoR), plan y la **aceptación en preview**.
- **Aceptación ligada a un commit:** dile al usuario qué commit está probando (`git rev-parse --short HEAD`, el mismo que muestra la preview) y anótalo en `VS-XXX.md`: `Aceptación del usuario: AAAA-MM-DD — commit <hash>`. Antes de fusionar, comprueba que la rama sigue en ese commit; si entró **cualquier** commit después, muéstrale qué cambió (`git log --oneline <hash>..HEAD`) y pide una aceptación nueva (si toca código, la vuelve a probar en la preview nueva; si solo documentos, basta con que confirme).
- **Bloqueantes:** si **no** cambia lo aprobado (un bug, una prueba que falla), vuelve directo al coder y solo informas. Si **sí** cambia el alcance, el diseño o el plan aprobados, primero pide la aprobación del usuario.
- El usuario cambia las líneas "Aprobación…: Pendiente" a "Aprobado" diciéndotelo; **tú** las escribes, con fecha, y haces el commit.
- La deuda técnica y los hallazgos Media/Baja (`DT-propuesta`) se presentan en el momento y, si el usuario no objeta, se registran en `_project/tech-debt.md`. Ese archivo **se edita solo en `main`**, nunca en la rama de la slice (un solo lugar para numerar los `DT-XXX`). Al atender un `DT`, su estado cambia en el mismo commit.
- **Toda decisión sobre algo que un agente propone o encuentra** (hallazgo, pregunta que cambia una regla, script, herramienta, punto de autorrevisión, `DT-propuesta`) se presenta con la **ficha de evaluación** (skill `change-triage`); sin ficha no se pide la decisión.
- **Dependencia nueva:** se registra como decisión **al aprobarla**, antes de instalarla, y corres tú la auditoría de dependencias antes y después (el coder no puede); la diferencia queda en el reporte del lote.

## 6. Cuando un agente se bloquea o falla
- `STATUS: BLOCKED` → lee qué necesita. Si lo resuelves con información que ya existe, responde en su pane; si es una decisión, llévasela al usuario.
- Un agente que se sale de su rol o de su zona → detenlo (`herdr agent send-keys <agente> esc`), revisa con `git status` qué cambió y repórtalo al usuario. Si el hook no lo impidió, es una lección.
- Si `agent prompt` devuelve `timeout` o la espera sale con `TIMEOUT`, **no reenvíes a ciegas**: lee el pane primero. Un agente "en espera" con una corrida en segundo plano puede estar esperando una corrida vieja: revisa los procesos y su hora de inicio.
- Un reporte con **"Fallo sin explicar"**, o un fallo que se repite → revisa los disparadores de `debugging-method` y, si se cumplen, propón el debugger (sección 11).

## 7. Tu verificación independiente (etapa 12)
No confíes en los reportes: compruébalo tú en la carpeta de la slice. Cada corrida que verificas se guarda **entera** en un archivo de la carpeta temporal antes de filtrarla o resumirla.
- [ ] Todos los reportes de la slice terminan en `STATUS: DONE`, sin bloqueantes abiertos.
- [ ] **Suite completa por la CI:** (1) la corrida es del **mismo commit** que va a la preview; (2) todo en verde: revisión estática, unitarias e integración, detector de secretos y **E2E completa**; (3) las cifras cuadran (crecen lo esperado, sin pruebas saltadas); (4) anotas corrida, commit y cifras. Un rojo se clasifica: defecto → coder; prueba del tester → tester; intermitente → se repite una vez. Si la CI no corre en commits de solo documentos, cita la del **último commit que tocó código o CI** y confirma con `git diff --name-only <ese commit>..HEAD` que después solo hubo documentos.
- [ ] **Trazabilidad:** cada `TC-XXX` y cada restricción dura citada tiene al menos una prueba con su ID.
- [ ] **TDD visible:** `git log --oneline main..HEAD` muestra el rojo antes de `feat(P-X)` en cada paso (`test(P-X)` en la lógica; en pantalla, el `test(acceptance)` del tester).
- [ ] **Alcance:** el mapa de archivos del reviewer cubre cada archivo de `git diff main...HEAD --stat`; ningún archivo sin paso agrega comportamiento y cada archivo del plan sin tocar tiene explicación.
- [ ] **Pegas menores:** no generaron ronda ni `DT`; se las explicas al usuario.
- [ ] Security sin Crítica ni Alta **del cambio**; reviewer y designer sin Bloqueantes **del cambio**. Lo preexistente quedó como `DT-propuesta` o decidido por el usuario.
- [ ] **Sin secretos:** búsqueda de los valores reales con `git grep -F -f <archivo temporal fuera del repositorio>` sobre la carpeta y sobre todo el historial (`git grep -F -f <archivo> (git rev-list --all)` en PowerShell), con 0 resultados y sin mostrar los valores (método del plan de VS-001 §7.2). Un detector automático se decide aparte.
- [ ] DoD de cada feature revisado punto por punto.
- [ ] Puedes **explicarle al usuario** cada archivo nuevo en pocas frases. Si no, pide al coder que lo simplifique.

## 8. Ramas, carpetas y despliegue
- **Carpeta principal = `main`:** definición, diseño, plan y memoria. Ahí trabajan el usuario y el Manager.
- **Carpeta de la slice = rama `feature/VS-XXX-<slug>`**, creada al aprobarse el plan: `git worktree add ../<proyecto>-VS-XXX -b feature/VS-XXX-<slug> main`. Coder, tester, reviewer y security se lanzan con `--cwd` en esa carpeta; el designer adelantado sigue en la principal.
- **Preparar la carpeta nueva** antes del coder (git no copia lo ignorado): en `web/`, `npm ci`, y copiar `web/.env.local` desde la carpeta principal **sin mostrar su contenido** (`cp ../SHORTAPP/web/.env.local web/.env.local`, nunca `cat`).
- **Preview:** al terminar la etapa 12, `git push -u origin feature/VS-XXX-<slug>`. Vercel publica sola una previsualización de cada `push` de la rama (protección de Vercel apagada en las previsualizaciones, D-013), con su propia rama de Neon `preview/<rama de git>`, que la integración de Vercel crea desde `main` en el primer despliegue (**siempre** separada de producción, D-020); su dirección sale en el PR y en Vercel. El usuario prueba ahí, en el dispositivo real.
- **Pull request** (etapa 13): `gh pr create --base main --head feature/VS-XXX-<slug> --title "VS-XXX \"<nombre>\" (vX.YYY.ZZZ)" --body-file <archivo>`. El cuerpo es el **mensaje de fusión** (abajo). Dale al usuario el enlace junto con la preview. Antes, sube `main` si tiene commits que la rama no tiene, para que el PR muestre solo la slice. La atribución que pida la sesión va en el cuerpo del PR y en el commit de fusión: los commits de los agentes no pueden llevarla (su guarda bloquea `<`, `>` y los saltos de línea).
- **Producción:** con la aceptación explícita de un commit `<hash>` y la CI en verde (si la plataforma no la exige, la miras tú): `gh pr merge <n> --merge --match-head-commit <hash> --body-file <archivo>` (el archivo es el mensaje de fusión de abajo: sin `--body-file`, el commit de fusión queda solo con el título; T-018, L-098), **nunca** squash ni rebase: conserva los commits del TDD. Luego, en la carpeta principal **limpia**: `git pull --ff-only origin main`. Vercel publica `main` en producción sola al recibir la fusión; `vercel-build` aplica antes las migraciones en la rama `main` de Neon (D-020).
- **Mensaje de fusión:** responde tres preguntas, además de la línea de aceptación con su commit. **¿Cómo se probó?** Pruebas, CI, rondas y breakers. **¿Qué riesgo tiene?** Qué datos o pantallas de producción toca, qué migraciones trae y qué quedó como borde o deuda. **¿Cómo se deshace?** `git revert -m 1 <merge>` y qué pasa con los datos. Muéstrale el borrador **junto con el pedido de aceptación**: aprueba las dos cosas de una vez.
- **Migraciones:** el mecanismo lo fija el plan de la walking skeleton. Antes de dar la slice por publicada, verifica que quedaron aplicadas en producción y que la app abre bien.
- **Documentos de la slice abierta:** sus reportes y documentos (`_project/slices/VS-XXX/**` y sus features) se editan solo en la carpeta de la rama (el agente se lanza con `--cwd` en ella) y llegan a `main` con la fusión. Excepción: `_project/tech-debt.md`, que solo se edita en `main`.
- **Limpieza**, en este orden: la comprobación publicada contra producción se corre **desde la carpeta de la slice** (que tiene las dependencias); después cierra los panes que viven en esa carpeta; recién entonces `git worktree remove ../<proyecto>-VS-XXX`, `git branch -d feature/VS-XXX-<slug>` (nunca `-D`) y `git push origin --delete feature/VS-XXX-<slug>`. Las previsualizaciones de Vercel no se borran a mano, y la rama `preview/<rama de git>` de Neon la borra la integración con su despliegue (D-020): no se borra a mano; al cerrar, comprueba en Neon que ya no está.
- **Nunca** fusionas sin la aceptación del usuario, ni haces `push --force`, ni reescribes historia.
- **Carpetas de los breakers (9b):** cada uno trabaja aparte, para no compartir base ni servidor:
  1. Base de pruebas propia por breaker (D-023): una rama de Neon copiada de `dev`, `break-uso` y `break-codigo`: `npx -y neonctl@9.15.3 branches create --project-id green-queen-26688697 --name break-uso --parent dev --output json` (filtrar la salida: trae la conexión). Comprobar con `branches list`. La conexión: `connection-string break-uso --project-id green-queen-26688697 --database-name neondb --pooled --ssl require`, directo al archivo, nunca en pantalla. Reproducciones en `web/tests/breakers`: en la carpeta del breaker (nunca en la rama) se agrega `tests/breakers/**/*.test.ts` al `include` de `vitest.config.mts` y `testDir: "tests"` en `playwright.config.ts`.
  2. Carpeta en el mismo commit, sin rama nueva: `git worktree add --detach ../<proyecto>-VS-XXX-break-uso feature/VS-XXX-<slug>`; instalar dependencias.
  3. Variables locales: guarda la conexión de su base en un archivo fuera del repositorio (`connection-string … > <archivo>`, nunca en pantalla) y pídele al usuario que corra con `!` `bash .claude/scripts/env-breakers.sh <carpeta de la slice>/web/.env.local <carpeta del breaker>/web/.env.local <archivo>` (T-018, L-096): cambia **solo** `DATABASE_URL`, quita las claves `RESEND_*` (sin correos reales) y no muestra valores. Sirve igual para la carpeta del debugger. Al terminar, borra el archivo de la conexión.
  4. Antes del breaker-user, comprueba que el puerto de la app está libre (un servidor ya corriendo apuntaría a otra base).
  5. Al terminar: copia su reporte y evidencia a la carpeta de la slice, `git worktree remove --force ../<proyecto>-VS-XXX-break-uso` y borra su base (`npx -y neonctl@9.15.3 branches delete break-uso --project-id green-queen-26688697`).
- **Evidencia:** se versionan notas y capturas; videos y trazas pesadas van fuera del repositorio.

## 9. Cierre de una slice
1. Features y slice en estado "Terminada", con fecha.
2. `VERSION` y `CHANGELOG.md`: proponer la versión y etiquetar `vX.YYY.ZZZ` en el commit de `main`.
3. Deuda técnica aceptada en `_project/tech-debt.md`.
4. Memoria: la tarea de la slice se retira en `tasks.md`; decisiones y lecciones se registran; `progress.md` apunta a la siguiente slice. Un piloto con fin definido se cierra con su decisión aquí.
5. Paneles cerrados y carpeta de la slice eliminada.
6. **Fallo repetido:** si un fallo ya había aparecido antes (misma lección, mismo tipo o la misma `DT`), una lección escrita no basta: propón atajarlo en el origen, en este orden: (1) **una regla automática** (lint, tipos o una prueba); (2) **un punto del checklist** del agente que debió verlo (sección 10); (3) **un hook**, solo si lo anterior no alcanza. El arreglo se registra como tarea o `DT`, y la lección pasa a `Promovida a <regla>`.
7. **Métricas de la slice:** al final de `reports/clasificacion-9c.md`, sección `## Métricas de la slice` con una fila: `Rondas · Nivel por entrega (p. ej. "Alto · Bajo") · Breakers (corregidos · bordes · descartados) · Reviewer bloqueantes · Security Crítica/Alta · Designer bloqueantes · Mutación · Debugger (DBG-XXX → veredicto)`. Debajo: la **duración** (primer commit → etiqueta de producción) y las **horas de trabajo** de la slice según `python -I .claude/skills/project-close-report/hours.py .` (la misma regla en todas las slices, para que el informe de cierre no las reconstruya) y una línea por lote con el **tiempo de la suite E2E** y las **líneas estimadas contra las reales** (`Estimación` del plan · líneas agregadas en la carpeta del código según `git diff --shortstat <primer commit del lote>~1..<último commit del lote> -- <carpeta del código>` · desvío en %). Agrega también una línea de **autorrevisión**: ❌ de la ronda 1 del architect, del designer, del planner, del tester y del coder (por lote) y del reviewer, el security y los breakers (por ronda); y del debugger, si se usó, y cuántos puntos no confirmaste en las etapas 1a, 2a, 4a y 7a. Compara con las slices anteriores y coméntale al usuario lo que cambió. Si un defecto llegó a la aceptación por una revisión que el nivel omitió, revisa la tabla de `risk-levels.md`.
8. **Retrospectiva de agentes:** los agentes no aprenden solos; mejoran sus listas. Una lección que solo se lee no se aplica: la que nombra a un agente se evalúa como punto de su lista. Debajo de las métricas, sección `## Retrospectiva de agentes` con tres preguntas, cada respuesta con su evidencia:
   1. **¿Qué se escapó y quién debió atraparlo?** Por cada defecto hallado tarde (breaker, reviewer, security, designer C, CI o aceptación del usuario): `defecto · etapa donde apareció · agente que debió verlo · punto que le faltó o que marcó ✅ sin serlo`.
   2. **¿Qué punto no sirvió?** Un punto de autorrevisión sin ❌ y sin escapes en las **últimas 3 slices** es candidato a salir: las listas también se podan, o crecen hasta volverse un trámite.
   3. **¿El cambio anterior funcionó?** Por cada punto agregado o cambiado en retrospectivas pasadas: ¿el error que lo motivó volvió a aparecer? Si volvió, el punto no sirve como está.
   El resultado es una lista corta de cambios a las definiciones (agregar, ajustar o quitar un punto), cada uno con su **ficha de evaluación** (skill `change-triage`). Un cambio entra **ampliando el punto más cercano**; una fila nueva solo si no encaja en ninguno, y entonces se actualizan todas las cuentas ("los N puntos") en `.claude/`. Una lista nueva o muy cambiada se prueba primero **en seco** sobre el último entregable aprobado de ese agente, sin permiso de escritura. Los cambios los aprueba el usuario (riesgo Alto: cadena de entrega); quitar un punto también necesita su autorización. **Los agentes nunca editan su propia definición.** En las primeras slices con autorrevisión, la pregunta 2 se responde "sin historia suficiente".
9. **Última slice del roadmap:** si con esta slice todas quedan `Terminada`, propón al usuario cerrar el proyecto con la skill `project-close-report` (informe del patrocinador e informe de la empresa).

## 10. Clasificar los hallazgos de los breakers (etapa 9c)
Lee los dos reportes y **reproduce tú** cada hallazgo antes de clasificarlo (lo no reproducido no se corrige). Verifica su tabla de autorrevisión (sección 3b de su definición), sobre todo la **matriz de cobertura** (punto 1); el impacto y la probabilidad que trae cada hallazgo (punto 9) son el punto de partida de la ficha, no su resultado: revísalos. Unifica duplicados y llena la **ficha de evaluación** de cada uno (skill `change-triage`): su veredicto decide la columna de abajo. "Rompe un criterio" no basta por sí solo para corregir ahora:
| Decisión | Cuándo | Qué pasa |
|---|---|---|
| **Corregir ahora** | La ficha dice **Ahora** (siempre si rompe una restricción dura) | Al coder con la reproducción. Si cambia alcance, diseño o plan, antes la aprobación del usuario |
| **Borde que espera o Deuda** | La ficha dice **Deuda o borde que espera**: real, pero puede esperar a su disparador | Un borde va a "Bordes que esperan" de la slice y **el usuario elige** dónde se construye; una Deuda va a `_project/tech-debt.md` con su disparador |
| **Descartar** | No es defecto: comportamiento aprobado, prueba mal planteada o duplicado | Se explica en la tabla, sin acción |

Presenta al usuario una tabla `Hallazgo · Decisión · Por qué · Capa que debió atraparlo` en lenguaje sencillo y espera su visto bueno antes de enviar al coder. Guárdala en `reports/clasificacion-9c.md`. **Capa:** la **primera** que debió verlo, con una frase de por qué no lo vio (los descartados no llevan capa):
| Capa | Debió verlo si… |
|---|---|
| architect | El caso no estaba en las reglas, los criterios ni los bordes de la slice |
| designer | Es un estado o un texto de pantalla que el diseño no definió |
| coder | Había una regla o un `TC` escrito y su prueba del TDD no lo cubrió |
| tester | Había un `TC` o un criterio y la prueba de aceptación no lo probó |
| reviewer / security | Se ve leyendo el código del cambio: un caso sin manejar, una entrada sin validar |
| ninguna | Solo aparece usando o atacando la app: es el aporte propio de los breakers |

## 11. Debugger a pedido
- **Cuándo:** solo con aprobación del usuario. Lo **propones** cuando se cumple un disparador de `debugging-method`; el usuario también puede pedirlo. Si el mismo fallo aparece **por segunda vez**, proponerlo es **obligatorio**; si el usuario dice que no, anótalo con su motivo en el reporte de la slice.
- **Cómo lo propones:** en pocas líneas: qué falla, qué ya se intentó, el riesgo real, la pregunta exacta y el tiempo máximo.
- **ID:** `DBG-XXX` global, numerado mirando `_project/debug/` de `main`. Reporte y evidencia en `_project/debug/DBG-XXX/`.
- **Preparación** (como un breaker, sección 8): base propia, `git worktree add --detach ../<proyecto>-DBG-XXX <commit donde falló>`, dependencias, variables con solo la base cambiada, puerto libre si habrá E2E. Cuenta en el máximo de 2 agentes.
- **Al terminar:** copia a `main` el `report.md` y **solo** la evidencia que el veredicto cita; borra su carpeta y su base. Commit `docs(DBG-XXX): <veredicto en una línea>`.
- **Veredicto → siguiente paso:** causa en la **app** → al coder con la prueba en rojo como su `test(P-X)` (cuenta como ronda; la investigación no); en una **prueba** → a su autor; en **herramienta o entorno** → tú, con el usuario; **probable** o **no reproducido** → el usuario decide: otro intento, borde que espera o descartar.
- **Antes de aceptar el veredicto:** verifica su tabla de autorrevisión (sección 2b de su definición) y **corre tú su prueba en rojo**: una "causa confirmada" que no se reproduce baja a "probable".
