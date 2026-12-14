# T-021 ronda 1

**Fecha:** 2026-12-14 · **Rama revisada:** `chore/T-021-guardas` (`ad0ac67`) vs. `main` · **Nivel:** Alto, revisión recortada por el usuario a solo security

## Resumen
**0 Crítica · 0 Alta · 2 Media · 1 Baja, las tres preexistentes. Nada bloquea el cierre.**

- **Respuesta a la pregunta central: sí, quedan dos vías.**
  - **En pantalla (SEC-1):** `git diff` puede comparar un archivo de un commit con uno del disco, y muestra el del disco aunque git no lo tenga registrado. Afecta a los **cinco** agentes con `git diff`, no solo al coder. Lo comprobé con un borrador mío.
  - **En un commit (SEC-2):** `git commit -t` no siempre aborta, como supone `criterios.md`. Es una conclusión mía sin ejecutar: falta que corras la prueba 2.
- **DT-034 a DT-037 quedaron hechas como se pidieron.** `git add -f`, `git commit -F` y `--pathspec-from-file` están cerradas, también abreviadas o con letras juntas.
- **`matchesGitSpelling` no bloquea nada del uso diario** y no cambia a los otros agentes.
- **Error mío de T-018 ronda 2:** escribí que comparar dos archivos de dentro del proyecto no muestra un archivo ignorado. Vale para dos rutas, pero no para `<commit>:<archivo>` más una ruta.

## Resultado de las herramientas
| Revisión | Comando | Resultado |
|---|---|---|
| Secretos en el historial | `gitleaks git --redact --no-banner .` | **0 en 257 commits** (T-018 ronda 2: 0 en 248) |
| Secretos en archivos | `gitleaks dir --redact --no-banner .` | **0** (antes 8, todos en `web/.next/`; esta carpeta no tiene `.next/` ni `.env.local`) |
| `.env` alguna vez en un commit | `git log --oneline --all -- web/.env.local web/.env .env.local .env` | Ninguno |
| Dependencias (todas) | `npm audit` | 4 moderadas de desarrollo: DT-002, sin cambio |
| Dependencias (producción) | `npm audit --omit=dev` | 0, sin cambio |

## Vías revisadas en los comandos git del coder
| Comando | Vía | Resultado |
|---|---|---|
| `git add` | `-f`, `--force`, `-vf`, `--fo`, `--pathspec-from-file` | Bloqueadas |
| `git add` | `web/.env.local` o `-A`, sin forzar | Seguras: git no agrega un archivo ignorado, y `.env.local` está excluido en los dos `.gitignore` |
| `git commit` | `-F`, `-qF`, `--file`, `--fil`, `--pathspec-from-file` | Bloqueadas |
| `git commit` | `-t` / `--template` | **SEC-2** |
| `git diff` | `--no-index`, `--output`, rutas de fuera | Bloqueadas. Sus abreviaturas no hacen falta: `git diff --sta` dio error, git no las acepta ahí |
| `git diff` | `<commit>:<archivo>` más una ruta del disco | **SEC-1** |
| `git log`, `git status`, `git branch --show-current` | — | No encontré una opción que muestre el contenido de un archivo ignorado |
| `git switch` | — | No muestra ni publica archivos. Puede perder trabajo: **SEC-3** |

**Límite:** si el coder cambiara `web/.gitignore` para admitir `.env.local`, `git add -A` lo agregaría. Exige escribir la excepción a propósito, así que no lo cuento como error probable. Un cambio en un `.gitignore` merece mirarse en cada diff.

## Regla nueva `matchesGitSpelling` (`guard-bash-allowlist.mjs:33-41`)
Revisada leyendo el código; mi guarda no me deja ejecutarla.

