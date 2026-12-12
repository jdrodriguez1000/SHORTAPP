# T-018 ronda 1

# Revisión de calidad — T-018 — ronda 1
**Fecha:** 2026-12-11 · **Rama revisada:** `chore/T-018-mantenimiento` (`d35c23e`) vs. `main` · **Nivel de riesgo:** Alto, revisión recortada a security + reviewer (D-052, según el paquete)

## Resumen
El lote cumple el alcance y el cambio de la guarda es corto y fácil de explicar. Hay **1 Bloqueante** pequeño: nombres en español en código nuevo. Además hay **5 Refactor futuro** del cambio y **1 Deuda técnica** preexistente.
- **Lo más importante para decidir es el hallazgo 2:** `git diff` todavía puede leer archivos sin pasar por la guarda de lectura, sin escribir `--no-index`. Lo comprobé con archivos inofensivos. CA-12 se cumple a la letra, pero **DT-008 no debería darse por atendida**. Su gravedad la define el security.
- **¿Hay una prueba que pasaría sin el cambio?** Ningún test completo. Comparé por lectura cada comando que debe bloquearse (CA-11 a CA-14) con las listas de `main`: ninguno se bloqueaba antes. Sí hay dos comprobaciones sueltas que no prueban lo que dicen (hallazgo 3).
- **Pendiente del Manager:** sí quiero que corras `node --test .claude/hooks/guards.test.mjs` sobre `d35c23e`. Ese commit cambió la prueba, y la CI citada en `evidencia.md` es de `63fb508`, anterior. Yo solo leí ese archivo.

## Resultado de las herramientas
Las herramientas corrieron en `web/`.

| Revisión | Comando | Resultado |
|---|---|---|
| 1 Duplicación | `npx -y jscpd@5.4.3 src --min-lines 10` | 2 clones, ambos en pruebas y preexistentes: `schema.test.ts` ↔ `create-link.test.ts` (**DT-012**) y dentro de `session.test.ts` (**DT-030**). Ninguno del cambio |
| 2 Complejidad | `npx eslint src --rule "complexity: [error, 10]"` | 0 errores y 1 aviso preexistente (`LoginScreen.tsx:194`), ya explicado en VS-002. Solo cubre `src`; la guarda y `pg-env.ts` los revisé por lectura: son cortos y sin anidación |
| 3 Código sin uso | `npx -y knip@6.53.0` y `npx -y knip@6.53.0 --production` | Nada nuevo que corregir. `--production` lista `tests/pg-env.ts` porque es ayuda de prueba (esperado). `Link` es **DT-032** y `LinkInputErrors` es **DT-010**. El script `.sh` lo revisé por lectura: ver hallazgo 5 |
| 4 Fuera de alcance | Mapa de archivos, contra CA-1 a CA-18 | Nada agrega comportamiento fuera de lo aprobado. Una nota: D-037 en dos pruebas no tiene criterio propio (ver mapa) |
| 5 Tipos | `npx tsc --noEmit` | Sin errores |
| 6 Calidad de las pruebas | `npx vitest run` y lectura | **622/622** en 37 archivos (incluye el grupo `pg` contra `dev`), 386 s, sin el corte de T-020. `guards.test.mjs`: solo lectura. Hallazgos 3 y 4 |
| 7 TDD visible | `git log --name-only main..HEAD` y `evidencia.md` | La secuencia `test` → `feat` no aplica (construyó el Manager). `criterios.md` del lote 1 tiene su commit antes de los cambios (`30f0053`). Los criterios del lote 2 entraron en el mismo commit que el cambio (`44b053c`), así que git no prueba que se escribieran antes. El rojo está documentado y es creíble; en CA-11 a CA-14 se anota un solo caso por grupo, y los demás los confirmé contra las listas de `main` |
| 8 Reglas del proyecto | Lectura | Hallazgo 1 (idioma del código). Sin secretos en el diff leído |
| 9 Legibilidad | Lectura | La guarda se entiende en pocos minutos. Hallazgo 6 (textos que no coinciden) |
| 10 Mutación | Stryker con `--mutate tests/pg-env.ts --testFiles src/db/pg-env.test.ts` | 8 mutantes: 7 muertos y 1 sobreviviente, en 22 s. `guard-bash-allowlist.mjs`: **no aplicable** (no se prueba con Vitest) |

