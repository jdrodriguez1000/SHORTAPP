# DBG-002
**Pregunta:** ¿por qué el workflow "Página de avance" (`.github/workflows/status-page.yml`) falla de forma intermitente en `actions/deploy-pages@v5` con "No artifacts named github-pages were found", si `actions/upload-pages-artifact@v5` termina bien?
**Fecha:** 2026-12-10 · **Disparador:** (b) repetido + (d) herramienta o entorno · **Origen:** corridas 48334277165, 48549819749, 48575283785 (intentos 1 y 2), 48582118053 · **Tiempo usado:** ~24 min de 45

## Veredicto
**Causa probable** — En palabras sencillas: el paso de subida le entrega el paquete a GitHub y GitHub le responde "recibido, es el número X". Medio segundo después, el paso de publicación le pregunta a GitHub "¿qué paquetes tiene esta corrida?" y, a veces, la lista de GitHub **todavía no se ha actualizado** y responde "ninguno". El paso de publicación pregunta **una sola vez**, no espera ni vuelve a preguntar, y se rinde. Es una carrera entre "guardar" y "listar" del lado de GitHub (la lista se pone al día con un pequeño retraso que a veces es mayor que el tiempo entre los dos pasos), no un defecto de nuestro workflow ni de su configuración.
Técnicamente: `upload-artifact` (SHA `bbbca2dd…`, dentro de `upload-pages-artifact@v5`) finaliza el artefacto con ID; `deploy-pages@v5` hace una única consulta de metadatos del artefacto en la corrida 0,28–0,54 s después, recibe una respuesta válida con **0 artefactos** (no un error HTTP) y falla sin reintento.
**De quién es el arreglo:** **Manager** (herramienta / entorno; el workflow es cadena de entrega, riesgo alto) — el workflow debería tolerar ese retraso: dar unos segundos entre la subida y la consulta (por ejemplo, separar subida y despliegue en dos jobs con `needs:`, como la plantilla oficial de GitHub Pages, o un reintento acotado del despliegue) y, mientras tanto, volver a lanzar con `workflow_dispatch` cuando falle. No escribo el arreglo.

## Reproducción
- No se puede reproducir localmente: el fallo vive en la API de artefactos de GitHub y mi guarda no permite `gh` ni la API (correcto según el paquete).
- Conteo del Manager: **falló 5 de 18** ejecuciones (incluye el re-intento). Las 3 últimas (ccc0e12 ×2 y 02e3052) fallaron seguidas, todas el 2026-12-10 entre 15:02Z y 15:35Z.
- Contexto: push a `main`, mismo workflow sin cambios, `ubuntu-latest`, githubstatus.com operativo.

