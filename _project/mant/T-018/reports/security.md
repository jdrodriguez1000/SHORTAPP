# T-018 ronda 1

**Fecha:** 2026-12-11 · **Rama revisada:** `chore/T-018-mantenimiento` (`d35c23e`) vs. `main` (`git diff main...HEAD`) · **Nivel:** Alto, revisión recortada a security + reviewer (D-052)

## Resumen
**0 Crítica · 0 Alta · 4 Media · 3 Baja. Nada bloquea el cierre.** Por origen: 1 del cambio (Baja) y 6 preexistentes. No hay ninguna Crítica ni Alta preexistente.

- **El mecanismo nuevo de la guarda no abre ninguna puerta.** Revisar solo lo que el agente agrega después del permiso más largo es correcto (ver "El mecanismo nuevo").
- **DT-024 quedó cerrada. DT-008, DT-025 y DT-007 no están cerradas del todo:** se prohibió la opción que nombraba cada fila, pero queda otra forma de llegar al mismo resultado (hallazgos 1 a 5).
- **Recomendación:** corregir los hallazgos 1 y 2 en este mismo lote, antes de marcar DT-008 y DT-025 como `Atendida`. Los dos pueden mostrar un secreto y la corrección es corta.

## ¿Quedó cerrada cada fila?
| Fila | Estado | Detalle |
|---|---|---|
| DT-024 (VS-002 SEC-1) | **Cerrada** | `web/tests/pg-env.ts:8-12` lee el archivo con `parseEnv` y copia solo `DATABASE_URL`. `pg-env.setup.ts:7` ya no usa `loadEnvFile`. Si la variable viene del entorno (CI), no abre el archivo |
| DT-025 (VS-002 SEC-2) | **Parcial** | `-v` y `--verbose` bloqueados. `--log-level=trace` y `-l trace` siguen permitidos y pueden mostrar valores sin enmascarar: hallazgo 2 |
| DT-008 (VS-001, hallazgo 6) | **Parcial** | `--no-index` bloqueado en los cinco agentes. Git hace lo mismo sin la opción si una ruta está fuera del repositorio: hallazgo 1 |
| DT-007, gitleaks (VS-001, hallazgo 3) | **Cerrada en lo que pedía** | `--redact` repetido, `--log-opts`, `--diagnostics`, `--diagnostics-dir`, `--report-template`, `-i` y `--gitleaks-ignore-path` bloqueados |
| DT-007, reviewer (VS-001, hallazgo 4) | **Parcial** | Stryker, ESLint y jscpd: bloqueado todo lo que pedía la fila. En knip quedan dos opciones que cambian o borran código: hallazgo 3 |
| DT-007, lectura de `.env*` (VS-001, hallazgo 5) | **Parcial** | Cerrada dentro de la carpeta del agente (hook y `settings.json`). No cubre el `.env.local` de las carpetas hermanas: hallazgo 4 |
| DT-007, breakers y tester (VS-001, hallazgo 7) | **Parcial** | Playwright: cerrada. Vitest acepta otras formas de escribir las mismas opciones: hallazgo 5 |
| DT-018 y DT-019 | **Siguen abiertas, como se decidió** | D-052 las dejó como deuda con disparador nuevo. El diff no toca `.github/` |

## El mecanismo nuevo (`guard-bash-allowlist.mjs:65-90`)
Revisado leyendo el código. No ejecuté `guards.test.mjs`, porque mi guarda no lo permite. Sí vi la definición nueva funcionando en mi sesión: sus bloqueos listan las opciones de T-018.

| Pregunta | Resultado |
|---|---|
| ¿Un permiso coincide y deja pasar algo después? | No. El permiso debe ser el comando completo o ir seguido de un espacio, y todo lo que sigue se revisa. Lo que deja de revisarse es texto fijo escrito en la definición |
| `--log-opts=main..HEAD` con algo pegado | Bloqueado: ya no coincide el permiso largo, cuenta el corto y `--log-opts` está prohibido. Repetirlo después también se bloquea |
| Dos espacios o comillas dentro del permiso | El permiso largo no coincide. Falla hacia el lado seguro |
| Con `=` y sin `=` | Se cubren `--opcion valor` y `--opcion=valor` |
| Opción corta pegada (`-rx`, `-r=x`) | Cubierta: basta con que la palabra empiece igual |
| Mayúsculas | Distingue mayúsculas. No encontré una opción prohibida que su herramienta acepte con solo cambiar mayúsculas |
| Comillas alrededor de toda la palabra | Cubiertas: se quitan antes de comparar |
| Comillas en medio, barra invertida, llaves | **No cubiertas** (ya pasaba antes): hallazgo 6 |