## Mapa de archivos
Se usan los criterios CA como plan. Todo lo construyó el Manager.

| Archivo | Paso(s) según los commits | ¿En el plan? | Nota |
|---|---|---|---|
| `web/eslint.config.mjs` | `964c319` · CA-1, CA-3 | Sí | — |
| `web/src/db/schema.ts`, `web/src/server/links/create-link.test.ts` | `964c319` · CA-3 | Sí | Solo un espacio tras la coma. `schema.ts` es código de la app, pero no cambia el comportamiento |
| `web/tests/acceptance/e2e/capture-support.ts` | `3b4fb86` · CA-2 | Sí | — |
| `web/tests/acceptance/integration/create-link.test.ts`, `open-link.test.ts` | `269c826` · sin CA | No | Aplica D-037. `evidencia.md` registra la aprobación del usuario, pero `criterios.md` no lo recoge. Es soporte de CA-9: no bloquea |
| `.claude/agents/planner.md` | `f9710cc` · CA-4 | Sí | — |
| `.claude/skills/orchestrator-playbook/SKILL.md` | `f9710cc` · CA-5 a CA-8 | Sí | También cambia el §2, para que diga lo mismo que el §4 |
| `.claude/scripts/env-breakers.sh` | `f9710cc` · CA-7 | Sí | Hallazgos 1, 5 y 7 |
| `.claude/hooks/guard-bash-allowlist.mjs` | `44b053c` · CA-10 | Sí | — |
| `.claude/hooks/guards.test.mjs` | `44b053c`, `d35c23e` · CA-10 a CA-16 | Sí | — |
| `.claude/agents/security.md` | `44b053c`, `d35c23e` · CA-11, CA-12 | Sí | El permiso exacto `--log-opts=main..HEAD` no está en el texto de CA-11; sí en `evidencia.md` |
| `.claude/agents/reviewer.md`, `breaker-code.md`, `breaker-user.md`, `tester.md`, `coder.md`, `debugger.md` | `44b053c` · CA-12 a CA-15 | Sí | — |
| `.claude/skills/security-checklist/SKILL.md` | `44b053c`, `d35c23e` · CA-11 | Sí | — |
| `.claude/settings.json` | `44b053c` · CA-16 | Sí | — |
| `web/tests/pg-env.ts`, `web/tests/pg-env.setup.ts`, `web/src/db/pg-env.test.ts` | `63fb508` · CA-17 | Sí | La prueba cambió frente al criterio; el motivo está en `evidencia.md` (hallazgo 4) |
| `_project/mant/T-018/criterios.md`, `evidencia.md` | commits `docs` y `44b053c`, `d35c23e` | Sí | Documentos |

**Archivos del plan que no aparecen en el diff:** ninguno.

