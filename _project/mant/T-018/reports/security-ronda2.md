# T-018 ronda 2

**Fecha:** 2026-12-11 · **Rama revisada:** `chore/T-018-mantenimiento` (`8531bb2`) vs. `main` · **Desde:** `d35c23e` (3 commits) · **Nivel:** Alto, revisión recortada (D-052)

## Resumen
**0 Crítica · 0 Alta · 1 Media · 1 Baja. Nada bloquea el cierre.** La Media es preexistente y la Baja es del cambio.

- **Los 5 hallazgos marcados "Ahora" (SEC-1, SEC-2, SEC-3, SEC-4 y SEC-7) quedaron corregidos.** DT-008 y DT-025 ya se pueden marcar `Atendida`. DT-007 también, si SEC-5 y SEC-6 quedan escritas como deuda nueva.
- **La regla de rutas en git no abrió nada.** No encontré una forma directa de esquivarla; solo quedan las disimuladas, que son SEC-6.
- **Nuevo (Media, preexistente):** el coder puede meter `web/.env.local` en un commit con opciones de git que su guarda no prohíbe (SEC-8).
- **Error mío de la ronda 1:** recomendé escribir `:/ruta`, y esa forma falla con `_project`. La guarda repite ese consejo (ver Notas).

## Hallazgos de rondas anteriores
| # anterior | Estado | Nota |
|---|---|---|
| SEC-1 (`git diff` con rutas de fuera) | **Corregido** | `guard-bash-allowlist.mjs:84-91`. Lo vi actuar en mi sesión: bloqueó `../.claude`, y `git diff d35c23e...HEAD` siguió pasando |
| SEC-2 (`--log-level` de gitleaks) | **Corregido** | `"!-l"` y `"!--log-level"` en `security.md:24`, con 4 casos. Revisado por lectura: mi sesión arrancó con la definición anterior |
| SEC-3 (knip y `git --output`) | **Corregido** | `--fix-type` y `--allow-remove-files` en el reviewer; `--output` en breaker-code, coder y debugger. 5 casos con las definiciones reales |
| SEC-4 (`.env*` de carpetas hermanas) | **Corregido en lo que pedía** | 4 reglas `//**/` en `settings.json:11-14`. Falta `.env` a secas: SEC-9 |
| SEC-5 (otras formas de escribir opciones de Vitest) | **Sigue abierto** | A deuda, por decisión del usuario (`clasificacion.md`) |
| SEC-6 (opciones disimuladas) | **Sigue abierto** | A deuda, por decisión del usuario. Agregar a esa fila los comodines (`?`, `*`) en rutas de git |
| SEC-7 (`env-breakers.sh`) | **Corregido** | Línea 31: descarta también las claves comentadas. Línea 38: solo nombra líneas con `=`. Prueba nueva con valores inventados |

## Foco 1: la regla de rutas (`LEAVES_PROJECT`)
Revisada leyendo la expresión. No intenté esquivarla con archivos reales.

| Forma | Resultado |
|---|---|
| `/ruta`, `\\servidor`, `~/ruta`, `C:/ruta`, `C:\ruta`, `C:ruta` | Bloqueada |
| `../x`, `..\x`, `web/../../x`, `..` solo | Bloqueada |
| `$HOME/x` y cualquier palabra con `$` | Bloqueada |
| La ruta entera entre comillas | Bloqueada: se quitan antes de comparar |
| `/dev/null` como segundo archivo | Bloqueada |
| Dos archivos de **dentro** del proyecto | Pasa, y es correcto: git los toma como filtro y no muestra un archivo ignorado |
| `:/ruta` y `":(top)ruta"` | Pasan, y es correcto: siempre quedan dentro del repositorio |
| `main...HEAD`, `main..HEAD`, `HEAD:ruta` | Pasan, y es correcto |
| Comillas en medio, `\` como escape, llaves o comodines | Sin cubrir: SEC-6 |

**Efecto secundario aceptable:** un mensaje de commit del coder que empiece por `/` o contenga `$` se bloquea. Falla hacia el lado seguro.

## Foco 2: las 4 reglas `//` de `settings.json`
- **Alcance:** según la documentación de Claude Code, `//**/` vale en todas las unidades de disco, también en Windows. Las reglas de negación se cumplen en cualquier modo de permisos.
- **No estorban:** `.env.example` no coincide con ninguna.
- **Límite conocido:** cubren las herramientas de lectura y comandos como `cat`, no a un programa que abra el archivo por dentro. Por eso hacía falta también la regla de git.

