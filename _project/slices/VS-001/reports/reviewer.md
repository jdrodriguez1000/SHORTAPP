# Ronda 1
**Revisión de calidad — VS-001 — ronda 1** · **Fecha:** 2026-12-09 · **Rama revisada:** `feature/VS-001-acortar-y-abrir` (hasta `7010ac6`) vs. `main` · **Nivel:** Alto (slice completa)

## Resumen
La slice está bien construida. El TDD se ve en todos los pasos. Complejidad, tipos y duplicación del código de la app están sin problemas, y las pruebas del coder y del tester son de muy buena calidad (aserciones exactas, bordes, "no se guardó nada"). Encontré **3 Bloqueantes, 6 Refactor futuro y 1 Deuda técnica**, todos **del cambio**; no hay hallazgos preexistentes.
- **El Bloqueante más serio es una regresión de R1-1.** Desde que la dirección se normaliza con `new URL`, una dirección válida con muchas letras con tilde o ñ ya no se puede guardar (responde 500).
- **Los otros dos Bloqueantes son pequeños.** Ninguna prueba ejercita un borde del contrato (la petición sin `Content-Type`), y la marca "ShortApp" está escrita fuera del único archivo de textos.
- **Mutación:** 93,5 % en total sin contar `proxy.ts`, que solo lo cubren las E2E. Hay **3 grupos de sobrevivientes marcados "Sería bloqueante"**: las credenciales en la dirección, la clave sin `:` y el `Content-Type` ausente. Este último es el mismo caso que el Bloqueante 2.

## Resultado de las herramientas
| Revisión | Comando (desde `web/`) | Resultado |
|---|---|---|
| 1. Duplicación | `npx -y jscpd@5.4.3 src --min-lines 10` y `npx -y jscpd@5.4.3 src tests --min-lines 10` | **Código de la app: 0 clones.** En pruebas hay 8 clones: 2 en `src` (la preparación de la base en `schema.test.ts`, `create-link.test.ts` y `create-link-handler.test.ts`, de 11 a 13 líneas) y 6 en los archivos de capturas del tester (de 11 a 12 líneas). Ver hallazgos 6 y 7 |
| 2. Complejidad | `npx eslint src --rule "complexity: [error, 10]"` | **0 errores y 0 avisos** (sin salida) |
| 3. Código sin uso | `npx -y knip@6.53.0` y `npx -y knip@6.53.0 --production` | **No hay dependencias ni archivos de la app sin uso.** Detalle: <ul><li>Hay dos tipos exportados que nadie usa fuera de su archivo: `Link` (`create-link.ts:8`; lo nombra el contrato §5.1) y `LinkInputErrors` (`validate-link-input.ts:3`; ver hallazgo 4).</li><li>Las 29 exportaciones sin uso de las ayudas del tester no se reportan: son ganchos para sus corridas de referencia y de daños (L-029).</li><li>`--production` marca como "sin uso" `src/db/test-db.ts` y las ayudas de `tests/`. Es lo esperado: ese código no llega a producción.</li></ul> |
| 4. Fuera de alcance | `git log --name-only --oneline main..HEAD` cruzado con el plan §3 y §7.3 | Ningún archivo agrega comportamiento fuera del plan. Ver el mapa de archivos |
| 5. Tipos | `npx tsc --noEmit` | **0 errores** |
| 6. Calidad de las pruebas | Lectura de las 8 pruebas del coder y de las del tester (lista en la autorrevisión, punto 3); `npx vitest run --maxWorkers=2` y `npx vitest run --maxWorkers=1` | <ul><li>Con `--maxWorkers=2`: **228 de 248**. Los 20 fallos son todos tiempos agotados al crear PGlite (`Hook timed out in 10000ms` o `Test timed out in 20000ms`); ninguno es una aserción. El security corría en paralelo.</li><li>Con `--maxWorkers=1`: **248 de 248** en 159,7 s.</li><li>Hallazgos 2, 6 y 10.</li></ul> |
| 7. TDD visible | `git log --oneline main..HEAD`, más `git show` y `git diff` de los commits de prueba | Cumple en todos los pasos (tabla abajo) |
| 8. Reglas del proyecto | Lectura del diff contra project-context, C-001 a C-018 y el plan §5 y §6 | Hallazgos 1 y 3 |
| 9. Legibilidad | Lectura | 3 pegas menores (en su sección) y hallazgos 5 y 8 |
| 10. Mutación | Stryker 10.1.1 (D-024), en dos grupos de 4 archivos, con `--concurrency 2 --timeoutMS 60000 --dryRunTimeoutMinutes 20` | Las dos corridas iniciales pasaron (243 pruebas). Ver "Pruebas de mutación" |

### TDD visible por paso
| Paso | Prueba primero | Código | Nota |
|---|---|---|---|
| P-1 | `7bd6ebb test(acceptance)` | `3424d1d feat(P-1)` | — |
| P-2 | Rojo de la CI en la rama temporal (`evidence/lote-1/ci-rojo-p2.md`) | `6a3fb0c ci(P-2)` | Paso de la cadena de entrega; lo hizo el Manager |
| P-3 | `5baa824 test(acceptance)`, `9968147 test(P-3)` | `4c8e87c`, `862e1d4 feat(P-3)` | — |
| P-4 | `608c13f test(acceptance)` | `d630c10 feat(P-4)` | — |
| P-5 | `91f285f test(P-5)` | `721662b feat(P-5)` | — |
| P-6 | `24f850a test(acceptance)`, `93ee96d test(P-6)` | `0c3d3be feat(P-6)` | — |
| P-7 | `a120cc2 test(acceptance)` | `03e641b feat(P-7)`, `c368c2a refactor(P-7)` | El refactor solo une un tipo |
| P-8 | `9e451e2 test(acceptance)`, `b53ee39 test(P-8)` | `eda3cc0`, `f1c9640 feat(P-8)` | — |
| P-9 | `9e451e2 test(acceptance)`, `99dcc1c test(P-9)` | `02a8e87 feat(P-9)` | El `feat` cambia una línea de `reserved-paths.test.ts`: es el detector que el plan pide definir dentro de la prueba. Las aserciones no cambian (`git diff 99dcc1c 02a8e87`) |
| P-10 | `a01b87f test(acceptance)` | — | Sin código de la app |
| R1-1 | `928a174 test(R1-1)` | `5ce2f2e feat(R1-1)` | — |
| R1-2 | `2d2b693 test(R1-2)` | `0506057 feat(R1-2)` | — |
| R1-3 | `1d7c3a8 test(acceptance)` | `ef3d3df feat(R1-3)` | — |