## Resultado de las herramientas
| Revisión | Comando | Resultado |
|---|---|---|
| Secretos en el historial | `gitleaks git --redact --no-banner .` | **0 en 245 commits.** En VS-002 ronda 1: 0 en 222 |
| Secretos en la rama | `gitleaks git --redact --no-banner --log-opts=main..HEAD .` | **0 en 11 commits.** El permiso nuevo funciona |
| Secretos en archivos | `gitleaks dir --redact --no-banner .` | **8 avisos, todos en `web/.next/`**, ignorada por git. Por carpeta: `web/.next` 8, `web/.env.local` 0, `.claude` 0, `_project` 0. **0 en archivos versionados.** En VS-002 fueron 15 (12 en `.next` y 3 en `.env.local`): ahora `.env.local` da 0 y `.next` da 8. La causa probable es que esta carpeta tiene otra copia de `.env.local` (la evidencia de CA-17 dice que no trae las claves de Resend) y otra compilación |
| Dependencias (todas) | `npm audit` | **4 moderadas, solo de desarrollo:** es DT-002, la misma cifra |
| Dependencias (producción) | `npm audit --omit=dev` | **0**, igual que antes |
| Dependencias nuevas | `git diff main...HEAD --name-only -- package.json package-lock.json …` | Ninguna |

## Checklist OWASP
| # | Riesgo | Estado | Nota |
|---|---|---|---|
| 1 | Acceso a datos ajenos | No aplica | El diff de `web/src` solo agrega espacios en `schema.ts` y `create-link.test.ts`, y una prueba nueva. No cambia rutas, sesión ni consultas |
| 2 | Inyección | OK | Sin consultas nuevas. `env-breakers.sh` pone entre comillas sus variables y no usa `eval` |
| 3 | Secretos | Hallazgo | Repositorio e historial limpios. Guardas y script: hallazgos 1, 2, 4 y 7 |
| 4 | Dependencias vulnerables | OK | Sin cambios en `package.json` ni en el lockfile. DT-002 sigue igual |
| 5 | Autenticación y sesiones | No aplica | El diff no toca `web/src/server/auth`, `proxy.ts` ni las rutas de entrada |
| 6 | Entradas del usuario | No aplica | El diff no toca validaciones ni pantallas |
| 7 | Configuración | OK | No cambian `next.config.ts`, la CI ni las cabeceras. ESLint solo ignora dos carpetas que git también ignora (`web/.gitignore:45-46`) |
| 8 | Privacidad en logs | OK | Sin registros nuevos en la app. Lo que imprime el script está en el hallazgo 7 |
| 9 | Inyección de prompt | No aplica | El producto no usa IA, y el diff no agrega SDK ni llamadas de red |
| 10 | Datos de prueba | OK | `pg-env.test.ts` usa valores inventados en una carpeta temporal. El grupo `pg` sigue usando la rama `dev` o la base de la CI |
| — | Cadena de entrega | Hallazgo | Hallazgos 1 a 7 |

## Hallazgos
Los hallazgos 1 a 6 salen de leer la guarda y la documentación o el código de cada herramienta. **No los provoqué**, para no exponer un valor real.