| Pregunta | Resultado |
|---|---|
| ¿Bloquea de más? | Solo casos raros e inofensivos: `git commit -C<hash>` pegado si el hash tiene una `f` (con espacio pasa) y prefijos cortos como `--o`. `--no-verify`, `--fixup`, `--patch`, `--only` y `--` solo siguen pasando |
| ¿Bloquea de menos? | No para las opciones de la lista, salvo el caso de la fila siguiente. Cortar en la `m` es correcto: lo que sigue a `-m` es el mensaje |
| Caso para sumar a **DT-039** | Con el mensaje pegado y un espacio antes de la comilla de cierre (`-m"texto "`), la guarda puede juntar lo que sigue con el próximo texto entre comillas y no ver una opción en medio. Es la misma causa: comparar texto con comillas |
| ¿Abre algo a otros agentes? | No. Solo actúa en `git add` y `git commit`, que solo tiene el coder, y solo agrega bloqueos |
| `!-f` y `!-F` en los demás comandos del coder | No encontré instrucciones de `.claude/` que le pidan usarlas |

## Checklist OWASP
| # | Riesgo | Estado | Nota |
|---|---|---|---|
| 1 | Acceso a datos ajenos | No aplica | El diff tiene 8 archivos, todos en `.claude/` y `_project/mant/`; ninguno en `web/` |
| 2 | Inyección | OK | En `env-breakers.sh` solo cambiaron un comentario y un patrón fijo; las variables siguen entre comillas |
| 3 | Secretos | Hallazgo | SEC-1 y SEC-2. Repositorio e historial limpios |
| 4 | Dependencias vulnerables | OK | `package.json` y el lockfile no cambiaron |
| 5 | Autenticación y sesiones | No aplica | El diff no toca `web/` |
| 6 | Entradas del usuario | No aplica | El diff no toca `web/` |
| 7 | Configuración | OK | `settings.json` solo agrega una negación. No cambian la CI ni las cabeceras |
| 8 | Privacidad en logs | OK | El script sigue imprimiendo solo nombres de claves; su límite quedó escrito |
| 9 | Inyección de prompt | No aplica | El diff no agrega IA ni llamadas de red a la app |
| 10 | Datos de prueba | OK | Las dos líneas nuevas usan valores inventados |
| — | Cadena de entrega | Hallazgo | SEC-1, SEC-2 y SEC-3 |

## Hallazgos
| # | Severidad | Origen | Archivo:línea | Qué pasa (tipo de fallo) | Cómo podría aprovecharse | Cómo se corrige |
|---|---|---|---|---|---|---|
| SEC-1 | Media | Preexistente | `.claude/hooks/guard-bash-allowlist.mjs:98-104` (permiso `"git diff"` en coder, reviewer, security, breaker-code y debugger) | **Lectura de un archivo del disco a través de git.** `git diff <commit>:<archivo> <ruta>` muestra el contenido del archivo del disco aunque no esté registrado. Las dos rutas son internas y no hay ninguna opción prohibida, así que la guarda lo deja pasar | Un agente que compare `.env.example` con `.env.local` para ver si falta una variable mostraría las claves en su pantalla, y de ahí podrían pasar a un reporte | En el bucle de la guarda, si `prefix === "git diff"`, bloquear toda palabra que cumpla `/\.env(?!\.example$)/`. Casos en `guards.test.mjs` para los cinco agentes: bloqueado `git diff HEAD:web/.env.example web/.env.local`; permitidos `git diff main...HEAD -- web/.env.example` y `git diff main...HEAD -- web/src` |
| SEC-2 | Media (por confirmar con la prueba 2) | Preexistente | `.claude/agents/coder.md:25` (permiso `"git commit"`); `_project/mant/T-021/criterios.md:15` | **Opción de git que usa un archivo como mensaje.** `-t <archivo>` aborta si nadie edita el mensaje, pero por lo que conozco de git no aborta si se suma `--allow-empty-message`, `--cleanup=verbatim` o `--trailer` | Por un error con opciones poco comunes, las claves quedarían en el mensaje de un commit, y el repositorio es público | En la guarda, solo cuando `publishes` es verdadero, sumar `"-t"` y `"--template"` a lo que se compara con `matchesGitSpelling`. Así `npx vitest run -t` sigue pasando. Casos: bloqueados `git commit -t web/.env.local`, `-qt` y `--templ=web/.env.local`; permitidos `git commit -m "test: x"` y `git commit -am "fix: x"` |
| SEC-3 | Baja | Preexistente | `.claude/agents/coder.md:25` (permiso `"git switch"`) | **Sinónimo sin bloquear.** `git switch -f` y `--force` ya están prohibidas, como dice `evidencia.md`, pero `--discard-changes` hace lo mismo, y las abreviaturas (`--forc`) no se revisan en `git switch` | No expone secretos: el coder podría perder por error trabajo sin guardar | Agregar `"!--discard-changes"` a `coder.md` e incluir `git switch` en la regla de abreviaturas, con un caso para cada forma |