## Bitácora
| # | Hipótesis | Experimento (comando) | Resultado | Conclusión |
|---|---|---|---|---|
| 0 | Causas ya conocidas (skill §5, `lessons.md` Herramienta) | Lectura de `.claude/skills/debugging-method/SKILL.md` §5 y `_persistence/lessons.md` líneas 20–59 | Ninguna causa conocida trata de GitHub Actions, Pages ni artefactos (las más cercanas son "Falla una vez y luego pasa tres: llevar el conteo" y "corte de red no es defecto hasta demostrarlo") | No hay causa previa; se lleva el conteo (5/18) |
| 1 | El workflow cambió entre corridas | `git show 0f06293`, `git show --stat 86a7e2f`; Read de `.github/workflows/status-page.yml` | Esos commits solo tocan `_persistence/progress.md`; el workflow es el mismo | Refutada: no hubo cambios en el workflow |
| 2 | Una versión distinta de las acciones (tag `@v5` movido) | Grep `SHA:` en los 7 `.log` | En las 7 (fallidas y exitosas): checkout `3d3c42e5…`, configure-pages `45bfe019…`, upload-pages-artifact `fc324d35…`, deploy-pages `368f8252…`, upload-artifact `bbbca2dd…` | Refutada: versiones idénticas |
| 3 | El artefacto se sube con otro nombre o vacío en las fallidas | Grep de `name: github-pages`, `artifact_name:`, `retention-days:`, `overwrite:`, `there will be N file`, `successfully finalized` en los 7 `.log` (conteo: 9 coincidencias en cada archivo) | En todas: nombre `github-pages`, retención 1, `overwrite: false`, 1 archivo, ~4,5–4,8 KB, y "Artifact github-pages successfully finalized. Artifact ID …" (fallidas: 16298394210, 16407672161, 16419486082, 16419725907, 16423346370) | Refutada: la subida es igual y termina con ID en las fallidas |
| 4 | Depende del runner (región o imagen) | Grep `Region:`, `Version: 2026…`, `Image:` en los 7 `.log` | Fallidas: westus, eastus2, westus2, eastus, westus; imágenes 20261207.23.1 y 20261129.15.1. Exitosas: centralus, westus2; imagen 20261129.15.1 | Refutada: westus2 y la imagen 20261129.15.1 aparecen en ambos grupos |
| 5 | `deploy-pages` recibe un error de la API (no una lista vacía) | Read de `run-48582118053.log` líneas 214–222 | "Fetching artifact metadata…" → "Found 0 artifact(s)" → error. Una sola consulta, sin reintento; la propia acción sugiere "re-run the deployment at a later time" | La API respondió bien pero con la lista vacía: el artefacto todavía no aparece en la lista |
| 6 | Carrera entre "finalizado" y "listado": si fuera determinista, las fallidas tendrían menos tiempo entre los dos pasos | Diferencia entre "successfully finalized" y "Fetching artifact metadata" en cada `.log` | Fallidas: 0,494 · 0,284 · 0,469 · 0,317 · 0,543 s. Exitosas: 0,300 · 0,473 s | Los rangos se cruzan: con ~0,3–0,5 s a veces la lista ya está al día y a veces no. Compatible con un retraso **variable** de GitHub al actualizar la lista; nuestro lado no cambia nada entre fallidas y exitosas |
| 7 | Configuración de Pages incorrecta | Read de `pages-config.json` | `build_type: workflow`, `public: true`, `https_enforced: true` | Refutada: correcta, y las exitosas usan la misma |
| 8 | Documentación vigente de `deploy-pages` | `npx ctx7@latest library "deploy-pages" …`, `npx ctx7@latest library "actions/deploy-pages" …`, `npx ctx7@latest docs /websites/github_en_actions "list workflow run artifacts…"` | Context7 no tiene el repositorio `actions/deploy-pages`; la documentación de Actions solo confirma que `run_id` no cambia entre intentos y que existe `GITHUB_RUN_ATTEMPT` | Sin dato nuevo; se agotó el máximo de 3 consultas de Context7 |

**Dato que no encaja del todo:** en el intento 2 de 48575283785 la consulta también halló 0, aunque el artefacto del intento 1 (ID 16419486082) llevaba ~52 s subido. Eso cuadra si la lista se filtra por intento (no verificado) o si a esa hora GitHub tenía el retraso aumentado (las 3 fallas seguidas de 15:02Z–15:35Z apuntan a un episodio, aunque githubstatus.com no lo reportara). Por eso queda "probable" y no "confirmada".

## Prueba en rojo
No aplica: el fallo vive en la API de artefactos de GitHub. Demostrarlo exige correr un workflow en GitHub o llamar la API con `gh`, y ninguno de los dos está permitido para mí. Por eso el veredicto máximo es "probable" (lo previó el paquete).

