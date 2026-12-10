# DBG-002 - security

# Revisión de seguridad — DBG-002 (lote de mantenimiento) — ronda 1
**Fecha:** 2026-12-10 · **Rama revisada:** `chore/DBG-002-pages-dos-jobs` vs. `main` (`ef91496`) · **Commit revisado:** `3942b5b`

## Resumen
Sin hallazgos Críticos ni Altos: **no bloquea**. El cambio solo parte el workflow de la página de avance en dos jobs (`subir` y `publicar`); el código que se ejecuta y los permisos del token son los mismos de antes, y se sigue publicando **solo** `status.html`. Hay **2 hallazgos Baja, ambos preexistentes** (permisos a nivel de workflow en vez de por job, y acciones fijadas por etiqueta en vez de SHA), propuestos como deuda. Secretos: 0 (rango de la rama, historial completo y carpeta).

## Resultado de las herramientas
| Revisión | Comando | Resultado |
|---|---|---|
| Secretos en el rango de la rama | `gitleaks git --redact --no-banner --log-opts=main..HEAD .` | **0 hallazgos** en 1 commit (`3942b5b`) |
| Secretos en el historial | `gitleaks git --redact --no-banner .` | **0 hallazgos** en 146 commits. Antes: 0 en 102 (VS-001, ronda 2 de seguridad): sin cambio |
| Secretos en los archivos | `gitleaks dir --redact --no-banner .` | **0 hallazgos** (~2,17 MB). En VS-001 fueron 13, todos en archivos ignorados (`web/.env.local`, `web/.next/`); esta carpeta de trabajo no los tiene, así que la cifra no es comparable 1 a 1, pero hay **0 en archivos versionados** igual que antes |
| Dependencias | `npm audit` | **No aplica**: el diff solo toca `.github/workflows/status-page.yml` (`git diff main...HEAD`); no cambia `web/package.json` ni el lockfile |
| Documentación vigente | Context7 `/websites/github_en_actions` (2 consultas) | `id-token: write` solo permite pedir el token OIDC y "no da permiso de escribir ningún recurso"; los permisos se pueden fijar por job (`jobs.<job_id>.permissions`); GitHub recomienda fijar acciones a un SHA completo y acepta la etiqueta solo si se confía en el creador, advirtiendo que una etiqueta "puede moverse o borrarse" |

## Checklist OWASP
| # | Riesgo | Estado | Nota |
|---|---|---|---|
| 1 | Acceso a datos ajenos | No aplica | El diff no toca `web/` (ni rutas, ni acciones de servidor, ni consultas). El workflow no lee datos de usuarios: publica una página estática de avance |
| 2 | Inyección | OK | El único `run:` (líneas 36–38) es `mkdir`/`cp` con rutas fijas, sin `${{ }}`. La única expresión es `steps.despliegue.outputs.page_url` en `environment.url` (línea 52), que no pasa por la consola y sale de la acción oficial. No hay entradas de `workflow_dispatch` ni datos de PR/issues |
| 3 | Secretos | OK | gitleaks 0 (rango, historial y carpeta). El workflow no usa `secrets.*`; solo el `GITHUB_TOKEN` automático |
| 4 | Dependencias vulnerables | OK (con hallazgo SEC-2) | No hay paquetes npm nuevos. Las "dependencias" del workflow son 4 acciones oficiales de `actions/*`, **sin cambio de versión** en el diff (`checkout@v7`, `configure-pages@v6`, `upload-pages-artifact@v5`, `deploy-pages@v5`). Están fijadas por etiqueta, no por SHA: SEC-2 (Baja, preexistente) |
| 5 | Autenticación y sesiones | No aplica | El diff no toca inicio de sesión ni sesiones. Del token del workflow se habla en la fila 7 y en SEC-1 |
| 6 | Entradas del usuario | No aplica | El workflow no recibe entradas: los disparadores son `push` a `main` (con `paths`) y `workflow_dispatch` sin `inputs` (líneas 5–11) |
| 7 | Configuración | OK (con hallazgo SEC-1) | **Qué se publica:** checkout disperso de solo `_project/status.html` (líneas 32–33, modo no-cono = solo ese archivo), copia a `sitio/index.html` y se sube **solo** `sitio` (línea 44): nada más del repositorio. **Disparadores:** sin `pull_request` ni `pull_request_target`, así que un fork no puede correrlo con el token; `workflow_dispatch` exige permiso de escritura en el repositorio (solo el dueño). **Entorno:** `github-pages` sigue en el job que despliega (`publicar`, líneas 50–52); el job `subir` no lo necesita porque no despliega. No pude ver la regla de ramas del entorno (mis herramientas no incluyen `gh`): queda para la verificación del Manager si la quiere. **Permisos:** iguales a antes, a nivel de workflow; ahora el job `subir` (que no despliega) también recibe `pages: write` e `id-token: write`: SEC-1 (Baja). **Concurrencia:** `group: pages`, `cancel-in-progress: true` sin cambio; no es de seguridad, pero con dos jobs una corrida nueva puede cancelar otra a mitad del despliegue (la plantilla de GitHub usa `false` para dejar terminar un despliegue de producción). Lo anoto para el Manager, no como hallazgo |
| 8 | Privacidad en logs | OK | El workflow no imprime nada propio; los registros de las acciones oficiales no muestran el token (GitHub lo enmascara). `status.html` es pública por diseño (D-014) |
| 9 | Inyección de prompt | No aplica | No hay IA en el workflow ni en el diff |
| 10 | Datos de prueba | No aplica | El diff no agrega pruebas ni toca bases de datos |
| — | Cadena de entrega | OK | Archivo único del diff revisado completo (56 líneas). Lo que corre en `subir` es exactamente lo que antes corría en el job único (mismas acciones, mismo `run:`), con los mismos permisos: **la división no amplía lo que puede hacer ningún paso**. El job `publicar` solo ejecuta `deploy-pages`. `needs: subir` impide publicar si la subida falla |