**Cómo comprobé SEC-1:** con mi guarda activa, `git diff HEAD:VERSION ":(top)_project/slices/T-021/reports/security.md"` mostró el texto de mi borrador, que `git status` marcaba como no registrado (`??`). No usé ningún `.env`.

**Por qué SEC-1 no es Crítica:** el valor llega a la pantalla del agente, no al repositorio ni a un tercero, y hace falta un error. DT-008, con el mismo efecto, quedó en Media.

## Pruebas para el Manager
En una carpeta temporal vacía, con valores inventados. Nunca con el `.env.local` real.

**Preparación:**
```bash
git init prueba && cd prueba
git config user.name prueba && git config user.email prueba@example.com
echo ".env.local" > .gitignore && echo "CLAVE=" > .env.example && echo "CLAVE=INVENTADO" > .env.local
git add .gitignore .env.example && git commit -m "base"
```

**Prueba 1 (SEC-1).** Yo la vi con un archivo sin registrar; falta con uno ignorado. Se confirma si aparece `INVENTADO`:
```bash
git diff HEAD:.env.example .env.local
```

**Prueba 2 (SEC-2).** Se confirma si alguno de los tres crea un commit cuyo mensaje contiene `INVENTADO`:
```bash
GIT_EDITOR=true git commit --allow-empty -t .env.local --allow-empty-message
GIT_EDITOR=true git commit --allow-empty -t .env.local --cleanup=verbatim
GIT_EDITOR=true git commit --allow-empty -t .env.local --trailer "Nota: x"
git log --format=%B
```
Si los tres abortan, SEC-2 se retira.

## Notas para el Manager (no son hallazgos)
- **Recomiendo corregir SEC-1 en este mismo lote,** antes de lanzar agentes en VS-003: son pocas líneas y el error es fácil de cometer. La contra es otra ronda corta de revisión. SEC-2 toca el mismo archivo y puede ir junto.
- **Mientras tanto,** basta con indicar en el paquete de cada agente que no use `git diff` con archivos `.env*`.
- **Borde de `env-breakers.sh:34`:** una clave comentada con texto antes (`# antigua: RESEND_X=…`) todavía se copia. Conviene revisar a mano que el origen no tenga líneas así.

## Deuda técnica propuesta (Media / Baja)
- DT-propuesta — SEC-1: `git diff` muestra `.env.local` al compararlo con un archivo de un commit — Media — en este lote o antes de lanzar agentes en VS-003.
- DT-propuesta — SEC-2: `git commit -t` — Media, si la prueba 2 lo confirma — junto con SEC-1.
- DT-propuesta — SEC-3: `git switch --discard-changes` — Baja — próximo lote de mantenimiento.
- Ampliar DT-039 con el caso del mensaje pegado (`-m"texto "`).

## Lecciones propuestas
- **"Git protege los archivos ignorados" solo vale para `git add`.** Otros comandos leen el disco sin mirar `.gitignore`; cada uno se comprueba por separado. — Categoría: Secretos.
- **"Aborta" se prueba también junto con las demás opciones del comando.** Una protección por defecto puede apagarse con otra opción permitida. — Categoría: Herramienta y guardas.

## Autorrevisión
**Rondas:** 2 · **Ronda 1:** 3 ❌ → (7) SEC-3 citaba mal `evidencia.md`, y SEC-1 no decía con qué comando lo vi: corregidos; (4) la respuesta "¿bloquea de menos?" no mencionaba su excepción: agregada; (10) sigue abierto · **Ronda 2:** 1 ❌, que depende de una prueba del Manager