## Resultado de las herramientas
| Revisión | Comando | Resultado |
|---|---|---|
| Secretos en el historial | `gitleaks git --redact --no-banner ..` (desde `web/`) | **0 en 248 commits** (ronda 1: 0 en 245) |
| Secretos en archivos | `gitleaks dir --redact --no-banner ..` (desde `web/`) | **8 avisos, los mismos de la ronda 1:** los 8 están en `web/.next/`, ignorada por git. 0 en archivos versionados |
| Dependencias (todas) | `npm audit` | 4 moderadas de desarrollo: DT-002, sin cambio |
| Dependencias (producción) | `npm audit --omit=dev` | 0, sin cambio |

## Checklist OWASP (solo los commits nuevos)
| # | Riesgo | Estado | Nota |
|---|---|---|---|
| 1 | Acceso a datos ajenos | No aplica | En `web/` solo cambió `src/db/pg-env.test.ts`, una prueba |
| 2 | Inyección | OK | `env-breakers.test.mjs` pasa los argumentos como lista. El script sigue entre comillas y sin `eval` |
| 3 | Secretos | Hallazgo | SEC-8 y SEC-9. Repositorio limpio |
| 4 | Dependencias vulnerables | OK | `package.json` y el lockfile no cambiaron |
| 5 | Autenticación y sesiones | No aplica | El diff no toca código de la app |
| 6 | Entradas del usuario | No aplica | El diff no toca código de la app |
| 7 | Configuración | OK | El diff no toca la CI, `next.config.ts` ni las cabeceras |
| 8 | Privacidad en logs | OK | La prueba nueva comprueba que el script no imprime valores |
| 9 | Inyección de prompt | No aplica | El diff no agrega IA ni llamadas de red |
| 10 | Datos de prueba | OK | Valores inventados en carpetas temporales, que se borran al terminar |
| — | Cadena de entrega | Hallazgo | SEC-8 y SEC-9 |

## Hallazgos nuevos
| # | Severidad | Origen | Archivo:línea | Qué pasa (tipo de fallo) | Cómo podría aprovecharse | Cómo se corrige |
|---|---|---|---|---|---|---|
| SEC-8 | Media | Preexistente | `.claude/agents/coder.md:25` (`"git add"` y `"git commit"`) | **Opciones de git que leen o suben un archivo ignorado, desde dentro del proyecto.** `git add -f` agrega archivos que `.gitignore` excluye; `git commit -F <archivo>` usa su contenido como mensaje; `--pathspec-from-file=<archivo>` lo lee como lista de rutas. Ninguna está prohibida. La regla nueva no aplica, porque la ruta es interna. No lo vi en la ronda 1 | Por error, los valores de `web/.env.local` podrían quedar en un commit, y el repositorio es público. El detector de secretos podría no avisar: hoy da 0 sobre ese archivo | En `coder.md:25`, agregar `"!-f"` `"!--force"` `"!-F"` `"!--file"` `"!--pathspec-from-file"`. Casos en `guards.test.mjs`: `git add -f web/.env.local`, `git commit -F web/.env.local` y `git add --pathspec-from-file=web/.env.local` bloqueados; `git add web/src` y `git commit -m "feat: x"` permitidos |
| SEC-9 | Baja | Del cambio (cierre incompleto de SEC-4) | `.claude/settings.json:11-14` | **Falta un nombre en la lista.** Las reglas para todo el disco no incluyen `.env` a secas; `Read(/**/.env)` solo vale dentro del proyecto. Yo tampoco lo pedí en la ronda 1 | Si algún día una carpeta hermana tiene un `.env`, un agente podría leerlo. El proyecto usa `.env.local`, así que hoy no hay un caso conocido | Agregar `"Read(//**/.env)"` y sumarlo al caso CA-16 |

## Notas para el Manager (no son hallazgos)
- **Corregir el consejo de la guarda** (`guard-bash-allowlist.mjs:89`): `:/ruta` falla con `_project`. Git respondió `Unimplemented pathspec magic '_'`, porque lee `:/_` como una orden especial. Lo que funciona siempre es `":(top)ruta"`, con comillas; lo usé en esta revisión. Conviene cambiarlo ya: los reportes de los agentes están en `_project`.
- **Las definiciones nuevas valen para sesiones nuevas.** Una sesión de agente abierta antes de `b285dff` conserva la lista vieja de opciones, como la mía. Hay que abrir agentes nuevos.
- **Borde de `env-breakers.sh:38`, muy improbable:** si un valor de varias líneas tiene una línea de solo letras y números que termina en `=`, esa línea se imprimiría. Ninguna variable de `.env.example` usa varias líneas.