| # | Severidad | Origen | Archivo:línea | Qué pasa (tipo de fallo) | Cómo podría aprovecharse | Cómo se corrige |
|---|---|---|---|---|---|---|
| 1 | Media | Preexistente (cierre incompleto de DT-008) | `.claude/hooks/guard-bash-allowlist.mjs:78-90`; permiso `"git diff"` en `security.md:24`, `reviewer.md:24`, `breaker-code.md:23`, `coder.md:25` y `debugger.md:25` | **Se prohibió la opción, no el comportamiento.** Git compara dos archivos cualesquiera sin `--no-index` cuando al menos una ruta está fuera del repositorio. La guarda no mira rutas, así que ese comando pasa | Un agente podría mostrar en su sesión los valores de un `.env.local`, de su carpeta o de otra, sin escribir la opción prohibida | En la guarda, si el permiso empieza por `git `, bloquear toda palabra agregada que empiece por `/`, por `~` o por una unidad de disco (`^[A-Za-z]:[\\/]`), que tenga `..` como tramo de ruta (`(^\|[\\/])\.\.([\\/]\|$)`) o que contenga `$`. `main...HEAD` y `HEAD:ruta` siguen pasando, y desde `web/` se usa `:/ruta` en vez de `../ruta`. Casos en `guards.test.mjs` para los cinco agentes: una ruta absoluta y una con `../` bloqueadas, `git diff main...HEAD -- web/src` permitido |
| 2 | Media | Preexistente (cierre incompleto de DT-025) | `.claude/agents/security.md:24` | **Queda otra opción que amplía lo que se muestra.** `--log-level=trace` (o `-l trace`) no está prohibida. En el código de gitleaks 8.30.1, ese nivel escribe el valor completo de los candidatos descartados (`detect/detect.go`, líneas 511-513, 548-551 y 872-873): toma el valor directo, sin pasarlo por el enmascarado | Al revisar una carpeta con `.env.local`, un valor real podría quedar a la vista en la sesión del agente | Agregar `"!-l"` y `"!--log-level"` a `security.md:24`, con un caso para cada forma en `guards.test.mjs`. Nombrarlas en la lista "Prohibido" de `security-checklist` §2 |
| 3 | Media | Preexistente (cierre incompleto de DT-007) | `.claude/agents/reviewer.md:24`; `breaker-code.md:23`, `coder.md:25` y `debugger.md:25` | **Opciones que escriben o borran fuera de la zona del agente.** (a) knip 6.53.0: `--fix-type` y `--allow-remove-files` activan los arreglos **sin** `--fix`, que es lo único prohibido (`create-options.ts:174`). (b) git: `diff`, `log` y `show` aceptan `--output=<archivo>`, sin prohibir en breaker-code, coder y debugger | Por error, el reviewer, que solo lee, podría cambiar o borrar código; los otros tres podrían sobrescribir un archivo que su guarda de escritura protege | En `reviewer.md:24`, agregar `"!--fix-type"` y `"!--allow-remove-files"`. En `breaker-code.md:23`, `coder.md:25` y `debugger.md:25`, agregar `"!--output"`. Un caso por opción en `guards.test.mjs` |
| 4 | Media | Preexistente (cierre incompleto de DT-007) | `.claude/settings.json:8-10`; hooks `--direct-only` de `breaker-user.md:21`, `tester.md:21` y los otros cinco agentes | **La protección de lectura termina en la carpeta del agente.** En `settings.json`, una ruta que empieza por una sola `/` vale desde la carpeta del proyecto, no para todo el disco. El hook también calcula sus rutas desde ahí (`lib/zones.mjs:30`). Los agentes trabajan en carpetas hermanas, y la principal tiene su propio `web/.env.local` (playbook §8, "Preparar la carpeta nueva"). Tampoco se cubren nombres como `.env.development.local` | Un agente podría leer con su herramienta de lectura el `.env.local` de la carpeta principal, aunque el suyo esté protegido | En `settings.json`, agregar `"Read(//**/.env.local)"`, `"Read(//**/.env.*.local)"`, `"Read(//**/.env.production)"` y `"Read(//**/.env.development)"` (con `//`, la regla vale en todo el disco). `.env.example` sigue legible. Ampliar el caso CA-16 |
| 5 | Baja | Preexistente (cierre incompleto de DT-007) | `.claude/agents/breaker-code.md:23`, `tester.md:25`, `debugger.md:25` y `reviewer.md:24` | **La misma opción se puede escribir de otra forma.** Vitest acepta los nombres con mayúsculas intermedias y con guiones, y también con punto. Pasan `--global-setup`, `--setup-files` y `--outputFile.json=x`. Al debugger y al reviewer les faltan además `--globalSetup` y `--setupFiles` | Un error al escribir el comando podría dejar un archivo de resultados en un lugar inesperado. Riesgo de fondo ya aceptado: breakers, tester y debugger corren código que ellos mismos escriben | En `matchesForbidden` (`guard-bash-allowlist.mjs:26`), bloquear también la palabra que empieza por la opción más un punto. Agregar `"!--global-setup"` y `"!--setup-files"` a breaker-code y tester; las cuatro formas al debugger y al reviewer; `"!--output-file"` al debugger y `"!--outputFile"` al reviewer |
| 6 | Baja | Preexistente | `.claude/hooks/guard-bash-allowlist.mjs:32` y `:80` | **La guarda compara el texto escrito, no lo que la consola entiende.** Solo quita las comillas de los extremos. Una opción partida con comillas en medio, con barra invertida o armada con llaves no coincide con la lista, pero la consola la entrega completa al programa | Un agente que quisiera desobedecer podría disimular una opción prohibida. Por error es muy improbable | Después del permiso, bloquear toda palabra **sin comillas en los extremos** que tenga barra invertida o llaves, y toda palabra que empiece por `-` con comillas dentro del nombre de la opción (antes del `=`). Casos en `guards.test.mjs`, y uno que confirme que `--rule "complexity: [error, 10]"` sigue pasando |
| 7 | Baja | Del cambio | `.claude/scripts/env-breakers.sh:31` y `:37` | **El script supone una variable por línea.** (a) Una clave comentada, como `# RESEND_API_KEY=…`, se copia con su valor. (b) La lista final toma el comienzo de cualquier línea, aunque no tenga `=`: si un valor ocupa varias líneas, imprime un trozo de él, contra lo que promete la línea 5. No sé si el archivo real tiene alguno de los dos casos: no lo leo | Una clave vieja comentada llegaría a la carpeta del breaker, o un trozo de un valor saldría en pantalla | Línea 31: aceptar un `#` opcional al inicio (`^[[:space:]]*(#[[:space:]]*)?(export…`). Línea 37: exigir el `=` al buscar (`…[A-Za-z0-9_]*[[:space:]]*=`) y quitarlo en el `sed`. Repetir CA-7 con esos dos casos inventados |

