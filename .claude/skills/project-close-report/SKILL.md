---
name: project-close-report
description: Project close for the main session (the Manager) — when the roadmap is complete and the user ends the project, build and publish two HTML reports: the sponsor report (stakeholder-report.html, only the app: what it does, known limitations in plain words, what it does not cover yet, the sponsor's pending decisions and next steps; no method, no hours) and the company report (final-report.html, complete: what was done, hours per slice from the commits, quality, technical debt, waiting edges, lessons and next steps). Includes the separation rule, the source of every section, the hours script and the final checklist. Only for the main session.
---

# Cierre del proyecto: informe del patrocinador e informe de la empresa

> **Solo la usa el Manager.** Si el proyecto ya cerró una vez, se parte de los dos HTML publicados entonces y se reemplazan los datos.

## 1. Cuándo se ejecuta
- **Al terminar la última slice del roadmap** (todas `Terminada` en `roadmap.md`), el Manager **propone** cerrar el proyecto con esta skill (paso 9 de "Cierre de una slice" del `orchestrator-playbook`).
- **Cuando el usuario lo pide** ("finalicemos el proyecto", "cierre del proyecto", "informe final").
- **Otra vez** si el proyecto se reabre y se vuelve a cerrar (p. ej. tras un lote de mantenimiento): se republican las **mismas** páginas con los datos nuevos; no se crean páginas nuevas.
- Va **antes** del protocolo de cierre de sesión de `AGENTS.md` §4, que hace el commit de los dos archivos.

**Precondiciones** (si falla una, se dice y se consulta, no se sigue): ninguna slice ni lote abierto; `main` limpio; la última CI de `main` en verde; producción con la versión del `CHANGELOG.md`.

## 2. Los dos informes
| | Informe del patrocinador | Informe de la empresa |
|---|---|---|
| Archivo | `_project/stakeholder-report.html` | `_project/final-report.html` |
| Para quién | El patrocinador: **no conoce el método** | La empresa: el equipo que construye con el método |
| Pregunta que responde | ¿Qué tengo, qué le falta y qué debo decidir? | ¿Qué se hizo, cuánto costó, con qué calidad y qué queda? |
| Secciones | 1 Resumen (qué es, estado, una línea de respaldo, cómo se usa) · 2 Qué hace la app (una tarjeta por función entregada y sus reglas) · 3 Limitaciones conocidas · 4 Lo que aún no cubre · 5 Decisiones que esperan al patrocinador · 6 Siguientes pasos | 1 Resumen · 2 Lo realizado por slice · 3 Tiempo invertido · 4 Calidad · 5 Lo que queda pendiente · 6 Lo aprendido · 7 Siguientes pasos |

Cada página usa los colores del sistema de diseño del proyecto (`_project/design-system.md`) y se lee bien en el ancho del dispositivo principal.

## 3. Regla de separación
| Tema | Patrocinador | Empresa |
|---|---|---|
| Qué hace la app, sus reglas, versión y dirección | ✅ | ✅ |
| Fechas de entrega y periodo del proyecto | ✅ | ✅ |
| Horas, bloques, sesiones, duración por slice | ❌ | ✅ |
| Método: slices, lotes, agentes, rondas, commits, CI, ficha `change-triage` | ❌ (las slices se llaman "funciones" o "entregas") | ✅ |
| Calidad | **una sola línea** de respaldo (pruebas automáticas en verde y comprobación en el dispositivo real) | completa: rondas, breakers, reviewer, security, mutación, E2E por slice, estimación de líneas |
| Fallas conocidas | "Limitaciones conocidas" en lenguaje sencillo: qué nota quien usa la app, cuándo pasa y cuándo se atiende; **sin códigos `DT-XXX`** | deuda técnica completa por tema, con sus `DT-XXX` y severidad |
| Deuda interna (pruebas copiadas, guardas de agentes, herramientas de desarrollo, CI) | ❌ | ✅ |
| Bordes que esperan | "Lo que aún no cubre", agrupado y sin IDs | conteo y grupos |
| Lo aprendido | ❌ | ✅ |
| Pendientes del usuario | solo **decisiones de reglas del producto** y el paso a `1.000.000` si aún no se dio | todos, también evidencias (fotos) y tareas del método |
| Siguientes pasos | solo los que cambian la app | todos, con la recomendación del Manager |

Un tema que no está en la tabla **se consulta al usuario** (PI-1) y la respuesta se agrega a esta tabla.

## 4. De dónde sale cada dato
| Dato | Fuente |
|---|---|
| Funciones, versión y fecha de cada entrega; limitaciones conocidas | `CHANGELOG.md` (secciones `Agregado` y `Conocido`), `roadmap.md` |
| Horas por slice | `python -I .claude/skills/project-close-report/hours.py . [--alias T-XXX=MANT-XXX]` (regla en el propio script; requiere Python 3) |
| Métricas por slice (rondas, breakers, reviewer, security, mutación, E2E, estimación, horas) | `_project/slices/VS-XXX/reports/clasificacion-9c.md` → `## Métricas de la slice` |
| Pruebas totales | última corrida de la CI de `main` (COMPLETAR AL DECIDIR: comando, p. ej. `gh run view <id> --log` → líneas de pruebas pasadas y saltadas) |
| Deuda técnica | `_project/tech-debt.md`: contar `Abierta` y su severidad; agrupar por tema |
| Bordes que esperan | sección "Bordes que esperan" de cada `_project/slices/VS-XXX.md` |
| Tareas, decisiones, lecciones, pendientes | `_persistence/` (`tasks.md`, `decisions.md`, `lessons.md`, `progress.md`) |
| Commits, PR, etiquetas, días | `git log`, `git tag` y la lista de PR fusionados (p. ej. `gh pr list --state merged`) |

## 5. Pasos
1. **Precondiciones** (§1) verificadas, con la salida de cada comando.
2. **Tabla de tiempos primero:** correr `hours.py`, armar la tabla (Fase 0 "sin medida" si así sale) y **mostrarla al usuario antes de escribir** los informes; se escribe solo con su visto bueno. **Cada cifra se copia de la salida del script**, nunca se recuenta a ojo.
3. **Informe de la empresa:** reemplazar todos los datos con las fuentes de §4. Las interpretaciones ("Lectura", "Lo aprendido") van marcadas como lectura, no como hecho medido.
4. **Informe del patrocinador:** aplicar §3. Lenguaje del dominio, sin jerga técnica sin explicar.
5. **Control de palabras:** en el informe del patrocinador, `grep -niE "slice|lote|agente|commit|DT-|horas de trabajo|breaker|reviewer|ronda"` no debe encontrar nada en el texto visible ni en los comentarios del HTML.
6. **Capturas** de cada informe en el scratchpad, en escritorio y en el ancho del dispositivo principal (COMPLETAR AL DECIDIR: herramienta y comando, p. ej. un navegador sin ventana con el ancho de la pantalla fijado). Un navegador de escritorio sin ventana puede no bajar del ancho de un teléfono: si la captura sale recortada, no sirve. Además, el usuario abre cada informe en su dispositivo.
7. **Publicar** cada archivo como página (COMPLETAR AL DECIDIR: dónde se publica y cómo se actualiza una página ya publicada): la primera vez se crea; después se actualiza la misma página, nunca una nueva. Anotar las dos direcciones en `progress.md`.
8. **Revisión del usuario:** el usuario lee los dos informes; las correcciones se hacen en el archivo y se republica.
9. **Cierre de sesión** (`AGENTS.md` §4): commit de los dos archivos; si cambió el producto, versión según el `CHANGELOG.md`.

## 6. Reglas
- **Nada inventado:** cada número sale de una fuente de §4. Si un dato no se puede medir, se escribe "sin medida" con el motivo.
- **Las horas son un mínimo** y el informe de la empresa lo dice junto con la regla de cálculo.
- **Cada informe se sostiene solo:** el de la empresa menciona que el patrocinador recibe el suyo aparte; el del patrocinador no menciona el de la empresa.
- **Compartir es del usuario:** las páginas nacen privadas y solo el usuario las comparte.

## 7. Lista de terminado
- [ ] Precondiciones con evidencia · [ ] tabla de tiempos aprobada por el usuario · [ ] cifras revisadas contra sus fuentes · [ ] control de palabras del informe del patrocinador sin resultados · [ ] capturas en los dos anchos sin recortes · [ ] dos páginas publicadas y sus direcciones en `progress.md` · [ ] el usuario revisó los dos informes en su dispositivo · [ ] commit del cierre de sesión con los dos archivos.