## Hallazgos
| # | Tipo | Origen | Archivo:línea | Qué pasa (tipo de fallo) | Por qué importa | Sugerencia |
|---|---|---|---|---|---|---|
| 1 | **Bloqueante** (paso 1: rompe una regla del proyecto) | Del cambio | `.claude/scripts/env-breakers.sh:15` y `:22`; `web/src/db/pg-env.test.ts:18`, `:24`, `:30` | **Nombres en español en el código.** Las variables `origen`, `destino`, `conexion_archivo` y `conexion`, y los tres títulos de prueba, están en español. `project-context` §3 pide inglés en archivos, variables y pruebas. **Caso:** los demás títulos de `web/src` que revisé están en inglés (p. ej. `schema.test.ts:32`), igual que los nombres de los hooks | Con dos idiomas mezclados cuesta más buscar y entender el código, y el siguiente que escriba no sabrá cuál seguir | Renombrar a `source_file`, `target_file`, `connection_file` y `connection`. Títulos: "takes only DATABASE_URL from the file", "changes nothing if DATABASE_URL is already set (CI)" y "does nothing if the file does not exist". Los mensajes y comentarios pueden seguir en español. Si el usuario prefiere eximir los scripts, se anota la excepción y se corrigen solo los títulos |
| 2 | Deuda técnica (paso 2; es **DT-008**, que sigue abierta) | Preexistente | Permiso `"git diff"` en `security.md:24`, `reviewer.md:24`, `breaker-code.md:23`, `coder.md:25` y `debugger.md:25` | **Prohibición incompleta.** Git activa solo el modo `--no-index` cuando una de las dos rutas está fuera del repositorio. **Caso comprobado con mi guarda real:** `git diff --stat C:/Windows/win.ini package.json` pasó y comparó los dos archivos. Con `web/.env.local` en lugar de `package.json` no lo probé, para no mostrar secretos, pero el camino es el mismo | Un agente todavía puede ver las claves del archivo de secretos con un `git diff` corriente. Si DT-008 se marca como atendida, nadie volverá a mirarlo | Pasarlo al security, que decide la gravedad. Opción: que la guarda de comandos bloquee en `git diff` las palabras que nombran un archivo de secretos y las rutas fuera del proyecto, con este caso en `guards.test.mjs`. Corregir también `security-checklist` §2, que presenta `--no-index` como la única vía |
| 3 | Refactor futuro (paso 3) | Del cambio | `.claude/hooks/guards.test.mjs:41` con `:280-285`, y `:173-175` | **Comprobaciones que pasan siempre.** (a) `agentGuardArgs` dice leer los argumentos reales, pero solo toma los que van entre comillas: en CA-15 se pierden `--direct-only`, `.env`, `.env.local`, `.env.production` y `.env.development`. Además, `search("web")` da 0 con o sin `--direct-only`. (b) En CA-10, `tool --a --b x` pasa también si contara el permiso más corto, porque `--b` no está prohibida. No es Bloqueante: los archivos `web/.env.*` sí se prueban, quitar `--direct-only` rompe la búsqueda de la línea, y el permiso más largo lo prueba el caso `--log-opts=main..HEAD` del security | Si alguien borra de la definición los nombres sin comillas, la prueba sigue en verde y parece que todo está protegido | (a) Poner entre comillas esos cinco argumentos en las definiciones; después usar `search(".")` (0 con `--direct-only`, 2 sin él) y agregar `read(".env.local")` → 2. (b) Agregar `"!--b"` a las reglas de CA-10 |
| 4 | Refactor futuro (paso 3) | Del cambio | `web/tests/pg-env.setup.ts:7` y `web/tests/pg-env.ts:11` | **Conexión y borde sin prueba.** (a) Se prueba la función `loadDatabaseUrl`, pero no que la preparación del grupo `pg` la use: si la línea 7 volviera a `process.loadEnvFile(".env.local")`, las 3 pruebas seguirían en verde. (b) Sobrevive el mutante que quita `if (url)` (ver Mutación) | (a) Las claves de Resend podrían volver a cargarse sin aviso. (b) Sin esa condición, un archivo sin `DATABASE_URL` dejaría el texto "undefined" como dirección y el error sería confuso | (b) Un caso con un archivo que solo trae `RESEND_API_KEY=re_inventada` y `expect("DATABASE_URL" in env).toBe(false)`. No usar `toEqual({})`, porque ignora las claves `undefined`. (a) Basta dejar anotado en CA-17 que esa línea se verificó por lectura |
| 5 | Refactor futuro (paso 3) | Del cambio | `.claude/scripts/env-breakers.sh:20` | **Código que nunca se ejecuta.** Si origen y destino son el mismo archivo, el destino ya existe y el script sale en la línea 19. El caso 6 de CA-7 da exit 2 por esa línea, no por la 20 | Parece una protección aparte y no lo es; quien lea el script creerá que se probó | Quitar la línea 20, o ponerla antes de la 19 si se quiere conservar su mensaje |
| 6 | Refactor futuro (paso 3) | Del cambio | `.claude/hooks/guard-bash-allowlist.mjs:11-12` y `:86`; `breaker-user.md:9` y `tester.md:9` | **Textos que no coinciden con lo que hace la guarda.** (a) El mensaje dice que toda opción prohibida "modifica archivos o escribe reportes", pero ahora también se prohíben opciones que leen o muestran (`--no-index`, `-v`, `--redact`). Además, cada prohibición vale para todos los comandos: mi `git show --format=…` se bloqueó con ese motivo, aunque `--format` se prohibió por ESLint. (b) El comentario dice que se oculta `.env*`, pero la lista solo tiene cuatro nombres: `web/.env.production.local` no está | El agente recibe una razón falsa y puede perder tiempo. El comentario hace creer que hay más protección de la que hay | (a) "prohibida para este agente (puede modificar, escribir, ejecutar o mostrar de más)". (b) Nombrar los cuatro archivos en el comentario, o ampliar la lista si el security lo pide |
| 7 | Refactor futuro (paso 3) | Del cambio | `.claude/scripts/env-breakers.sh:31` | **Filtro que no ve líneas comentadas.** **Caso (por lectura de la expresión):** `# RESEND_API_KEY=re_x` no empieza por la clave, así que se copia con su valor. Lo mismo pasa con `# DATABASE_URL=…` | Es común dejar una clave vieja comentada; llegaría a la carpeta del agente, justo lo que el script quiere evitar | Aceptar un `#` opcional al inicio de la expresión, o no copiar las líneas de comentario |