| # | Punto | Resultado | Evidencia |
|---|---|---|---|
| 1 | Las 10 filas de OWASP | ✅ | `git diff main...HEAD --stat -- ":(top)web"` sale vacío: los "No aplica" se sostienen |
| 2 | Detector y auditoría, con la cifra comparada | ✅ | 0 en 257 commits (antes 0 en 248); 0 avisos en archivos (antes 8 en `.next/`, que aquí no existe); 4 moderadas y 0 en producción, igual |
| 3 | Dependencias nuevas | ✅ | Ninguna en el diff |
| 4 | Código que recibe entradas | ✅ | El diff no toca la app. Leí completas la guarda, que recibe el comando, y `env-breakers.sh`, que recibe las rutas |
| 5 | Cadena de entrega del diff | ✅ | `coder.md`, la guarda, `guards.test.mjs` (solo el diff), `env-breakers.sh`, su prueba y `settings.json` |
| 6 | Hallazgos anteriores | ✅ (no aplica) | Es la ronda 1. SEC-8 y SEC-9 de T-018 son DT-034 y DT-036: atendidas |
| 7 | `archivo:línea` y origen | ✅ | Los permisos `git diff`, `git commit` y `git switch` también están en el lado viejo del diff de `coder.md` |
| 8 | Severidad con su paso de §4 | ✅ | SEC-1: paso 3, igual que DT-008. SEC-2: entre pasos 3 y 4; con duda, la más alta (paso 5). SEC-3: paso 4 |
| 9 | Crítica o Alta alcanzable | ✅ (no aplica) | No hay ninguna |
| 10 | Comportamiento de herramientas con Context7 | ❌ | SEC-3: confirmado en git-switch (`-f` es un alias de `--discard-changes`). SEC-1: la documentación consultada no describe esa forma; lo respalda mi ejecución. **SEC-2: la documentación confirma que aborta sin edición, pero no dice qué pasa con las otras tres opciones. Falta la prueba 2** |
| 11 | Sin secretos ni ataques paso a paso | ✅ | Solo nombres y valores inventados. No leí ningún `.env` con valores; las pruebas propuestas corren en una carpeta temporal |
| 12 | Sin repetir un `DT` | ✅ | DT-008 trata de `--no-index` y DT-034 de `-f`, `-F` y `--pathspec-from-file`. DT-002, DT-038 y DT-039 solo se citan |
| 13 | Prueba del coder | ✅ (no aplica) | No hay Crítica ni Alta. Cada fila trae el cambio y sus casos |
| 14 | Prueba del usuario | ✅ | Los "Cómo podría aprovecharse" hablan de claves en pantalla, en un commit público y de trabajo perdido |

**No ejecuté** las suites de guardas ni `git add` o `git commit`: mi guarda no lo permite. El 25/25 es el de `evidencia.md`.

STATUS: DONE

# T-021 ronda 2

**Fecha:** 2026-12-14 · **Rama revisada:** `chore/T-021-guardas` (`384dce1`) vs. `main` · **Desde:** `ad0ac67` (2 commits) · **Nivel:** Alto, revisión recortada por el usuario a solo security

## Resumen
**0 Crítica · 0 Alta · 0 Media · 1 Baja (del cambio, por confirmar). Nada bloquea el cierre.**

- **SEC-1, SEC-2 y SEC-3 quedaron corregidos.** No encontré otra vía por la que el coder, por error, meta `web/.env.local` en un commit o en pantalla con sus comandos git. Siguen abiertas las formas disimuladas de DT-039.
- **El arreglo no abre nada:** solo agrega bloqueos.
- **Nuevo (Baja):** en `git switch`, la guarda no ve una `f` escrita después de una `m` (SEC-4). No toca secretos y no justifica otra ronda.

## Hallazgos de rondas anteriores
| # anterior | Estado | Nota |
|---|---|---|
| SEC-1 (`git diff` muestra un archivo del disco) | **Corregido** | `guard-bash-allowlist.mjs:102` y `110-115`, para los cinco agentes y sin distinguir mayúsculas. Lo vi actuar en mi sesión: bloqueó `git diff HEAD:VERSION .env.prueba-inexistente` (nombre inventado) y dejó pasar `git diff main...HEAD --stat -- .env.example src` |
| SEC-2 (`git commit -t`) | **Corregido** | `guard-bash-allowlist.mjs:100`. Cubre `-t`, `-qt`, `-t<archivo>`, `--template` y sus abreviaturas, solo en `git commit`: `npx vitest run -t` no cambia. Revisado por lectura |
| SEC-3 (`git switch --discard-changes`) | **Corregido en lo que pedía** | `coder.md:25` y `guard-bash-allowlist.mjs:97`. Cubre la opción, sus abreviaturas y las de `--force`. Queda un borde: SEC-4. Revisado por lectura |