## Mapa de archivos
| Archivo | Paso(s) según los commits | ¿En el plan? | Nota |
|---|---|---|---|
| `web/src/app/[shortCode]/route.ts` | feat(P-9) | Sí (P-9) | DT-005, ya registrada: `getDb()` queda fuera del `try` |
| `web/src/app/admin/page.tsx` | feat(P-3), feat(P-4) | Sí (P-3, P-4) | — |
| `web/src/app/api/links/route.ts` | feat(P-6) | Sí (P-6) | DT-005 |
| `web/src/app/favicon.ico` | `f53d99c` (create-next-app) | Generado | Ícono de la plantilla, sin comportamiento |
| `web/src/app/layout.tsx` | `f53d99c`, feat(P-1) | Sí (P-1) | Hallazgo 3 |
| `web/src/app/page.tsx` | `f53d99c`, feat(P-1) | Sí (P-1) | — |
| `web/src/db/client.ts` | test(P-5), feat(P-5) | Sí (P-5) | — |
| `web/src/db/schema.ts` | test(P-5), feat(P-5) | Sí (P-5) | — |
| `web/src/db/schema.test.ts` | test(P-5) | Sí (P-5) | Hallazgo 6 |
| `web/src/db/test-db.ts` | test(P-5) | Sí (P-5) | — |
| `web/src/proxy.ts` | feat(P-3) | Sí (P-3) | Hallazgo 5 |
| `web/src/server/admin-auth.ts` | test(P-3), feat(P-3) | Sí (P-3) | Mutantes de la línea 27 |
| `web/src/server/admin-auth.test.ts` | test(P-3) | Sí (P-3) | — |
| `web/src/server/links/create-link-handler.ts` | test(P-6), feat(P-6), feat(P-8), feat(R1-2) | Sí (P-6, P-8, R1-2) | Hallazgo 5 |
| `web/src/server/links/create-link-handler.test.ts` | test(R1-2) | Sí (§4, fila "Ronda 1") | Hallazgos 2 y 6 |
| `web/src/server/links/create-link.ts` | test(P-6), feat(P-6), feat(P-8) | Sí (P-6, P-8) | — |
| `web/src/server/links/create-link.test.ts` | test(P-6), test(P-8), test(R1-1) | Sí (P-6) | Hallazgo 6 |
| `web/src/server/links/normalize-long-url.ts` | test(P-8), feat(P-8), feat(R1-1) | Sí (P-8, R1-1) | Hallazgo 1 y mutantes de la línea 9 |
| `web/src/server/links/normalize-long-url.test.ts` | test(P-8), test(R1-1) | Sí (P-8) | — |
| `web/src/server/links/open-short-link-handler.ts` | test(P-9), feat(P-9) | Sí (P-9) | Hallazgos 8 y 10 |
| `web/src/server/links/reserved-paths.test.ts` | test(P-9), feat(P-9) | Sí (P-9) | — |
| `web/src/server/links/short-code.ts` | test(P-6), feat(P-6) | Sí (P-6) | — |
| `web/src/server/links/short-code.test.ts` | test(P-6) | Sí (P-6) | — |
| `web/src/server/links/validate-link-input.ts` | test(P-6), feat(P-6) | Sí (P-6) | — |
| `web/src/server/links/validate-link-input.test.ts` | test(P-6) | Sí (P-6) | — |
| `web/src/ui/Alert.tsx` | feat(P-7) | Sí (P-7) | — |
| `web/src/ui/AppHeader.tsx` | feat(P-1) | Sí (P-1) | Hallazgo 3 |
| `web/src/ui/ShortUrlResult.tsx` | feat(P-7) | Sí (P-7) | — |
| `web/src/ui/ShortenForm.tsx` | feat(P-4), feat(P-7), refactor(P-7), feat(P-8) | Sí (P-4, P-7, P-8) | Hallazgo 4 |
| `web/src/ui/message-page-html.ts` | feat(P-3) | Sí (P-3) | — |
| `web/src/ui/texts.ts` | feat(P-3), (P-4), (P-7), (P-8), (P-9) | Sí (P-3 y siguientes) | — |
| `web/public/styles.css` | feat(P-1), (P-3), (P-4), (P-7), feat(R1-3) | Sí (P-1, P-3, P-4, P-7, R1-3) | — |
| `web/.env.example` | feat(P-3), feat(P-5) | Sí (P-3, P-5) | Solo nombres, sin valores |
| `web/.gitignore` | `f53d99c` | Manager (§2.5, paso 2) | — |
| `web/AGENTS.md` | `60342c8` chore | Manager (D-018) | Lo genera `next dev` |
| `web/README.md` | `f53d99c` | Generado (plantilla) | Hallazgo 7 |
| `web/drizzle.config.ts` | test(P-5) | Sí (P-5) | — |
| `web/drizzle/0000_create_links.sql` | feat(P-5) | Generado (drizzle-kit, P-5) | Hallazgo 1 (columna `varchar(2048)`) |
| `web/drizzle/meta/0000_snapshot.json`, `web/drizzle/meta/_journal.json` | feat(P-5) | Generado (drizzle-kit, P-5) | — |
| `web/eslint.config.mjs` | `f53d99c`, feat(P-1) | Sí (P-1) | Hallazgo 9 |
| `web/next.config.ts` | `f53d99c` | Generado (plantilla, sin opciones) | — |
| `web/package.json` | `f53d99c`, chore(P-1), ci(P-2), `8c06d94`, feat(P-5) | Sí (§5.6, P-5) / Manager | Las dependencias corresponden a D-021 y §2.3 |
| `web/package-lock.json` | `f53d99c`, `4e4f0ef`, `8c06d94` | Generado | — |
| `web/playwright.config.ts` | `f53d99c` | Manager (§5.6) | — |
| `web/tsconfig.json` | `f53d99c` | Generado | — |
| `web/vitest.config.mts` | `f53d99c`, `85bbddb` chore | Manager (§5.6, L-026) | — |
| `web/tests/acceptance/e2e/home.spec.ts`, `home-checks.ts`, `home.captures.spec.ts` | test(acceptance) `7bd6ebb`, `a01b87f` | Tester (P-1) | — |
| `web/tests/acceptance/e2e/admin-access.spec.ts`, `admin-access-checks.ts`, `admin-access.captures.spec.ts` | test(acceptance) `5baa824` | Tester (P-3) | Hallazgo 7 (capturas) |
| `web/tests/acceptance/e2e/admin-access-form.spec.ts`, `shorten-form.spec.ts`, `shorten-form-checks.ts`, `shorten-form.captures.spec.ts` | test(acceptance) `608c13f` | Tester (P-4) | Hallazgo 7 (capturas) |
| `web/tests/acceptance/e2e/shorten.spec.ts`, `shorten-checks.ts`, `shorten.captures.spec.ts` | test(acceptance) `a120cc2`, `9e451e2` | Tester (P-7, P-8) | Hallazgo 7 (capturas) |
| `web/tests/acceptance/e2e/shorten-duplicate-checks.ts`, `duplicate-open.captures.spec.ts`, `capture-support.ts`, `open-link.spec.ts`, `open-link-checks.ts` | test(acceptance) `9e451e2`, `a01b87f` | Tester (P-8, P-9) | Hallazgo 7 (capturas) |
| `web/tests/acceptance/e2e/published-journey.spec.ts`, `published-journey-checks.ts` | test(acceptance) `a01b87f` | Tester (P-10) | — |
| `web/tests/acceptance/e2e/review-round-1.spec.ts`, `review-round-1-checks.ts` | test(acceptance) `1d7c3a8` | Tester (§4, fila "Ronda 1") | — |
| `web/tests/acceptance/integration/create-link.test.ts`, `create-link-cases.ts`, `create-link-support.ts`, `short-code.test.ts`, `short-code-cases.ts` | test(acceptance) `24f850a` | Tester (P-6) | — |
| `web/tests/acceptance/integration/duplicates.test.ts`, `duplicates-cases.ts`, `open-link.test.ts`, `open-link-cases.ts`, `web/tests/acceptance/shared/texts-f002.ts` | test(acceptance) `9e451e2` | Tester (P-8, P-9) | — |
| `.github/workflows/ci.yml` | ci(P-2), ci(P-3), `8c06d94` | Manager (P-2, P-3, P-5) | Valores de prueba, no secretos |
| `.claude/agents/breaker-code.md`, `breaker-user.md`, `reviewer.md`, `security.md`; `.claude/skills/orchestrator-playbook/SKILL.md`, `review-checklist/SKILL.md`, `security-checklist/SKILL.md` | `4e6ca12` chore | Manager (D-024) | Guardas y listas de la revisión de cierre; están fuera del código de la app |
| `_project/slices/VS-001.md`, `_project/slices/VS-001/plan.md` | docs | Manager / planner | — |
| `_project/slices/VS-001/reports/` (`breaker-code.md`, `breaker-user.md`, `clasificacion-9c.md`, `coder.md`, `designer.md`, `tester.md`) | docs | Agentes / Manager | — |
| `_project/slices/VS-001/evidence/**` (238 archivos) | docs | Manager / tester | Capturas y salidas de corridas |

**Archivos del plan que no aparecen en el diff:** ninguno pendiente.
- `page.module.css`, `globals.css` y los `*.svg` de la plantilla entraron en `f53d99c`, y el Manager los borró en `4e4f0ef` (P-1, como pide el plan).
- `guards.test.mjs` (§2.5, paso 5) ya estaba en `main` (`8f5d037`).
- `status-page.yml` (§8) no es parte de VS-001.