## Notas para el Manager (no son hallazgos)
- **Evidencia del último commit:** la CI que cita `evidencia.md` (48899688764) corrió sobre `63fb508`, y CA-18 no dice sobre qué commit se obtuvo el 18/18. `d35c23e` cambió después la guarda del security y un caso de sus pruebas. Conviene repetir `node --test .claude/hooks/guards.test.mjs` sobre el commit final y anotarlo.
- **Al cerrar DT-007:** `web/playwright.config.ts:6-8` todavía carga todo `.env.local`. VS-002 (SEC-1) lo dio por aceptado "en DT-007", pero la fila de DT-007 no lo dice. Si se marca `Atendida`, conviene dejar escrito ese riesgo aceptado.

## Deuda técnica propuesta (Media / Baja)
Si no se corrigen en este lote:
- DT-propuesta — `git diff` lee archivos fuera del repositorio sin `--no-index` (hallazgo 1) — Media — en T-018; si no, DT-008 sigue abierta.
- DT-propuesta — `--log-level` de gitleaks puede mostrar valores sin enmascarar (hallazgo 2) — Media — en T-018; si no, DT-025 sigue abierta. Mientras tanto, el security no usa esa opción.
- DT-propuesta — knip y `git --output` escriben fuera de la zona del agente (hallazgo 3) — Media — en T-018 o antes de la próxima revisión de cierre.
- DT-propuesta — Los `.env*` de las carpetas hermanas no están protegidos (hallazgo 4) — Media — en T-018 o antes de lanzar otro agente en una carpeta aparte.
- DT-propuesta — Formas alternas de las opciones de Vitest y opciones disimuladas (hallazgos 5 y 6) — Baja — próximo lote de mantenimiento.
- DT-propuesta — `env-breakers.sh` con claves comentadas o valores de varias líneas (hallazgo 7) — Baja — antes de usarlo por primera vez.

## Lecciones propuestas
- **Al prohibir una opción, se pregunta de qué otra forma se llega al mismo resultado.** Git se comporta como `--no-index` sin que se lo pidan, knip arregla sin `--fix` y gitleaks puede mostrar valores sin `-v`. Por qué: DT-008, DT-025 y parte de DT-007 se atendieron por el nombre de la opción y no por su efecto. — Categoría: Herramienta y guardas.
- **En `settings.json`, `/ruta` es la carpeta del proyecto y `//ruta` es todo el disco.** Por qué: con agentes en varias carpetas de trabajo, la regla con una sola `/` no protege las hermanas. — Categoría: Secretos.