El punto 10 de la ronda 1 quedó resuelto: el Manager reprodujo SEC-2 (`evidencia.md`).

## ¿El arreglo bloquea de más o de menos?
| Regla | De más | De menos |
|---|---|---|
| `git diff` sin archivos `.env*` | Bloquea buscar el texto `process.env` con `-G` o `-S`: lo comprobé con `git diff main...HEAD --stat -G"process\.env"`. Es molesto, no peligroso; sirven la herramienta Grep o `git log -G`. No hay archivos de las carpetas de trabajo con `.env` dentro del nombre | Solo las formas de DT-039 (comodines, comillas partidas) |
| `git commit` sin `-t` | Nada del uso diario. `--trailer`, `-m`, `-am` y `--amend` siguen pasando | Nada para esta opción, salvo DT-039 |
| `git switch` sin descartar cambios | `git switch -c<rama>` **pegado** si el nombre tiene una `f` antes de la primera `m` (p. ej. `-cfeature/x`). Con espacio pasa, que es la forma normal | SEC-4 |

**Otros agentes:** breaker-user y tester no tienen `git diff`, así que no cambian. Los otros cuatro con `git diff` solo reciben el bloqueo nuevo. El cambio de `find` por `find … ?? …` (líneas 116-118) conserva el resultado anterior.

## Resultado de las herramientas
| Revisión | Comando (desde `web/`) | Resultado |
|---|---|---|
| Secretos en el historial | `gitleaks git --redact --no-banner ..` | **0 en 259 commits** (ronda 1: 0 en 257) |
| Secretos en archivos | `gitleaks dir --redact --no-banner ..` | **0**, igual que en la ronda 1 |
| Dependencias (todas) | `npm audit` | 4 moderadas de desarrollo: DT-002, sin cambio |
| Dependencias (producción) | `npm audit --omit=dev` | 0, sin cambio |

## Checklist OWASP (solo los commits nuevos)
| # | Riesgo | Estado | Nota |
|---|---|---|---|
| 1 | Acceso a datos ajenos | No aplica | Los 5 archivos nuevos del diff están en `.claude/` y `_project/mant/`; ninguno en `web/` |
| 2 | Inyección | OK | La guarda solo compara texto; no arma ni ejecuta comandos |
| 3 | Secretos | OK | SEC-1 y SEC-2 corregidos. Repositorio e historial limpios |
| 4 | Dependencias vulnerables | OK | `package.json` y el lockfile no cambiaron |
| 5 | Autenticación y sesiones | No aplica | El diff no toca `web/` |
| 6 | Entradas del usuario | No aplica | El diff no toca `web/` |
| 7 | Configuración | OK | No cambian `settings.json`, la CI ni las cabeceras |
| 8 | Privacidad en logs | OK | El mensaje de bloqueo nuevo repite el nombre del archivo, nunca su contenido |
| 9 | Inyección de prompt | No aplica | El diff no agrega IA ni llamadas de red |
| 10 | Datos de prueba | OK | Las pruebas nuevas solo pasan texto a la guarda: no leen archivos de claves |
| — | Cadena de entrega | Hallazgo | SEC-4 |

## Hallazgos nuevos
| # | Severidad | Origen | Archivo:línea | Qué pasa (tipo de fallo) | Cómo podría aprovecharse | Cómo se corrige |
|---|---|---|---|---|---|---|
| SEC-4 | Baja (por confirmar) | Del cambio (cierre incompleto de SEC-3) | `.claude/hooks/guard-bash-allowlist.mjs:39` y `97` | **Regla de un comando aplicada a otro.** La guarda ignora las letras después de la `m`, porque en `git commit` ahí empieza el mensaje. En `git switch`, `-m` es `--merge` y no lleva texto, así que en `git switch -mf <rama>` la `f` pasa sin revisarse. No sé si git descarta los cambios o rechaza la combinación | No expone secretos: si git la acepta, el coder podría perder trabajo sin guardar por escribir una combinación muy poco común | Cortar en la `m` solo cuando `prefix === "git commit"`. Casos con `coder.md`: bloqueado `git switch -mf main`; permitidos `git switch -m main` y `git commit -m"feat: x"` |