## Hallazgos
| # | Tipo | Origen | Archivo:línea | Qué pasa (tipo de fallo) | Por qué importa | Sugerencia |
|---|---|---|---|---|---|---|
| 1 | **Bloqueante** (paso 1 del árbol: rompe el contrato §5.1.1 y §5.4, y A-009) | Del cambio (R1-1, `5ce2f2e`) | `web/src/server/links/normalize-long-url.ts:8-11` (con `web/drizzle/0000_create_links.sql:5`) | **Una dirección válida no se puede guardar porque su versión normalizada no cabe en la columna.**<ul><li>**Causa:** desde R1-1, `new URL` codifica cada carácter no ASCII de la ruta, de los parámetros y del fragmento (`ñ` pasa a ser `%C3%B1`, seis veces más largo). La validación solo mide `longUrl` (máximo 2048), pero `normalized_url` es `varchar(2048)`.</li><li>**Caso:** `longUrl = "https://ejemplo.com/" + "ñ".repeat(400)` (420 caracteres, válida), con la descripción `"Prueba"`. La versión normalizada mide 19 + 2401 = 2420 caracteres y la base la rechaza (`value too long for type character varying(2048)`).</li><li>**Resultado:** 500 `INTERNAL_ERROR`, y en pantalla "No se pudo crear el enlace. Revise su conexión…".</li><li>**Esperado:** 201 y 1 enlace guardado.</li><li>**Es una regresión:** antes de R1-1, `URL_PARTS` no codificaba y esa misma dirección se guardaba. Bastan unas 340 letras con tilde o ñ; no hace falta llegar a 2048.</li><li>**Relación con BRK-C-4:** es de la misma familia, que es un borde que espera para VS-005. Pero BRK-C-4 exigía 2048 caracteres y la letra `İ`; este lo abre R1-1 con texto común en español.</li></ul> | El dueño pega una dirección larga con tildes y la app le dice que revise su conexión. Por más que lo intente, el enlace no se puede crear. La corrección de la ronda rompió una regla del contrato: una dirección válida se guarda | **Antes de pasarlo al coder hace falta una decisión del Manager o del usuario.** Dos opciones: <ul><li>**(a)** Quitar el tope de `normalized_url` con una migración nueva. **Ojo:** el índice único normal (btree) de PostgreSQL no admite valores de más de unos 2700 bytes. Para direcciones muy largas haría falta además comparar un resumen, por ejemplo con un índice único sobre `md5(normalized_url)`.</li><li>**(b)** Medir el largo de A-009 también sobre la versión normalizada y responder 400 `TOO_LONG`. Esto cambia el contrato.</li></ul>Con la decisión tomada, falta una prueba: el caso de arriba debe dar 201 y 1 enlace (o el 400 exacto, según la decisión), y la misma dirección enviada otra vez debe dar 409 |
| 2 | **Bloqueante** (paso 1: falla el umbral de la revisión 6, "cubren los bordes") | Del cambio (R1-2, `2d2b693`) | `web/src/server/links/create-link-handler.test.ts:34`. La línea que esa prueba debería vigilar es `create-link-handler.ts:14` (`?? ""`) | **Un borde del contrato no tiene prueba, y una prueba dice cubrirlo sin hacerlo.**<ul><li>El contrato §5.4 dice que una petición **sin** el encabezado `Content-Type` da 400 `INVALID_BODY`.</li><li>El caso `[undefined]` no lo prueba: `new Request(url, { body: "<texto>" })` agrega por su cuenta `Content-Type: text/plain;charset=UTF-8`, así que repite el caso `text/plain`. El coder lo avisó en su nota de la ronda 1.</li><li>Ninguna otra prueba, ni del coder ni del tester, manda un POST sin `Content-Type`.</li><li>La mutación lo confirma: el mutante `?? "Stryker was here!"` queda **sin cobertura**.</li></ul> | Si alguien quita el `?? ""`, una petición sin tipo (por ejemplo, `curl` sin `-H`) respondería 500 en vez de 400, y ninguna prueba lo notaría. Además, una prueba cuyo nombre promete algo que no hace engaña a quien la lea después | Cambiar el caso `[undefined]` para que el cuerpo vaya como bytes, que no agregan tipo: `new Request("https://app.test/api/links", { method: "POST", headers: { Authorization: AUTHORIZATION }, body: new TextEncoder().encode(BODY) })`. Antes, afirmar `expect(request.headers.get("content-type")).toBeNull()` como control. **Esperado:** 400, cuerpo exacto `{"error":"INVALID_BODY"}`, `Cache-Control: no-store` y 0 enlaces |
| 3 | **Bloqueante** (paso 1: rompe la regla del plan §6, "los textos viven en un solo archivo") | Del cambio (P-1, `3424d1d`) | `web/src/ui/AppHeader.tsx:9` y `web/src/app/layout.tsx:4` | **Hay texto de pantalla fuera del único archivo de textos.**<ul><li>El plan §6 dice que los textos viven solo en `web/src/ui/texts.ts`, y `texts.ts:1` lo repite ("Único archivo de textos de la app").</li><li>Sin embargo, la marca `ShortApp` está escrita a mano en `AppHeader.tsx:9` (panel e inicio), y el título de la pestaña del inicio en `layout.tsx:4`. Eso pasa aunque `texts.brand` ya existe y lo usan las páginas de mensaje (`message-page-html.ts`).</li><li>El coder lo dejó anotado como pendiente en el lote 3 (`coder.md:97`), porque `AppHeader.tsx` no estaba en el mapa de archivos de P-3. Nadie lo programó después.</li><li>**Caso:** si `texts.brand` cambia, "Acceso restringido" y "Enlace no encontrado" muestran la marca nueva, pero el panel y el inicio siguen con la vieja.</li></ul> | Dos fuentes para el mismo texto terminan diciendo cosas distintas. Además, el comentario de `texts.ts` afirma algo que el código no cumple | <ul><li>En `AppHeader.tsx:9`, usar `{texts.brand}` (importando `texts`).</li><li>En `layout.tsx:4`, usar `title: texts.brand`, o un `texts.home.tabTitle` si se prefiere separar el título de §6.3.</li><li>SMOKE-1 y las pruebas de las páginas de mensaje deben seguir en verde.</li></ul> |
| 4 | Refactor futuro (paso 3) | Del cambio (P-7) | `web/src/ui/ShortenForm.tsx:50-52` | **Los tipos del contrato están copiados en vez de importados.** `LinkInput` y `FieldErrors` repiten `LinkInput` y `LinkInputErrors` de `validate-link-input.ts:1-6`. Por eso knip marca `LinkInputErrors` como exportación sin uso | Si una slice agrega un código de error en el servidor, el formulario sigue compilando y mostraría un mensaje vacío. Con el tipo importado, TypeScript avisaría | `import type { LinkInput, LinkInputErrors } from "@/server/links/validate-link-input"`. Un `import type` no lleva código del servidor al navegador |
| 5 | Refactor futuro (paso 3) | Del cambio (P-3, P-6) | `web/src/proxy.ts:21` y `web/src/server/links/create-link-handler.ts:40` | **Un valor del contrato está repetido en dos lugares:** `'Basic realm="ShortApp", charset="UTF-8"'` | En VS-002 se retira la clave temporal; si ese valor cambia, es fácil olvidar uno de los dos lugares | Exportar una constante desde `admin-auth.ts` y usarla en los dos |
| 6 | Refactor futuro (paso 3) | Del cambio (P-5, P-6, R1-2) | `web/src/db/schema.test.ts:20-32`, `web/src/server/links/create-link.test.ts:10-22` y `web/src/server/links/create-link-handler.test.ts:16-26` | **La preparación de estas pruebas está repetida y es lenta por diseño.** jscpd encontró 2 clones, de 11 y 13 líneas.<ul><li>Las tres crean un PGlite **nuevo para cada prueba** en `beforeEach`.</li><li>En mi corrida con `--maxWorkers=2`, los tres archivos fallaron justo en ese `beforeEach` (`Hook timed out in 10000ms`).</li><li>El tester ya resolvió esto en sus pruebas con una base por archivo (L-028: pasaron de 325 s a 17 s).</li></ul> | Es la causa más probable de una parte del fallo conocido de `npm test` en el portátil. El debugger está pendiente y conviene pasarle este dato | Usar una base por archivo y vaciar la tabla antes de cada prueba, como hace `withDb` en `create-link-support.ts`, en un apoyo compartido de `src/` |
| 7 | Refactor futuro (paso 3) | Del cambio | **Capturas:** `web/tests/acceptance/e2e/admin-access.captures.spec.ts:21-32`; el mismo bloque está en `duplicate-open.captures.spec.ts`, `shorten-form.captures.spec.ts` y `shorten.captures.spec.ts`. **README:** `web/README.md:1-36` | **Dos problemas distintos:** <ul><li>**Duplicación en los archivos de capturas:** 6 clones de 11 a 12 líneas (tamaños, modos y el bucle de captura).</li><li>**Un documento contradice el código:** el README es el de la plantilla. Dice que el proyecto usa `next/font` con la letra Geist (P-1 la quitó), que se edite `app/page.tsx` (en realidad está en `src/app/`) y ofrece yarn, pnpm y bun.</li></ul> | Las capturas no son pruebas de aceptación, y la duplicación en pruebas pesa menos (review-checklist §2); por eso no bloquea. El README es lo primero que lee alguien que llega al proyecto | <ul><li>Crear un apoyo común `captureAll(states)` en `capture-support.ts`.</li><li>Reemplazar el README por uno corto del proyecto: cómo correrlo, los comandos de §2.1 y las variables de `.env.example`.</li></ul> |
| 8 | Refactor futuro (paso 3) | Del cambio (P-9) | `web/src/server/links/open-short-link-handler.ts:8` | **Un valor del dominio está repetido.** La forma del código (`{6}` y `[A-Za-z0-9]`, de A-001 y A-002) se escribe aquí otra vez, en lugar de salir de `short-code.ts`, donde ya tiene nombre (`ALPHABET`, `CODE_LENGTH`) | Si A-001 cambia a 7, el generador haría códigos de 7 caracteres y este filtro los rechazaría todos: cada enlace nuevo mostraría "Enlace no encontrado". Lo atraparía la E2E TC-041, no una prueba unitaria | Exportar desde `short-code.ts` una función `isShortCodeShape(code)` armada con `ALPHABET` y `CODE_LENGTH`, y usarla en el manejador |
| 9 | Deuda técnica (paso 2) | Del cambio (P-1) | `web/eslint.config.mjs` | **Ninguna herramienta automática vigila el umbral de complejidad.** La regla `complexity` no está en la configuración; D-024 solo la pasa por línea de comandos en la revisión | Una función demasiado compleja pasa la CI, y solo se detecta en la revisión de cierre | Agregar `complexity: ["error", 10]` a `eslint.config.mjs` |
| 10 | Refactor futuro (paso 3; mutación, paso 5) | Del cambio (P-9) | `web/src/server/links/open-short-link-handler.ts:8` y `:24` | **El filtro de forma no tiene ninguna prueba que lo vigile.** Este es el borde que VS-001.md §7 dejó para esta revisión.<ul><li>Sobreviven quitar el filtro (`if (false)`) y quitar el `^` o el `$` de la expresión.</li><li>Con la base disponible, el resultado es el mismo (404).</li><li>Solo cambia con la base caída: sin el filtro, la respuesta sería 500 en vez de 404.</li><li>La sonda del breaker-code que lo comprobaba no quedó en la rama.</li></ul> | Las dos respuestas son páginas de mensaje y el plan aceptó el riesgo. Aun así, un día se puede borrar el filtro sin que nada lo avise | Una prueba de integración con la base cerrada para cada caso: `aB3x-9`, `x-aB3xY9` y `aB3xY9-x` deben dar 404 con la página "Enlace no encontrado" y `no-store` |