## Autorrevisión
**Rondas:** 2 · **Ronda 1:** 3 ❌ → (2) la diferencia de 15 a 8 avisos se daba como hecho; quedó como causa probable, con su fuente. (7) El hallazgo 7 citaba la línea 29 y es la 31; y la nota del 18/18 le atribuía un commit que la evidencia no dice. (10) Faltaba confirmar knip en la versión 6.53.0 que usa el reviewer; confirmado y citado. · **Ronda 2:** 0 ❌

| # | Punto | Resultado | Evidencia |
|---|---|---|---|
| 1 | Las 10 filas de OWASP | ✅ | 10 filas más la cadena de entrega. Los "No aplica" (1, 5, 6 y 9) se comprobaron contra el diff de `web`: solo espacios, pruebas, configuración de ESLint y `pg-env` |
| 2 | Detector y auditoría, con la cifra comparada | ✅ | Historial 0 en 245 (antes 0 en 222); rama 0 en 11; archivos 8 (antes 15), todos en `web/.next/`. `npm audit`: 4 moderadas = DT-002; producción 0 |
| 3 | Dependencias nuevas | ✅ | Ninguna: `package.json` y el lockfile no están en el diff |
| 4 | Código que recibe entradas, y hallazgos de los breakers | ✅ | El diff no toca código que reciba entradas, así que no lo releí (revisado en VS-002 ronda 1). No hubo breakers en este lote (D-052). Las entradas de este lote son los argumentos del script y los comandos de la guarda, leídos completos |
| 5 | Cadena de entrega del diff | ✅ | Leí `guard-bash-allowlist.mjs`, `guard-read-zone.mjs`, `lib/zones.mjs`, los casos nuevos de `guards.test.mjs`, las guardas de los 7 agentes cambiados, `settings.json`, `env-breakers.sh`, los dos skills, `planner.md`, `eslint.config.mjs`, `pg-env.ts` y `pg-env.setup.ts` |
| 6 | Desde la ronda 2 | ✅ (no aplica) | Es la ronda 1. Las filas de VS-001 y VS-002 tienen su estado en "¿Quedó cerrada cada fila?" |
| 7 | `archivo:línea` y origen | ✅ | 1 a 6: los permisos `git diff`, gitleaks, knip y Vitest, y la comparación de palabras, ya estaban en `main`. 4: las reglas son nuevas, pero la falta de protección fuera de la carpeta ya existía. 7: el script es nuevo en el diff |
| 8 | Severidad con su paso de §4 | ✅ | 1, 2 y 4: no llegan al paso 1 ni al 2 (solo un agente en el equipo del usuario lo vería, nadie de afuera); paso 3, como DT-008 y DT-025. 3: paso 3, como la fila original. 4: duda entre Media y Baja, queda la más alta (paso 5). 5, 6 y 7: paso 4 |
| 9 | Crítica o Alta alcanzable | ✅ (no aplica) | No hay ninguna |
| 10 | Comportamiento de herramientas con Context7 | ✅ | 1: `/git/htmldocs` (git-diff, "You can omit the `--no-index` option…") y `builtin/diff.c:473-476`. 2: `/gitleaks/gitleaks` v8.30.1, `detect/detect.go`. 3: `/webpro-nl/knip` en `knip@6.53.0`, `create-options.ts:139-140` y `:174`; git, `diff-options` (`--output`). 4: `/websites/code_claude`, permisos (`/ruta` y `//ruta`). 5: `/vitest-dev/vitest` v5.0.3, guía de la CLI y `outputFile`. 6: no depende de una herramienta externa: sale del código de la guarda y de las reglas de la consola |
| 11 | Sin secretos ni ataques paso a paso | ✅ | Releído: solo nombres de variables y de opciones. No usé `-v`, `--verbose` ni `--log-level` |
| 12 | Sin repetir un `DT` | ✅ | DT-002, DT-007, DT-008, DT-018, DT-019, DT-024 y DT-025 se citan. Los hallazgos 1 a 5 dicen qué parte queda abierta |
| 13 | Prueba del coder | ✅ (no aplica) | No hay Crítica ni Alta. Aun así, cada fila trae el archivo, el texto exacto y el caso de prueba (las guardas las escribe el Manager) |
| 14 | Prueba del usuario | ✅ | Cada "Cómo podría aprovecharse" habla de un agente que ve una clave o cambia un archivo, sin jerga |

STATUS: DONE