## Sugerencias de estilo (máx. 3, solo en la ronda 1)
- `web/src/db/pg-env.test.ts:10` — borrar la carpeta temporal en un `afterAll` — cada corrida deja una carpeta `pg-env-…` en el equipo.
- `.claude/hooks/guards.test.mjs:167` — poner `blocked` y `STRYKER` arriba, con las demás ayudas — así se encuentran todas en un solo lugar.

Se omitieron 0 sugerencias de estilo.

## Pruebas de mutación
Archivo mutado: `web/tests/pg-env.ts` · 22 s. Se usó solo `pg-env.test.ts`, que es su única prueba unitaria, para no tocar la base `dev`.

| Archivo | Puntaje | Muertos | Sobrevivientes | Sin cobertura |
|---|---|---|---|---|
| `tests/pg-env.ts` | 87,50 | 7 | 1 | 0 |

| Mutante (archivo:línea) | Cambio | Clasificación | Por qué |
|---|---|---|---|
| `tests/pg-env.ts:11` | `if (url)` → `if (true)` | Refactor futuro (§10, paso 5) | No es equivalente: en `process.env`, asignar `undefined` guarda el texto "undefined" y se saltaría el error claro de `pg-env.setup.ts`. No toca una regla crítica. Prueba que falta: hallazgo 4 (b) |

`guard-bash-allowlist.mjs` y `env-breakers.sh` quedan fuera: Stryker corre aquí con Vitest y ninguno se prueba con él.