**Ya registrados, no se repiten:**
- **DT-005:** `getDb()` queda fuera del `try` en las dos rutas. Lo vi en `[shortCode]/route.ts:7` y en `api/links/route.ts:7`.
- **Bordes que esperan:** BRK-C-1, BRK-C-4 y BRK-U-3, 4 y 5. El hallazgo 1 es distinto de BRK-C-4; la diferencia está explicada en su fila.

**Para el security (una línea):** el sobreviviente de `admin-auth.ts:27` (ver mutación) permite entrar con un encabezado sin `:` si la clave es igual al usuario más un carácter. El código actual es correcto; lo que falta es la prueba.

## Sugerencias de estilo (máx. 3, solo en la ronda 1)
- `web/src/server/links/normalize-long-url.ts:9` — hay un ternario dentro de otro ternario para armar `usuario:clave@`. Partirlo en dos pasos con nombre (`const password = …; const credentials = …`) permite leerlo de una vez.
- `web/src/ui/ShortenForm.tsx:115` — `(outcome.fields.longUrl ? longUrlRef : descriptionRef).current?.focus()`. Poner antes un `const firstFieldWithError = …` dice qué hace la línea sin tener que descifrarla.
- `web/src/server/links/create-link-handler.ts:14` — hay una cadena de cinco llamadas en una sola línea. Un comentario corto con un ejemplo (`"Application/JSON; charset=utf-8"` → `"application/json"`) le ayuda a un principiante.

Se omitieron 0 sugerencias de estilo.

## Pruebas de mutación
**Archivos mutados (8):**
- `src/server/links/normalize-long-url.ts`, `validate-link-input.ts`, `short-code.ts`, `create-link.ts`, `create-link-handler.ts` y `open-short-link-handler.ts`;
- `src/server/admin-auth.ts`;
- `src/proxy.ts`.

**Duración:** 17 min 47 s el grupo 1 y 11 min 58 s el grupo 2. Stryker corre también las pruebas de integración del tester (`vitest.config.mts` las incluye).

**Quedaron fuera**, con su razón:
- Los componentes de pantalla (`ShortenForm.tsx`, `ShortUrlResult.tsx`, `Alert.tsx`, `AppHeader.tsx` y las páginas de `src/app/`): los cubren las E2E de Playwright, que Stryker no corre.
- `message-page-html.ts` y `texts.ts`: son plantilla y literales.
- `db/client.ts`: una sola condición (`DATABASE_URL_MISSING`), que ya está en DT-005.

| Archivo | Puntaje | Muertos | Sobrevivientes | Sin cobertura |
|---|---|---|---|---|
| `normalize-long-url.ts` | 61,54 % | 8 | 2 | 3 |
| `validate-link-input.ts` | 97,62 % | 82 | 2 | 0 |
| `short-code.ts` | 100 % | 19 (más 1 por tiempo agotado) | 0 | 0 |
| `admin-auth.ts` | 94,29 % | 33 | 2 | 0 |
| `create-link-handler.ts` | 96,30 % | 52 | 1 | 1 |
| `create-link.ts` | 88,24 % | 15 | 2 | 0 |
| `open-short-link-handler.ts` | 86,36 % | 19 | 3 | 0 |
| `proxy.ts` | 0 % | 0 | 0 | 13 |
| **Total sin `proxy.ts`** | **93,5 %** (229 de 245 mutantes: 228 muertos y 1 por tiempo agotado) | 228 + 1 | 12 | 4 |

| Mutante (archivo:línea) | Cambio | Clasificación | Por qué |
|---|---|---|---|
| `normalize-long-url.ts:9:23` (2 sobrevivientes) y `:9:54`, `:9:87`, `:9:108` (3 sin cobertura) | `false ? …`, `username && password`, y los literales de `usuario:clave@` vaciados | **Sería bloqueante** (paso 3: borde de C-002 y C-015, restricciones duras) | Ninguna prueba usa una dirección con usuario o clave, así que la app podría perderlos al comparar sin que nada lo note. **Pruebas que faltan:** <ul><li>Con `https://ejemplo.com/a` guardada, acortar `https://ana@ejemplo.com/a` debe dar **201 y 2 enlaces**; el mutante da 409.</li><li>Con `https://ana:x@ejemplo.com/a` guardada, acortar `https://ana:y@ejemplo.com/a` debe dar **201 y 2 enlaces**.</li></ul>Además, `normalizeLongUrl("https://ana:x@Ejemplo.com/a")` debe dar `"https://ana:x@ejemplo.com/a"` |
| `admin-auth.ts:27:7` y `:27:21` | `if (false)` y `=== +1` | **Sería bloqueante** (paso 3: regla crítica de identidad y acceso) | Sin esa línea, un encabezado sin `:` compara "todo menos el último carácter" con el usuario y "todo" con la clave. **Prueba que falta:** con `adminUser = "ana"`, `adminKey = "anax"` y el encabezado `Basic ` + base64(`"anax"`), `isAuthorized` debe dar `false` (el mutante da `true`) |
| `create-link-handler.ts:14:61` (sin cobertura) | `?? "Stryker was here!"` | **Sería bloqueante** (paso 3: borde del contrato §5.4) | Es el mismo caso que el **hallazgo 2** (Bloqueante); la prueba que falta está en su fila |
| `open-short-link-handler.ts:24:7`, `:8:26` (sin `^`) y `:8:26` (sin `$`) | Quitar el filtro o un ancla | Refactor futuro (paso 5) | Ver el **hallazgo 10**. Solo cambia con la base caída (500 en vez de 404); no es una regla crítica |
| `validate-link-input.ts:22:7` | `if (false \|\| body === null)` | Equivalente (paso 1) | Para un cuerpo que no es objeto (texto, número o booleano), leer el campo da `undefined` y el resultado es el mismo `""`. El único valor que haría lanzar es `undefined`, y un JSON nunca lo produce |
| `validate-link-input.ts:33:11` | `catch {}` | Equivalente (paso 1) | Devuelve `undefined` en vez de `false`, y quien la llama la usa como condición: el resultado es idéntico |
| `create-link-handler.ts:18:11` | `catch {}` | Equivalente (paso 1) | Devuelve `undefined` en vez de `null`, y la línea 45 revisa `!parsed`: responde el mismo 400 |
| `create-link.ts:25:37` | `select({})` | Equivalente (paso 1) | Solo se usa `found.length`, no las columnas |
| `create-link.ts:41:26` | `onConflictDoNothing({})` (sin `target`) | Refactor futuro (paso 5) | Solo cambia si choca un `short_code` entre la consulta y la inserción. Es una carrera que una sola persona no provoca, y no se puede probar sin forzarla |
| `proxy.ts` (13 sin cobertura) | Todo el archivo | Fuera de Vitest (paso 0, por analogía) | Lo ejercitan las E2E de `admin-access.spec.ts` y `admin-access-form.spec.ts` (401 con la página, `WWW-Authenticate`, `no-store` y `matcher` de `/admin`). No es un hallazgo |