## Deuda técnica propuesta (Media / Baja)
- DT-propuesta — SEC-8: el coder puede meter `.env.local` en un commit — Media — en T-018 si se toca la guarda por la nota del mensaje; si no, antes de lanzar al coder en VS-003.
- DT-propuesta — SEC-9: `Read(//**/.env)` — Baja — junto con SEC-8.
- DT-propuesta — SEC-5 y SEC-6, ya decididas — Baja — próximo lote de mantenimiento. Incluir los comodines en SEC-6.

## Lecciones propuestas
- **Una guarda de secretos se revisa por todas las salidas del archivo, no solo por la lectura.** `git add -f` y `git commit -F` no muestran el valor, pero lo publican. — Categoría: Secretos.
- **Un consejo dentro de un mensaje de bloqueo se prueba como el código.** `:/ruta` sonaba bien y falla justo en la carpeta más usada. — Categoría: Herramienta y guardas.

## Autorrevisión
**Rondas:** 2 · **Ronda 1:** 2 ❌ → (2) faltaba separar los 8 avisos por carpeta; corrí el detector sobre `.next` y dio los 8. (8) SEC-8 estaba entre Media y Baja; quedó la más alta, con su razón. · **Ronda 2:** 0 ❌

| # | Punto | Resultado | Evidencia |
|---|---|---|---|
| 1 | Las 10 filas de OWASP | ✅ | Los "No aplica" se comprobaron con `git diff d35c23e...HEAD --stat`: en `web/` solo cambió una prueba |
| 2 | Detector y auditoría, con la cifra comparada | ✅ | 0 en 248 (antes 0 en 245); 8 avisos (antes 8); 4 moderadas y 0 en producción, igual |
| 3 | Dependencias nuevas | ✅ | Ninguna en el diff |
| 4 | Código que recibe entradas | ✅ | Los commits nuevos no tocan código de la app. Leí completos los argumentos del script y la guarda |
| 5 | Cadena de entrega del diff | ✅ | 7 agentes, la guarda, `guards.test.mjs`, el script y su prueba, `settings.json` y el skill |
| 6 | Hallazgos anteriores, y herramientas completas | ✅ | Los 7 tienen estado. Detector y auditoría corridos completos |
| 7 | `archivo:línea` y origen | ✅ | SEC-8: los permisos `git add` y `git commit` aparecen también en el lado viejo del diff. SEC-9: las líneas 11-14 son de `b285dff` |
| 8 | Severidad con su paso de §4 | ✅ | SEC-8: paso 3 (riesgo real, exige un error poco probable y que después se suba la rama); con duda, la más alta (paso 5). SEC-9: paso 4 |
| 9 | Crítica o Alta alcanzable | ✅ (no aplica) | No hay ninguna |
| 10 | Comportamiento de herramientas con Context7 | ✅ | SEC-8: `/git/htmldocs`, git-add (`--force`, `--pathspec-from-file`) y git-commit (`-F`, `--file`). SEC-9 y foco 2: `/websites/code_claude`, permisos. El fallo de `:/_` lo vi en mi propia salida |
| 11 | Sin secretos ni ataques paso a paso | ✅ | Solo nombres de opciones y archivos. No usé `-v` ni `--log-level`, y no leí ningún `.env` con valores |
| 12 | Sin repetir un `DT` | ✅ | SEC-8 no está en DT-007 ni en DT-008, que tratan de mostrar el archivo, no de subirlo. DT-002 citada |
| 13 | Prueba del coder | ✅ (no aplica) | No hay Crítica ni Alta. Cada fila trae el texto exacto y sus casos |
| 14 | Prueba del usuario | ✅ | Los "Cómo podría aprovecharse" hablan de un commit público y de un archivo leído, sin jerga |

**No ejecuté** `guards.test.mjs` ni `env-breakers.test.mjs`: mi guarda no lo permite. El 21/21 y el 2/2 son los de `evidencia.md`. La CI del commit final la verifica el Manager.

STATUS: DONE