## Siguiente experimento
Lo corre el Manager con `gh` (unos 15–25 min). **Los artefactos vencen a 1 día**: los pasos 1 y 2 deben correrse antes del 2026-12-11 ~15:35Z.
1. `gh api repos/jdrodriguez1000/SHORTAPP/actions/runs/48582118053/artifacts` → si ahora aparece `github-pages` con ID 16423346370, el artefacto sí existía y solo faltaba que la lista se actualizara (apoya la hipótesis). Si no aparece nunca, la hipótesis se refuta (el artefacto no queda ligado a la corrida).
2. `gh api "repos/jdrodriguez1000/SHORTAPP/actions/runs/48575283785/artifacts?name=github-pages"` → si salen los dos IDs (16419486082 y 16419725907), el filtro no es por intento y el intento 2 sufrió el mismo retraso; si sale uno solo, la lista sí se filtra por intento.
3. `gh run rerun 48582118053 --debug` → el registro de depuración de `deploy-pages` muestra la petición y la respuesta de la consulta; anotar si pasa o falla.
4. **Prueba en rojo que lo confirmaría** (necesita que el Manager cree un workflow temporal en una rama, solo `workflow_dispatch`): subir un artefacto con `actions/upload-artifact` y en el paso siguiente consultar `gh api repos/{repo}/actions/runs/${{ github.run_id }}/artifacts` en un ciclo cada 0,25 s hasta ver 1, anotando a qué tiempo pasa de 0 a 1. Correrlo 10 veces: si en alguna la primera lectura da 0 y luego 1, la causa queda confirmada.

## Otros hallazgos
- `deploy-pages@v5` muestra `DeprecationWarning: The punycode module is deprecated` (en todas las corridas). Inofensivo hoy; no lo investigué.
- En las corridas 48334277165, 48549819749, 48554160582 y 48557927816 los nombres de paso del registro salen como `UNKNOWN STEP` (formato de descarga de `gh`); no afecta el análisis.

## Lecciones propuestas
- Un paso de GitHub Actions que lee algo que el paso anterior acaba de crear (artefactos, despliegues) puede no verlo todavía; si la acción no reintenta, el workflow debe dar margen o reintentar, y una falla "No artifacts named … were found" tras una subida exitosa no es un defecto del workflow. — Explica 5 de 18 fallas sin cambios de nuestro lado.
- Para el debugger de herramientas en la nube, pedir en el paquete la salida de la API (`gh api …/artifacts`) junto con los registros, antes de que venzan los artefactos (retención de 1 día). — Sin eso el veredicto se queda en "probable".

## Autorrevisión
**Ronda única** · **Tiempo usado:** ~3 min (releído desde el disco)

| # | Exigencia del método | Resultado | Evidencia |
|---|---|---|---|
| 1 | Bitácora completa (§2, §5) | ✅ | Fila 0 revisa primero §5 y `lessons.md` Herramienta; filas 1–8 tienen comando o lectura y su resultado tal cual (SHA, ID, región, tiempos). La reproducción está documentada como imposible aquí, con el conteo del Manager (5/18) |
| 2 | Veredicto honesto y dueño del arreglo (§6) | ✅ | "Probable", no "confirmada", porque no hay prueba en rojo; se dice qué la confirmaría (Siguiente experimento §4) y el dato que no encaja (intento 2). Dueño: Manager (herramienta/entorno). No escribí el arreglo ni toqué el workflow |
| 3 | Tiempo dentro del máximo (§3) | ✅ | ~24 min de 45 |

STATUS: DONE

## Verificación del Manager (2026-12-10)
- Siguiente experimento 1: `gh api .../runs/48582118053/artifacts` → `total_count 1`, `16423346370 github-pages 2026-12-10T15:35:03Z`: el artefacto existía; solo faltaba en la lista cuando `deploy-pages` consultó.
- Siguiente experimento 2: `.../runs/48575283785/artifacts?name=github-pages` → 1 solo (16419725907, el del intento 2): la lista se filtra por intento, lo que explica el "dato que no encaja".
- Relanzar con `workflow_dispatch` (48587390442, 16:01Z) **también falló** igual ("Found 0 artifact(s)" 0,12 s después de consultar), y luego la API lista 1 artefacto. Conteo: 6 de 19, 4 seguidas. Relanzar ya no es un remedio fiable.
- Veredicto aceptado como **probable** (sin prueba en rojo posible con las guardas del debugger); dueño del arreglo: Manager, con aprobación del usuario.