## Hallazgos
| # | Severidad | Origen | Archivo:línea | Qué pasa (tipo de fallo) | Cómo podría aprovecharse | Cómo se corrige |
|---|---|---|---|---|---|---|
| SEC-1 | Baja | Preexistente | `.github/workflows/status-page.yml:13-16` | **Permisos más amplios de lo necesario (mínimo privilegio):** `contents: read`, `pages: write` e `id-token: write` están a nivel de workflow, así que los reciben los dos jobs. El job `subir` no despliega y no necesita `id-token: write`; `publicar` no hace checkout y no necesita `contents: read`. No es "del cambio": esas líneas no están en el diff y antes los mismos pasos tenían los mismos permisos en el job único; la división solo hace visible que ahora se pueden separar | Si una de las acciones de `subir` llegara a estar comprometida, tendría a mano un permiso para publicar en la página que no le hace falta; hoy el impacto máximo sería cambiar la página pública de avance (no hay secretos ni escritura en el código) | Quitar el bloque de las líneas 13–16 y poner `permissions: {}` a nivel de workflow; en `subir`: `contents: read` y `pages: read` (lectura de la configuración de Pages para `configure-pages`); en `publicar`: `pages: write` e `id-token: write`. **No verifiqué en Context7** que `configure-pages` funcione con `pages: read` (no está en su documentación indexada): si falla con ese permiso, subirlo a `pages: write` solo en `subir`. Comprobar con una corrida por `workflow_dispatch` |
| SEC-2 | Baja | Preexistente | `.github/workflows/status-page.yml:30,40,42,55` (y `ci.yml:39,41,63`) | **Acciones fijadas por etiqueta y no por SHA:** `@v7`, `@v6`, `@v5` pueden moverse a otro código sin que el repositorio cambie. Son acciones oficiales de GitHub (`actions/*`), que su documentación considera aceptable por etiqueta si se confía en el creador. Esas líneas no cambian de versión en el diff | Si alguien tomara control del repositorio de una de esas acciones y moviera la etiqueta, la próxima corrida ejecutaría su código con el token del workflow (en este workflow: publicar en la página de avance) | Reemplazar cada `@vN` por el SHA completo de 40 caracteres de esa versión, con la etiqueta en un comentario (`@<sha> # v5`), verificando que el SHA sea del repositorio oficial y no de un fork. El reporte del debugger (fila 2) ya registró los SHA con que corrieron (abreviados; hay que tomar el completo). Hacerlo junto en `status-page.yml` y `ci.yml` |