## Deuda técnica propuesta
- **DT-008 (no es nueva)** — mantenerla abierta con el caso del hallazgo 2, o cerrarla solo cuando ese caso se bloquee — lectura de secretos por `git diff` — antes de la próxima revisión con agentes.
- DT-propuesta — argumentos completos en `agentGuardArgs` y comprobaciones de CA-10 y CA-15 (hallazgo 3) — una guarda podría perder protección con la prueba en verde — al tocar otra vez `guards.test.mjs`.
- DT-propuesta — caso sin `DATABASE_URL` en `pg-env.test.ts` (hallazgo 4) — error confuso — al tocar el grupo `pg`.
- DT-propuesta — línea 20 sin efecto y claves comentadas en `env-breakers.sh` (hallazgos 5 y 7) — una clave vieja podría llegar a un agente — antes de usar el script por primera vez.
- DT-propuesta — textos de la guarda y de los comentarios (hallazgo 6) — motivo falso para el agente — al tocar la guarda.

Como el hallazgo 1 ya obliga a tocar `env-breakers.sh` y `pg-env.test.ts`, conviene corregir los hallazgos 4 (b), 5 y 7 en la misma pasada.

**Recordatorio:** DT-007, DT-024 y DT-025 siguen "Abierta" en `tech-debt.md`. Ese archivo solo se edita en `main`.

## Lecciones propuestas
- Prohibir `--no-index` no cierra `git diff`: git lo activa solo si una ruta está fuera del repositorio — una guarda debe probar el efecto (leer el archivo) y no solo el nombre de la opción (amplía L-056).
- Una ayuda de prueba que lee los argumentos reales de una definición debe comprobar cuántos leyó — si descarta algunos en silencio, la prueba queda en verde sin cubrirlos.

## Autorrevisión
**Rondas:** 1 (relectura completa desde el disco) · **Ronda 1:** 0 ❌ en los 14 puntos. Corregí dos frases: esta línea, que describía dos rondas que no había hecho, y la del hallazgo 3 (a), que daba una causa equivocada para `search("web")`. No hubo ronda 2: ningún hallazgo cambió de tipo ni de origen

| # | Punto | Resultado | Evidencia |
|---|---|---|---|
| 1 | Las 10 revisiones | ✅ | 10 filas. `guards.test.mjs` quedó en lectura, porque mi guarda no permite correrlo; pedido al Manager en el resumen |
| 2 | Mapa cubre el diff | ✅ | Los 25 archivos de `git diff main...HEAD --name-only` están en el mapa |
| 3 | Leí todas las pruebas de la slice | ✅ | `guards.test.mjs` y `pg-env.test.ts` completos; de `create-link.test.ts` (dos), `open-link.test.ts` y `capture-support.ts`, solo el cambio y el apoyo `prepareOwnDbs` |
| 4 | Archivos de lógica en la mutación | ✅ | `pg-env.ts` mutado; la guarda y el script, declarados fuera con su razón |
| 5 | Sobrevivientes clasificados | ✅ | 1 de 1, con su paso |
| 6 | Contraste con quien construyó | ✅ | No hay reporte del coder; contrasté `evidencia.md`: el caso 6 de CA-7 (hallazgo 5), "argumentos reales" (hallazgo 3) y CA-12 (hallazgo 2) |
| 7 | Rondas anteriores | ✅ | No aplica: ronda 1 |
| 8 | `archivo:línea` y origen | ✅ | Líneas leídas en esta sesión y origen contrastado con el diff. En el hallazgo 2, el permiso `git diff` ya estaba en `main` |
| 9 | Paso del árbol por fila | ✅ | Columna Tipo |
| 10 | Caso exacto de cada Bloqueante | ✅ | Hallazgo 1: nombres, líneas y reemplazos |
| 11 | Sin repetir DT | ✅ | Citados DT-007, DT-008, DT-010, DT-012, DT-024, DT-025, DT-030 y DT-032 |
| 12 | "Qué pasa" con tipo de fallo; máx. 3 pegas | ✅ | 7 filas con su tipo en negrita; 2 pegas |
| 13 | Prueba del coder | ✅ | El hallazgo 1 trae cada nombre y su reemplazo |
| 14 | Prueba del usuario | ✅ | Cada "Por qué importa" dice la consecuencia en lenguaje sencillo |

STATUS: DONE