## Deuda técnica propuesta
- DT-propuesta — (hallazgo 9) Agregar `complexity: ["error", 10]` a `web/eslint.config.mjs` — **Impacto:** una función compleja pasa la CI y solo se ve en la revisión de cierre — **Cuándo pagarla:** en la próxima slice. Es un cambio de configuración, de nivel Alto por tocar la cadena de entrega.
- DT-propuesta — (hallazgo 4) Importar los tipos del contrato en `ShortenForm.tsx` — **Impacto:** bajo — **Cuándo pagarla:** en VS-005, que edita los mismos errores.
- DT-propuesta — (hallazgo 5) Una constante única para `WWW-Authenticate` — **Impacto:** bajo — **Cuándo pagarla:** en VS-002, que retira la clave temporal.
- DT-propuesta — (hallazgo 6) Que las pruebas del coder usen una base por archivo — **Impacto:** lentitud y parte de los tiempos agotados de `npm test` — **Cuándo pagarla:** con el debugger, después de VS-001.
- DT-propuesta — (hallazgo 7) Un apoyo común para los archivos de capturas y un README propio — **Impacto:** bajo — **Cuándo pagarla:** en el próximo lote que agregue capturas.
- DT-propuesta — (hallazgo 8) Una función `isShortCodeShape` en `short-code.ts` — **Impacto:** bajo hoy, alto si A-001 cambia — **Cuándo pagarla:** antes de cambiar A-001 o A-002.
- DT-propuesta — (hallazgo 10 y `create-link.ts:41`) Pruebas del filtro de forma con la base cerrada — **Impacto:** bajo — **Cuándo pagarla:** junto con DT-005.
- DT-propuesta — (mutantes "Sería bloqueante" de `normalize-long-url.ts:9` y `admin-auth.ts:27`) Las tres pruebas que faltan, con los valores de la tabla de mutación — **Impacto:** bordes de una restricción dura y del acceso, hoy sin vigilancia — **Cuándo pagarla:** la decide el usuario. Si no van en esta ronda, en VS-002 (acceso) y VS-005 (repetidas).

## Lecciones propuestas
- **Al cambiar cómo se calcula un valor que se guarda en una columna con tope** (aquí, `normalized_url`), hay que revisar el largo máximo del **resultado**, no solo el de la entrada. **Por qué:** R1-1 cerró BRK-C-2 y abrió el hallazgo 1, y ninguna prueba de la ronda medía el largo de la versión normalizada. Propuesta para VEGU.
- **Las pruebas del coder que usan la base en memoria también deben compartir una base por archivo** (L-028). **Por qué:** las que crean una base por prueba son las primeras en agotar el tiempo.
- **Para probar "sin `Content-Type`" en un `Request` de prueba, el cuerpo va como bytes (`Uint8Array`)**, y antes de usarlo se afirma que el encabezado es `null`. **Por qué:** con un texto, `Request` agrega `text/plain` por su cuenta, y la prueba termina repitiendo otro caso sin que nadie lo note.

**Procesos:** no dejo ninguno vivo. Las dos corridas de Vitest y las dos de Stryker terminaron, y Stryker borró su `.stryker-tmp/` (`git status`: solo quedan `reviewer.md` y el `security.md` del security).

## Autorrevisión
**Rondas:** 2 · **Ronda 1:** 3 ❌ → <ul><li>**Punto 4:** no había listado los archivos con lógica que quedaron fuera de la mutación. Agregados.</li><li>**Punto 6:** faltaba el contraste con el lote 3 del coder (`coder.md:97`). Agregado al hallazgo 3.</li><li>**Punto 8:** las líneas de un clon estaban mal (`schema.test.ts:20-30` y `create-link.test.ts:10-20`). Corregidas a `20-32` y `10-22`, según jscpd.</li></ul>**Ronda 2:** 0 ❌

| # | Punto | Resultado | Evidencia |
|---|---|---|---|
| 1 | Las 10 revisiones | ✅ | La tabla de herramientas tiene las 10 filas con su comando y su resultado; ninguna herramienta falló |
| 2 | El mapa cubre el diff | ✅ | `git log --name-only main..HEAD` contra el mapa: `web/src` (31 archivos), la configuración de `web/`, `tests/` del tester, `ci.yml`, `.claude/` y `_project/` (evidencia agrupada: 238 archivos, `git diff --shortstat`) |
| 3 | Leí todas las pruebas | ✅ | <ul><li>**Del coder (8):** `schema`, `admin-auth`, `create-link-handler`, `create-link`, `normalize-long-url`, `reserved-paths`, `short-code` y `validate-link-input`.</li><li>**Del tester:** los specs y los `*-checks` de E2E, los `*-cases` y `create-link-support` de integración, `open-link.test.ts` y `texts-f002`.</li><li>Los runners `create-link.test.ts`, `duplicates.test.ts` y `short-code.test.ts` repiten el patrón de `open-link.test.ts`. Las 4 `*.captures.spec.ts` no son pruebas de aceptación; las revisé por los clones de jscpd.</li></ul> |
| 4 | Archivos de lógica en la mutación | ✅ | Los 8 archivos de lógica del servidor y `proxy.ts` están mutados. Lo que quedó fuera está dicho con su razón en "Pruebas de mutación" |
| 5 | Sobrevivientes clasificados | ✅ | Los 16 mutantes vivos (12 sobrevivientes y 4 sin cobertura, sin contar `proxy.ts`) tienen fila con su paso del 0 al 5 |
| 6 | Contraste con el coder | ✅ | <ul><li>**Lote 1, punto 12** ("sin código muerto") frente a knip: solo son tipos, recogidos en el hallazgo 4.</li><li>**Ronda 1, R1-2, punto 14:** el saboteo es cierto, pero el borde "sin encabezado" no está cubierto (hallazgo 2).</li><li>**Lote 3, nota 3:** el coder avisó lo de AppHeader (hallazgo 3).</li></ul> |
| 7 | Rondas anteriores | ✅ (no aplica) | Es la ronda 1 |
| 8 | `archivo:línea` y origen | ✅ | Cada línea se comprobó con Read. El origen se sacó del commit del paso (`git log`); todo es del cambio |
| 9 | Paso del árbol por fila | ✅ | Cada hallazgo y cada mutante cita su paso (§8 o los pasos 0 a 5 de la mutación) |
| 10 | Caso exacto de cada Bloqueante y de cada "Sería bloqueante" | ✅ | Hallazgos 1, 2 y 3, y las 3 filas "Sería bloqueante", con entrada y resultado esperado |
| 11 | Sin repetir un DT | ✅ | DT-005 citado, sin repetirlo. Los BRK que esperan, citados |
| 12 | Tipo de fallo primero; máximo 3 pegas | ✅ | Cada "Qué pasa" abre con el fallo en negrita; hay 3 pegas |
| 13 | Prueba del coder | ✅ | <ul><li>**Hallazgo 2:** sí, con la prueba exacta.</li><li>**Hallazgo 3:** sí.</li><li>**Hallazgo 1:** no, sin una decisión: necesita que el Manager o el usuario elijan entre (a) y (b). Está dicho en la fila. Es un ❌ que depende de una decisión, no de mí.</li></ul> |
| 14 | Prueba del usuario | ✅ | Cada "Por qué importa" describe lo que ve el dueño o quien mantiene el proyecto, sin jerga |

STATUS: DONE

# Ronda 2
**Revisión de calidad — VS-001 — ronda 2** · **Fecha:** 2026-12-09 · **Rama revisada:** `feature/VS-001-acortar-y-abrir` (hasta `8ef38da`) vs. `main` · **Desde:** `7010ac6` · **Nivel:** Alto

## Resumen
La corrección cumple lo que pedía la ronda. **Mis 3 Bloqueantes están corregidos**, y también **los 3 grupos "Sería bloqueante"**. El TDD se ve en cada paso, y las pruebas nuevas del coder y del tester son buenas: tienen valores exactos, cubren los dos órdenes y traen controles.
- **No hay Bloqueantes nuevos.** Hay **4 hallazgos nuevos, todos del cambio:** 2 de Deuda técnica y 2 de Refactor futuro.
- **Los dos de Deuda técnica son efectos de `decodeURI`:**
  - Una dirección con cientos de letras no ASCII **en el usuario** (`https://ñññ…@…`) todavía da 500.
  - Dos direcciones distintas, `…/a%252Fb` y `…/a%2Fb`, se toman como la misma (409).
  - Los dos casos son rarísimos y de la familia que el plan ya aceptó, pero el plan no los nombra. Además, su ejemplo `/%2541 = /%41` es inexacto. **El Manager debe confirmar que entran en lo aceptado.**
- **Mutación:** 97,17 % (103 de 106 mutantes) sobre los 3 archivos pedidos. Quedan 3 vivos: 2 equivalentes y 1 Refactor futuro. Ninguno es "Sería bloqueante".