**Prueba para confirmar SEC-4**, en una carpeta temporal nueva:
```bash
git init prueba4 && cd prueba4
git config user.name prueba && git config user.email prueba@example.com
echo "base" > a.txt && git add a.txt && git commit -m "base" && git branch otra
echo "sin guardar" > a.txt
git switch -mf otra
cat a.txt
```
Si `a.txt` dice `base`, se confirma. Si git da error o el archivo dice `sin guardar`, SEC-4 se retira.

## Deuda técnica propuesta (Media / Baja)
- DT-propuesta — SEC-4: `git switch -mf` — Baja, si la prueba lo confirma — próximo lote de mantenimiento, con DT-038 y DT-039.
- Sigue en pie la propuesta de la ronda 1 de ampliar DT-039 con el mensaje pegado (`-m"texto "`).

## Lecciones propuestas
- **Al extender una regla a otro comando, se revisan sus supuestos.** La misma letra significa cosas distintas: `-m` es mensaje en `git commit` y `--merge` en `git switch`. — Categoría: Herramienta y guardas.

## Autorrevisión
**Rondas:** 2, sobre el borrador y **antes** de guardarlo: no tengo la herramienta Edit, y cada guardado obliga a escribir el archivo entero. Copié la ronda 1 sin cambios. · **Ronda 1:** 1 ❌ (10) · **Ronda 2:** 1 ❌ (10), que depende de una prueba del Manager

| # | Punto | Resultado | Evidencia |
|---|---|---|---|
| 1 | Las 10 filas de OWASP | ✅ | `git diff main...HEAD --stat -- ":(top)web"` sale vacío: los "No aplica" se sostienen |
| 2 | Detector y auditoría, con la cifra comparada | ✅ | 0 en 259 commits (antes 0 en 257); 0 en archivos (antes 0); 4 moderadas y 0 en producción, igual |
| 3 | Dependencias nuevas | ✅ | Ninguna en el diff |
| 4 | Código que recibe entradas | ✅ | El diff no toca la app. Leí la guarda completa, que recibe el comando |
| 5 | Cadena de entrega del diff | ✅ | `coder.md`, la guarda y los casos nuevos de `guards.test.mjs` |
| 6 | Hallazgos anteriores, y herramientas completas | ✅ | SEC-1 a SEC-3 tienen estado. Detector y auditoría corridos completos |
| 7 | `archivo:línea` y origen | ✅ | La línea 97, que suma `git switch`, es de `384dce1` |
| 8 | Severidad con su paso de §4 | ✅ | SEC-4: paso 4 |
| 9 | Crítica o Alta alcanzable | ✅ (no aplica) | No hay ninguna |
| 10 | Comportamiento de herramientas con Context7 | ❌ | git-switch confirma que `-m` es `--merge` y que `-f` descarta cambios, pero no dice qué pasa con las dos juntas. **Falta la prueba de SEC-4** |
| 11 | Sin secretos ni ataques paso a paso | ✅ | No leí ningún `.env` con valores. Probé el bloqueo con un nombre de archivo que no existe |
| 12 | Sin repetir un `DT` | ✅ | SEC-4 no es DT-039: la opción no está partida ni disimulada. DT-002, DT-038 y DT-039 solo se citan |
| 13 | Prueba del coder | ✅ (no aplica) | No hay Crítica ni Alta. SEC-4 trae el cambio y sus casos |
| 14 | Prueba del usuario | ✅ | SEC-4 habla de perder trabajo sin guardar |

**No ejecuté** la suite de guardas ni `git commit` o `git switch`: mi guarda no lo permite. El 27/27 es el de `evidencia.md`.

STATUS: DONE