## Deuda técnica propuesta (Media / Baja)
- DT-propuesta — Permisos del token por job en `status-page.yml` (SEC-1): `permissions: {}` arriba; `subir` con `contents: read` + `pages: read`; `publicar` con `pages: write` + `id-token: write` — Baja — puede ir en este mismo lote si el Manager quiere (es poco y se comprueba con la misma corrida que valida DBG-002), o en el lote de mantenimiento de DT-007/DT-008.
- DT-propuesta — Fijar las acciones de GitHub por SHA completo en `status-page.yml` y `ci.yml` (SEC-2) — Baja — lote de mantenimiento de DT-007/DT-008 (cadena de entrega).

## Lecciones propuestas
- Al partir un workflow en varios jobs, revisar los permisos **por job**: los que estaban a nivel de workflow los heredan todos, también el job que no los necesita. — Categoría Herramienta y guardas (cadena de entrega).

## Autorrevisión
**Rondas:** 2 · **Ronda 1:** 2 ❌ → (a) la fila "Cadena de entrega" no decía explícitamente que la división no amplía permisos de ningún paso: lo agregué; (b) SEC-1 recomendaba `pages: read` como si estuviera verificado: lo marqué como no verificado en Context7 y di el plan B · **Ronda 2:** 0 ❌

| # | Punto | Resultado | Evidencia |
|---|---|---|---|
| 1 | Las 10 filas de OWASP, con cada "No aplica" justificado | ✅ | Filas 1, 5, 6, 9, 10: el diff (`git diff main...HEAD`) solo toca `.github/workflows/status-page.yml`; sin `web/`, sin IA, sin pruebas, sin `inputs` |
| 2 | Detector de secretos y auditoría, con cifra comparada | ✅ | gitleaks rango 0 (1 commit), historial 0 en 146 (antes 0 en 102), carpeta 0 (antes 13 en ignorados, carpeta distinta). `npm audit` no aplica: sin cambios de dependencias (el paquete del Manager también lo dice) |
| 3 | Dependencias nuevas en el plan y en `decisions.md` | ✅ | No hay nuevas: las 4 acciones ya estaban, mismas etiquetas (contexto del diff). El workflow está respaldado por D-014 |
| 4 | Todo el código que recibe entradas | ✅ | El workflow no recibe entradas (fila 6); no hay hallazgos de breakers en este lote |
| 5 | Cadena de entrega revisada buscando cómo rodearla | ✅ | `status-page.yml` completo (56 líneas): disparadores, permisos, `run:`, expresiones, `needs`, entorno, qué carpeta se sube |
| 6 | Hallazgos de rondas anteriores | ✅ | No aplica: ronda 1 |
| 7 | Cada hallazgo con `archivo:línea` real y origen contra el diff | ✅ | SEC-1 líneas 13–16 y SEC-2 líneas 30, 40, 42, 55 existen (Read del archivo); ninguna aparece como línea `+`/`-` en el diff → Preexistente |
| 8 | Cada severidad cita su paso de §4 | ✅ | Ambas Baja por el paso 4 (buena práctica sin riesgo directo hoy: el token solo puede publicar la página pública de avance, sin secretos ni escritura en el código). Paso 3 descartado: no es un riesgo real con las acciones oficiales actuales |
| 9 | Críticas/Altas explotables y alcanzables | ✅ | No hay Críticas ni Altas |
| 10 | Comportamiento de herramientas verificado en Context7 | ✅ | `id-token: write`, permisos por job y fijación por SHA: `/websites/github_en_actions`. Lo no verificado (`configure-pages` con `pages: read`) está dicho como tal en SEC-1 |
| 11 | Ningún secreto ni ataque paso a paso | ✅ | Relectura: no hay valores; las columnas "Cómo podría aprovecharse" son una frase sin pasos |
| 12 | Ningún hallazgo repite un `DT` | ✅ | Lectura completa de `_project/tech-debt.md` (DT-001 a DT-017): ninguno trata permisos ni fijación de acciones del workflow |
| 13 | Prueba del coder | ✅ | No hay Críticas/Altas; aun así, SEC-1 da los permisos exactos por job y SEC-2 el formato exacto |
| 14 | Prueba del usuario | ✅ | Las dos frases hablan de "publicar en la página de avance", sin jerga de tokens más allá del nombre |

STATUS: DONE