## Hallazgos de rondas anteriores
| # anterior | Estado | Nota |
|---|---|---|
| 1 (Bloqueante: una dirección válida con muchas ñ da 500) | **Corregido** | `normalize-long-url.ts:12` aplica `decodeURI` (con `try/catch`) a la ruta, los parámetros y el fragmento. Lo comprueban: <ul><li>las 11 pruebas de integración del tester (`review-round-2-cases.ts`): 420 ñ → 201, y enviada otra vez → 409; el borde de 2048 → 201 y el de 2049 → 400 `TOO_LONG`; `ñ` = `%C3%B1` en los dos órdenes; `a%2Fb` ≠ `a/b`; un `%` mal formado → 201;</li><li>las unitarias del coder (`normalize-long-url.test.ts:33-52`).</li></ul>Quedan dos variantes de la misma familia, que no son el caso reportado: un `%` mal formado más cientos de ñ (aceptada en el plan §5.1.2, BRK-C-4, VS-005) y el usuario con letras no ASCII (hallazgo nuevo 11) |
| 2 (Bloqueante: el borde "sin `Content-Type`" no tenía prueba) | **Corregido** | La prueba nueva `create-link-handler.test.ts:60-75` usa un cuerpo de bytes y afirma antes que el encabezado es `null`. Espera 400, `{"error":"INVALID_BODY"}`, `no-store` y 0 enlaces. El coder confirmó con un saboteo: sin `?? ""`, la respuesta es 500 y esta prueba falla (`coder.md`, ronda 2, punto 14). <br>**Queda un resto menor:** el caso viejo `[undefined]` (`:34`) sigue ahí, y su nombre dice "Content-Type undefined" aunque en realidad manda `text/plain`. El coder no lo borró por PI-3, y el plan no lo pedía. Lo reclasifico como **Refactor futuro** (paso 3) en "Deuda técnica propuesta" |
| 3 (Bloqueante: la marca escrita fuera de `texts.ts`) | **Corregido** | `AppHeader.tsx:11` usa `{texts.brand}` y `layout.tsx:5` usa `title: texts.brand`. Con grep, "ShortApp" en `src/` ya solo aparece en `texts.ts` y en el `realm` de `WWW-Authenticate` (`proxy.ts:21` y `create-link-handler.ts:40`), que es un valor del protocolo, no un texto de pantalla (hallazgo 5, ya es deuda) |
| 4 a 10 | **Pasaron a deuda** (D-026, aprobada por el usuario) | No los repito. Según `clasificacion-9c.md`, son DT-006 a DT-015 en `main`; `tech-debt.md` de la rama no los tiene porque ese archivo se edita solo en `main` |
| Mutantes `normalize-long-url.ts:9` (ahora `:10`), "Sería bloqueante" | **Corregido** | Ahora mueren `:10:23`, `:10:54` y `:10:87`. Los matan las 2 pruebas de `create-link-handler.test.ts:84-100` y la de `normalize-long-url.test.ts:44-46`. <br>Sobrevive `:10:108` (el literal `""` cuando hay usuario sin clave). **Me corrijo:** las pruebas que pedí en la ronda 1 no lo cubrían. No es "Sería bloqueante" (ver la tabla de mutación) |
| Mutantes `admin-auth.ts:27`, "Sería bloqueante" | **Corregido** | `admin-auth.ts`: 100 % (35 de 35). Lo mata `admin-auth.test.ts:46-50` |
| Mutante `create-link-handler.ts:14:61`, "Sería bloqueante" | **Corregido** (y **me corrijo**) | El borde ya está cubierto (ver el anterior 2). El mutante ahora tiene cobertura y **sobrevive**, pero es **equivalente**: cualquier valor por omisión distinto de `application/json` da el mismo 400. El riesgo real era **quitar** el `?? ""` (sin él, el código lanza y responde 500). Stryker no genera esa mutación, y la prueba nueva la atrapa. En la ronda 1 lo clasifiqué mal como "Sería bloqueante" |

## Resultado de las herramientas
| Revisión | Comando (desde `web/`) | Resultado |
|---|---|---|
| 1. Duplicación | `npx -y jscpd@5.4.3 src tests --min-lines 10` | **Código de la app: 0 clones.** En pruebas hay 9 clones: <ul><li>8 son los de la ronda 1, que ya son deuda (hallazgos 6 y 7).</li><li>1 es nuevo: `review-round-2-cases.ts` contra `duplicates-cases.ts` (hallazgo 13).</li></ul> |
| 2. Complejidad | `npx eslint src --rule "complexity: [error, 10]"` | **0 errores** (sin salida) |
| 3. Código sin uso | `npx -y knip@6.53.0` | **Nada nuevo en la app.** Sigue lo mismo de la ronda 1 (`Link` y `LinkInputErrors`, ya en deuda). Las ayudas del tester tienen 2 exportaciones nuevas sin uso (`SECURITY_HEADERS` y `urlOfExactLength`): son ganchos para sus corridas de referencia y de daños (L-029), así que no las reporto |
| 4. Fuera de alcance | `git log --name-only --oneline 7010ac6..HEAD -- .`, cruzado con el plan §4 (fila "Ronda 2") | Ningún archivo agrega comportamiento fuera del plan. Ver el mapa |
| 5. Tipos | `npx tsc --noEmit` | **0 errores** |
| 6. Calidad de las pruebas | Lectura completa de `normalize-long-url.test.ts`, `create-link-handler.test.ts`, `admin-auth.test.ts`, `review-round-2-cases.ts`, `review-round-2.test.ts`, `review-round-2-checks.ts` y `review-round-2.spec.ts`. Corridas: `npx vitest run --maxWorkers=2`; luego `npx vitest run src/server/links/create-link-handler.test.ts src/server/links/create-link.test.ts --maxWorkers=1` y `npx vitest run src/server/links/create-link-handler.test.ts --maxWorkers=1` | <ul><li>**Corrida completa:** 267 de 271. Los 4 fallos son `Hook timed out in 10000ms` en el `beforeEach` de PGlite (2 en `create-link.test.ts` y 2 en `create-link-handler.test.ts`); ninguno es una aserción. Es el fallo conocido, y el security corría en paralelo.</li><li>**Repeticiones:** `create-link.test.ts` dio 7 de 7. `create-link-handler.test.ts`, solo, dio 11 de 11 (en la corrida doble volvió a agotar el tiempo en su primer `beforeEach`).</li><li>**Total:** 271 de 271 en verde. La CI `48315574018` también dio 271 de 271 (dato del Manager en `clasificacion-9c.md`).</li><li>**E2E de SEC-1:** no las corrí, porque Playwright no está en mi lista de comandos. Me baso en el reporte del coder (74 de 74 locales, que incluyen `review-round-2.spec.ts`) y en la CI.</li></ul>Hallazgos 13 y el resto del anterior 2 |
| 7. TDD visible | `git log --name-only --oneline 7010ac6..HEAD -- .` | Cumple (tabla abajo) |
| 8. Reglas del proyecto | Lectura del diff contra el plan §5.1.2, §5.4 y §6 | <ul><li>Los 4 encabezados de `next.config.ts:4-9` son idénticos al plan §5.4, con `source: "/:path*"`.</li><li>`texts.brand` está en su lugar.</li><li>La interfaz `normalizeLongUrl(longUrl: string): string` no cambia.</li><li>Hallazgos 11 y 12.</li></ul> |
| 9. Legibilidad | Lectura | Hallazgo 14 (un comentario que ya no dice la verdad). Desde la ronda 2 no reporto pegas menores |
| 10. Mutación | `node …/stryker.js run --testRunner vitest --reporters clear-text,progress --concurrency 2 --mutate src/server/links/normalize-long-url.ts,src/server/links/create-link-handler.ts,src/server/admin-auth.ts --timeoutMS 60000 --dryRunTimeoutMinutes 20` | La corrida inicial pasó (229 pruebas). **97,17 %.** Ver "Pruebas de mutación" |

### TDD visible por paso (ronda 2)
| Paso | Prueba primero | Código | Nota |
|---|---|---|---|
| R2-1 | `90d1db3 test(acceptance)`, `4c94692 test(R2-1)` (solo pruebas) | `82e34d6 feat(R2-1)` (solo `normalize-long-url.ts`) | El `feat` no toca pruebas |
| R2-2 | `90d1db3 test(acceptance)` (E2E `review-round-2.spec.ts`) | `6a34b23 feat(R2-2)` (solo `next.config.ts`) | — |
| R2-3 | `c3127c4 test(R2-3)` (solo pruebas) | — | Son solo pruebas, como pide el plan. Pasan a la primera porque el código ya era correcto; el coder probó cada una con un saboteo (`coder.md`, ronda 2, punto 14) |
| R2-4 | — | `648c869 feat(R2-4)` | Mueve un texto sin cambiar comportamiento; el plan no pide prueba nueva. Lo vigilan SMOKE-1 y las E2E de las páginas de mensaje |

## Mapa de archivos (diff `7010ac6..HEAD`)
| Archivo | Paso(s) según los commits | ¿En el plan? | Nota |
|---|---|---|---|
| `web/src/server/links/normalize-long-url.ts` | feat(R2-1) | Sí (R2-1) | Hallazgos 11, 12 y 14 |
| `web/src/server/links/normalize-long-url.test.ts` | test(R2-1), test(R2-3) | Sí (R2-1, R2-3) | — |
| `web/next.config.ts` | feat(R2-2) | Sí (R2-2) | Configuración; no cuenta para el límite de líneas |
| `web/src/server/admin-auth.test.ts` | test(R2-3) | Sí (R2-3) | — |
| `web/src/server/links/create-link-handler.test.ts` | test(R2-3) | Sí (R2-3) | Resto del anterior 2 (caso `[undefined]`) |
| `web/src/ui/AppHeader.tsx` | feat(R2-4) | Sí (R2-4) | — |
| `web/src/app/layout.tsx` | feat(R2-4) | Sí (R2-4) | — |
| `web/tests/acceptance/integration/review-round-2-cases.ts`, `review-round-2.test.ts` | test(acceptance) `90d1db3` | Tester (R2-1) | Hallazgo 13 |
| `web/tests/acceptance/e2e/review-round-2-checks.ts`, `review-round-2.spec.ts` | test(acceptance) `90d1db3` | Tester (R2-2) | — |
| `_project/slices/VS-001/plan.md` | docs `c043b32` | Manager / planner (D-026) | Hallazgo 12 (el ejemplo `/%2541 = /%41`) |
| `_project/slices/VS-001/reports/` (`clasificacion-9c.md`, `coder.md`, `tester.md`, `reviewer.md`, `security.md`) | docs | Agentes / Manager | — |

**Archivos del plan que no aparecen en el diff:** ninguno. Los 4 archivos de código de la fila "Ronda 2" del plan §4 están todos. Los temporales del tester (`tmp-ref-round2.*`) no llegaron al repositorio: `git status` está limpio y no aparecen en el diff.

**Tamaño:** +16 / −3 líneas de código de la app (`normalize-long-url.ts`, `AppHeader.tsx` y `layout.tsx`). `next.config.ts` es configuración. Está dentro de lo estimado en el plan (~20).

## Hallazgos
| # | Tipo | Origen | Archivo:línea | Qué pasa (tipo de fallo) | Por qué importa | Sugerencia |
|---|---|---|---|---|---|---|
| 11 | Deuda técnica (paso 2: el plan §5.1.2 aceptó dejar para VS-005 la familia "normalizada de más de 2048 con cientos de letras no ASCII"). **Si el Manager decide que esta variante no entra en lo aceptado, pasa a Bloqueante por el paso 1** | Del cambio (`credentials` viene de R1-1, `5ce2f2e`; R2-1, `82e34d6`, no lo incluyó en el `decodeURI`) | `web/src/server/links/normalize-long-url.ts:10` y `:12` | **Una dirección válida se rechaza con 500 porque su forma normalizada no cabe en la columna.** Es la misma clase del anterior 1, pero en el **usuario** de la dirección, que no pasa por `withAccents`. `new URL` codifica lo no ASCII del usuario y de la clave (`ñ` → `%C3%B1`).<ul><li>**Caso:** `longUrl = "https://" + "ñ".repeat(400) + "@ejemplo.com/a"` (422 caracteres; pasa la validación, porque el dominio tiene punto y no hay espacios), con la descripción `"Prueba"`.</li><li>**Resultado esperado del código actual:** normalizada de 8 + 2400 + 14 = 2422 caracteres → 500 `INTERNAL_ERROR` y 0 enlaces.</li><li>**Esperado por el contrato:** 201 y 1 enlace.</li><li>Lo deduje del estándar WHATWG (el conjunto *userinfo* codifica todo lo que no es ASCII); no lo ejecuté, porque mi guarda no permite `node -e`.</li></ul> | Es un caso casi imposible en la vida real: nadie escribe 340 letras con tilde como usuario de una dirección. Aun así, contradice la regla "una dirección válida se guarda", y el plan solo nombra como aceptado el caso del `%` mal formado | Dos opciones: <ul><li>Pasar también `credentials` por `withAccents` (`decodeURI` no decodifica `:`, `@` ni `/`, que son reservados).</li><li>O la sugerencia del hallazgo 12, que cubre los dos casos.</li></ul>**Prueba que falta:** el caso de arriba → 201 y 1 enlace; enviado otra vez → 409 |
| 12 | Deuda técnica (paso 2: el plan aceptó que `%25` se decodifique, como "un caso sin uso real") | Del cambio (R2-1, `82e34d6`) | `web/src/server/links/normalize-long-url.ts:18`; texto del plan en `plan.md` §5.1.2, viñeta "Ronda 2" | **Dos direcciones distintas se toman como repetidas** (falso 409), y el plan describe mal el efecto que aceptó.<ul><li>`decodeURI` convierte `%25` en `%`, pero no decodifica los reservados (`/`, `?`, `#`…).</li><li>Por eso `https://ejemplo.com/a%252Fb` (una ruta con el texto `%2F` dentro) queda normalizada como `https://ejemplo.com/a%2Fb`, igual que `https://ejemplo.com/a%2Fb`, que es otra dirección.</li><li>**Caso:** con `https://ejemplo.com/a%2Fb` guardada, acortar `https://ejemplo.com/a%252Fb` da **409 `DUPLICATE_LONG_URL`**, cuando se esperaba **201 y 2 enlaces**.</li><li>**El ejemplo del plan es inexacto:** dice `/%2541` = `/%41`, pero `/%41` queda como `/A`, así que esas dos no chocan. El choque real ocurre con los reservados codificados dos veces (`%252F`, `%253F`, `%2523`…).</li><li>El comportamiento de `%25` lo confirma la prueba `normalize-long-url.test.ts:39`. El caso del choque lo deduje de la especificación de `decodeURI`; no lo ejecuté.</li></ul> | El dueño no podría guardar una dirección (por ejemplo, una que lleva otra dirección codificada dentro de sus parámetros) porque la app le diría que ya existe, y le mostraría un enlace que abre otra página. Es raro, pero lo que se aceptó no es exactamente lo que pasa | Decodificar solo las secuencias de bytes no ASCII, que es justo lo que `new URL` agrega: `encoded.replace(/(?:%[89A-Fa-f][0-9A-Fa-f])+/g, (run) => { try { return decodeURIComponent(run); } catch { return run; } })`. Así `%25` y los reservados quedan como están, y un `%` mal formado en otra parte ya no impide devolver las tildes. Eso cierra este hallazgo, el 11 (aplicado también al usuario) y la variante del `%` mal formado que el plan dejó para VS-005. Además, corregir el ejemplo del plan. **Prueba que falta:** el caso de arriba → 201 y 2 enlaces |
| 13 | Refactor futuro (paso 3) | Del cambio (test(acceptance) `90d1db3`) | `web/tests/acceptance/integration/review-round-2-cases.ts:30-43` y `duplicates-cases.ts:37-51` | **Una ayuda de prueba está copiada:** `post(...)` y `sortedLinks(...)` son casi iguales en los dos archivos (jscpd: 13 líneas) | La duplicación en pruebas pesa menos (review-checklist §2). Es la misma familia de los hallazgos 6 y 7, que ya son deuda | Mover `post` y `sortedLinks` a `create-link-support.ts` cuando se pague la deuda del hallazgo 7 |
| 14 | Refactor futuro (paso 3) | Del cambio (la línea 4 viene de R1-1; R2-1 la dejó falsa y agregó la 15) | `web/src/server/links/normalize-long-url.ts:4` y `:15` | **Dos comentarios ya no dicen la verdad.** <ul><li>La línea 4 dice "lo demás queda tal cual", pero desde R2-1 la ruta, los parámetros y el fragmento se decodifican (`%41` → `A`, `%2541` → `%41`).</li><li>La línea 15 dice "devuelve las letras con tilde que `new URL` codificó", pero también decodifica lo que el usuario escribió codificado, no solo las tildes.</li></ul> | Quien lea el archivo para entender por qué dos direcciones chocan va a confiar en el comentario, y el comentario lo engaña (ver el hallazgo 12) | Actualizar los dos comentarios con lo que hace `decodeURI` (o lo que haga la versión del hallazgo 12) |

**Ya registrados, no se repiten:** DT-005 y los hallazgos 4 a 10 (DT-006 a DT-015). La variante del `%` mal formado con cientos de ñ es un efecto aceptado en el plan §5.1.2 (familia BRK-C-4, VS-005).

**Para el security (una línea):** el hallazgo 12 es un falso 409, no una fuga. Los encabezados de `next.config.ts` coinciden con el plan §5.4; no reviso su efecto en Vercel.

## Pruebas de mutación
**Archivos mutados (3, como pidió el Manager):** `src/server/links/normalize-long-url.ts`, `src/server/links/create-link-handler.ts` y `src/server/admin-auth.ts` · **Duración:** 11 min 42 s (más 1 min 21 s de la corrida inicial, con 229 pruebas). Stryker no genera mutantes en `next.config.ts`, `AppHeader.tsx` ni `layout.tsx` (configuración y pantalla, que cubren las E2E).

| Archivo | Puntaje | Muertos | Sobrevivientes | Sin cobertura |
|---|---|---|---|---|
| `normalize-long-url.ts` | 94,12 % (ronda 1: 61,54 %) | 16 | 1 | 0 |
| `create-link-handler.ts` | 96,30 % | 52 | 2 | 0 |
| `admin-auth.ts` | 100 % (ronda 1: 94,29 %) | 35 | 0 | 0 |
| **Total** | **97,17 %** (103 de 106) | 103 | 3 | 0 |

| Mutante (archivo:línea) | Cambio | Clasificación | Por qué |
|---|---|---|---|
| `create-link-handler.ts:14:61` | `?? "Stryker was here!"` | Equivalente (paso 1) | Sin `Content-Type`, cualquier valor por omisión distinto de `application/json` da el mismo 400 `INVALID_BODY`. Ahora lo ejecuta `create-link-handler.test.ts:60` y sigue pasando, como corresponde. El riesgo real (quitar el `?? ""` → 500) lo atrapa esa misma prueba |
| `create-link-handler.ts:18:11` | `catch {}` | Equivalente (paso 1) | Igual que en la ronda 1: devuelve `undefined` en vez de `null`, y `!parsed` responde el mismo 400 |
| `normalize-long-url.ts:10:108` | Si hay usuario sin clave, el literal `""` pasa a ser `"Stryker was here!"` | Refactor futuro (paso 5) | Cambia el texto de la normalizada solo cuando hay usuario sin clave, y lo cambia igual para las dos direcciones que se comparan. Por eso no altera el 201 ni el 409 entre direcciones reales, y no toca el borde de C-015 que vigilan las pruebas nuevas. **Prueba que conviene:** `normalizeLongUrl("https://ana@Ejemplo.com/a")` debe dar `"https://ana@ejemplo.com/a"` |

## Deuda técnica propuesta
- DT-propuesta — (hallazgos 11 y 12, y la variante del `%` mal formado del plan) Decodificar solo las secuencias de bytes no ASCII (la expresión de la fila 12), también en el usuario y la clave, y corregir el ejemplo del plan §5.1.2 — **Impacto:** bajo (casos rarísimos), pero hoy dan un 500 o un falso 409 con direcciones válidas — **Cuándo pagarla:** en VS-005 (bordes de repetidas, junto con BRK-C-4). Si el Manager no los acepta como deuda, en esta misma ronda.
- DT-propuesta — (resto del anterior 2) Quitar el caso `[undefined]` de `create-link-handler.test.ts:34`, que repite `text/plain`, o renombrarlo como tal. Borrarlo requiere autorización (PI-3) — **Impacto:** bajo; su nombre promete algo que no prueba — **Cuándo pagarla:** con la deuda del hallazgo 6 (pruebas del coder con una base por archivo).
- DT-propuesta — (hallazgo 14) Actualizar los comentarios de `normalize-long-url.ts:4` y `:15` — **Impacto:** bajo — **Cuándo pagarla:** junto con la primera DT-propuesta, en el mismo archivo.
- DT-propuesta — (hallazgo 13 y mutante `:10:108`) Mover `post` y `sortedLinks` a `create-link-support.ts`, y agregar la prueba de usuario sin clave — **Impacto:** bajo — **Cuándo pagarla:** con la deuda del hallazgo 7.

## Lecciones propuestas
- **Al usar `decodeURI` para deshacer lo que codificó `new URL`, hay que revisar qué más decodifica** (`%25` y lo que el usuario escribió codificado), no solo lo que se quería devolver. **Por qué:** R2-1 cerró la regresión del largo, pero abrió un falso 409 con reservados codificados dos veces. El ejemplo del plan (`/%2541 = /%41`) mostraba que el efecto no se había calculado del todo.
- **Al pedir pruebas para matar un mutante, hay que comprobar que la prueba sugerida de verdad lo mata.** **Por qué:** en la ronda 1 pedí `ana:x@`, que no cubre el caso "usuario sin clave", y el mutante `:10:108` sobrevivió. Además, el mutante `?? "…"` era equivalente: lo que importaba era quitar el `??`.

**Procesos:** no dejo ninguno vivo. Las 3 corridas de Vitest y la de Stryker terminaron. `git status` estaba limpio antes de escribir este reporte.

## Autorrevisión
**Rondas:** 2 · **Ronda 1:** 3 ❌ → <ul><li>**Punto 5:** había dejado el mutante `:14:61` como "sigue Sería bloqueante". Al leer la salida vi que es equivalente, y lo reclasifiqué con la explicación.</li><li>**Punto 8:** había citado `review-round-2-cases.ts:32-43` (las columnas de jscpd). Lo corregí a `:30-43` después de leer el archivo.</li><li>**Punto 10:** a los hallazgos 11 y 12 les faltaba aclarar que deduje el resultado sin ejecutarlo. Lo agregué en sus filas.</li></ul>**Ronda 2:** 0 ❌

| # | Punto | Resultado | Evidencia |
|---|---|---|---|
| 1 | Las 10 revisiones | ✅ | La tabla tiene las 10 filas con su comando. Las E2E no las corrí porque Playwright no está en mi lista; está dicho en la fila 6 |
| 2 | El mapa cubre el diff | ✅ | `git diff 7010ac6..HEAD --stat` (17 archivos) contra el mapa: los 13 de `web/` y el plan y los reportes de `_project/`, agrupados |
| 3 | Leí todas las pruebas | ✅ | Las 3 unitarias del coder que cambiaron (completas) y los 4 archivos nuevos del tester (completos, desde el diff) |
| 4 | Archivos de lógica en la mutación | ✅ | El único archivo de lógica que cambió es `normalize-long-url.ts`, y está mutado, junto con los otros 2 que pidió el Manager. `next.config.ts`, `AppHeader.tsx` y `layout.tsx` no tienen lógica que mutar (dicho en la sección) |
| 5 | Sobrevivientes clasificados | ✅ | Los 3 tienen fila con su paso (1, 1 y 5) |
| 6 | Contraste con el coder | ✅ | <ul><li>**Punto 14** (saboteo de `?? ""`): coincide con mi análisis del mutante equivalente.</li><li>**"Desviaciones: ninguna":** es cierto, pero dejó el caso `[undefined]` (resto del anterior 2).</li><li>**Punto 12:** `withAccents` tiene un solo uso; es cierto.</li><li>**Punto 8** (interfaces exactas): es cierto.</li><li>Ningún ✅ suyo queda contradicho como Bloqueante.</li></ul> |
| 7 | Rondas anteriores | ✅ | Los 3 Bloqueantes, los hallazgos 4 a 10 y los 3 grupos de mutantes tienen su estado. Lo nuevo va del 11 al 14, sin repetir |
| 8 | `archivo:línea` y origen | ✅ | Comprobé con Read `normalize-long-url.ts` (líneas 4, 10, 12, 15 y 18), `create-link-handler.test.ts` (34, 60 y 84), `review-round-2-cases.ts:30-43` y `duplicates-cases.ts:37-51`. El origen sale de `git log --name-only 7010ac6..HEAD` |
| 9 | Paso del árbol por fila | ✅ | 11 y 12: paso 2 · 13 y 14: paso 3 · los mutantes: pasos 1 y 5 |
| 10 | Caso exacto | ✅ | No hay Bloqueantes ni "Sería bloqueante" nuevos. Aun así, 11 y 12 traen su entrada exacta, el resultado y lo esperado, y dicen que se dedujeron sin ejecutar |
| 11 | Sin repetir un DT | ✅ | DT-005 y DT-006 a DT-015 citados sin repetirlos. La variante del `%` mal formado se cita como ya aceptada |
| 12 | Tipo de fallo primero; sin pegas | ✅ | Cada "Qué pasa" abre con el fallo en negrita. No hay pegas menores (es la ronda 2) |
| 13 | Prueba del coder | ✅ | No hay Bloqueantes. Si el Manager sube el 11 o el 12, la fila trae el código sugerido y la prueba con sus valores |
| 14 | Prueba del usuario | ✅ | "Por qué importa" habla de lo que vería el dueño (un error o un "ya existe" falso), sin jerga |

**Depende de una decisión del Manager (no es un ❌ mío):** confirmar que los hallazgos 11 y 12 entran en la deuda aceptada de la familia BRK-C-4. Si no entran, son Bloqueantes por el paso 1, y su corrección está en la fila 12.

STATUS: DONE
