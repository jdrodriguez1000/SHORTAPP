# Ronda 1

# Revisión de seguridad — VS-001 — ronda 1
**Fecha:** 2026-12-09 · **Rama revisada:** `feature/VS-001-acortar-y-abrir` (`7010ac6`) vs. `main` · **Nivel:** Alto

## Resumen
**Ninguna Crítica ni Alta: nada bloquea el DoD.** Tampoco hay una Crítica o Alta preexistente que llevar al usuario en el momento.
- **7 hallazgos:** 6 Media y 1 Baja. Por origen, 6 son del cambio y 1 es preexistente (el 6, Media).
- **En la app (2 Media, del cambio):**
  - El panel puede cargarse dentro de una página de otro sitio (clickjacking, el pendiente del breaker-user).
  - El usuario y la clave no tienen límite de intentos.
- **En la cadena de entrega (4 Media y 1 Baja):** las guardas de los agentes tienen opciones sin prohibir. Algunas dejan ver un secreto (`gitleaks --redact=0`, `git diff --no-index`, `web/.env.local` sin ocultar para el breaker-user). Otras dejan ejecutar cualquier comando (Stryker `--buildCommand`) o vaciar una carpeta (Playwright `--output`).
- **Corrección de BRK-U-2 (envío desde otro sitio): verificada y correcta.**
- **Herramientas:**
  - El historial no tiene secretos.
  - Los avisos en archivos están todos en archivos ignorados por git.
  - En producción, 0 vulnerabilidades. Las 4 moderadas de desarrollo son **DT-002**, con la misma cifra que antes.

## Verificación de la corrección BRK-U-2 (R1-2, commit `0506057`)
- **Qué cambió:** `web/src/server/links/create-link-handler.ts:13-21` solo acepta el cuerpo si el tipo es exactamente `application/json`. El tipo se toma antes del primer `;`, sin espacios y en minúsculas. Si no, responde 400 `INVALID_BODY`, **después** de revisar la clave (línea 38). Cumple el plan §5.4 (D-025).
- **Por qué cierra el ataque:**
  - Un formulario HTML de otro sitio solo puede enviar `text/plain`, `application/x-www-form-urlencoded` o `multipart/form-data`, y los tres se rechazan.
  - Un `fetch` de otro sitio con `application/json` necesita un permiso previo del navegador (CORS), y la app no lo concede.
  - En modo `no-cors`, el navegador descarta ese tipo de contenido.

  Por eso, sin el formulario de la propia app, nadie puede llegar a crear un enlace aunque el navegador recuerde la clave.
- **Pruebas que lo respaldan:**
  - Unitarias: `create-link-handler.test.ts:30-42` cubre `text/plain`, `urlencoded`, `multipart` y la petición sin encabezado. Compara el cuerpo exacto y confirma que no se guarda nada.
  - E2E del tester: en `review-round-1-checks.ts:115-177`, el formulario `text/plain` de otro sitio, con el navegador autenticado, recibe 400 y la dirección queda libre.
- **Estado: corregido.** Revisar también `Origin` o `Sec-Fetch-Site` sería una defensa adicional opcional; hoy no hace falta.

## Resultado de las herramientas
| Revisión | Comando | Resultado |
|---|---|---|
| Secretos en el historial | `gitleaks git --redact --no-banner .` (raíz) | **0 hallazgos** en 91 commits. Antes, TC-039 del lote 8 dio 0 en 78 commits (`evidence/lote-8/publicadas.md`): sin cambio |
| Secretos en los archivos | `gitleaks dir --redact --no-banner .` y la misma con `-v` (raíz) | **13 avisos, todos en archivos ignorados:** 1 en `web/.env.local:2` (tipo `generic-api-key`, la clave del panel) y 12 en `web/.next/**` (claves de vista previa y de cifrado que Next genera al compilar). `git status --short --ignored` muestra `!! web/.env.local` y `!! web/.next/`, así que **0 en archivos versionados** (L-047). No hay una medición anterior con `gitleaks dir` |
| Dependencias (todas) | `npm audit` (en `web/`) | **4 moderadas, solo de desarrollo:** `esbuild` <=0.24.2 → `@esbuild-kit/core-utils` → `@esbuild-kit/esm-loader` → `drizzle-kit`. Es **DT-002**, con la misma cifra que registró el lote 4 |
| Dependencias (producción) | `npm audit --omit=dev` | **0 vulnerabilidades** |
| Origen de un paquete | `npm ls` | No hizo falta: el árbol de `npm audit` ya muestra quién trae `esbuild` |

## Checklist OWASP
| # | Riesgo | Estado | Nota |
|---|---|---|---|
| 1 | Acceso a datos ajenos | OK | Hay un único dueño, así que no hace falta filtrar por dueño. `POST /api/links` revisa la clave **dentro de sí mismo** (`create-link-handler.ts:38`), sin depender de `proxy.ts`. `/admin` lo protege `proxy.ts` (matcher `/admin`, `/admin/:path*`), y la página no lleva datos del servidor. El breaker-user probó 15 variantes de ruta y de encabezados, y el acceso resistió. La redirección pública (C-012) solo devuelve `Location`. Al navegador llegan solo 4 campos (`create-link-handler.ts:57-63`) |
| 2 | Inyección | OK | Todas las consultas usan el constructor de Drizzle (`eq`, `insert().values()`, `onConflictDoNothing`), que las parametriza. En `web/src` no hay `` sql` ``, `.execute(` ni comandos del sistema (búsqueda: 0 resultados). La migración `0000_create_links.sql` es fija |
| 3 | Secretos | OK | `.env.example` solo trae nombres. Los valores de la CI (`ci-user`, `ci-key-not-secret`, el postgres local) son de prueba y así lo dice el archivo. No hay variables `NEXT_PUBLIC_` (búsqueda: 0). `db/client.ts` y `admin-auth.ts` solo se importan desde rutas y `proxy` del servidor. La evidencia no tiene encabezados `Authorization` con valor, cadenas `postgres://` ni valores (búsqueda en `evidence/`). Las guardas de los agentes están en los hallazgos 3, 5 y 6 |
| 4 | Dependencias vulnerables | OK | Producción: 0. Desarrollo: DT-002, sin cambio. Todas las dependencias nuevas están en el plan §2.3 y en D-008, D-009 y D-010 |
| 5 | Autenticación y sesiones | Hallazgo | Lo que está bien: compara en tiempo constante (`admin-auth.ts:6-10`); el 401 no dice si falló el usuario o la clave; si falta una variable, no deja entrar (`:21`); no hay registro público; la clave viaja por el HTTPS de Vercel. **Falta un límite de intentos: hallazgo 2.** No hay cierre de sesión ni vencimiento, porque así funciona la autenticación básica; D-003 lo acepta hasta VS-002 |
| 6 | Entradas del usuario | OK | El servidor valida (`validate-link-input.ts`): esquema `http`/`https` (bloquea `javascript:` y `data:`), largos de 2048 y 150, y un valor que no es texto cuenta como vacío. React escapa la descripción y la dirección corta. `message-page-html.ts` solo usa textos fijos. `Location` sale de `new URL(...).href`, así que no puede llevar saltos de línea. Redirigir a cualquier destino es la función del producto, y solo el dueño con su clave crea enlaces. Los bordes que esperan (BRK-C-1, BRK-C-4) no se repiten |
| 7 | Configuración | Hallazgo | **`next.config.ts` no define encabezados de seguridad: hallazgo 1.** Los errores no muestran detalles internos (`INTERNAL_ERROR` genérico y la página de la app). El 500 genérico de Next sin `DATABASE_URL` ya es **DT-005**. Next no publica mapas de código en producción por defecto. Las previsualizaciones no tienen la protección de Vercel (D-013), pero piden la clave del panel y usan su propia rama de Neon, no la de producción. La CI tiene solo permiso de lectura (`permissions: contents: read`) y no usa `pull_request_target` |
| 8 | Privacidad en logs | OK | `web/src` no tiene `console.*` (búsqueda: 0), y los `catch` no registran nada. Los datos que quedan en la URL al enviar antes de que cargue la página son **BRK-U-4**, un borde que espera a VS-003; no se repite |
| 9 | Inyección de prompt | No aplica | La slice no usa IA: `web/package.json` no tiene SDK de IA, y `web/src` no hace llamadas de red a otros sitios (el único `fetch` es a `/api/links`, la propia app) |
| 10 | Datos de prueba | OK | Unitarias e integración: PGlite en memoria. CI: PostgreSQL local. E2E locales: rama `dev` de Neon. P-10: la previsualización, con su rama `preview/<rama>`. Ninguna corre contra producción (`evidence/lote-8/publicadas.md`). Los datos son ficticios (`ejemplo.com`) |
| — | Cadena de entrega | Hallazgo | Hallazgos 3 a 7. La CI no tiene problemas |

## Hallazgos
| # | Severidad | Origen | Archivo:línea | Qué pasa (tipo de fallo) | Cómo podría aprovecharse | Cómo se corrige |
|---|---|---|---|---|---|---|
| 1 | Media | Del cambio | `web/next.config.ts:3-5` (sin `headers()`); respuestas de `web/src/proxy.ts:16-25` | **Faltan los encabezados que impiden mostrar el panel dentro de otra página (clickjacking).** Ni `/admin` (con respuesta 200 o 401) ni las demás páginas envían `X-Frame-Options` ni `Content-Security-Policy: frame-ancestors`, y Next no los agrega por defecto. Tampoco envían `X-Content-Type-Options: nosniff` ni `Referrer-Policy`. Aprovecharlo es difícil: la página ajena no puede escribir en los campos del panel; solo podría engañar al dueño para que haga clic dentro del marco invisible, mientras el navegador recuerda la clave | Una página maliciosa podría poner el panel, invisible, encima de un botón suyo, para que el dueño haga clic en su propio panel sin saberlo | En `web/next.config.ts`, agregar `async headers()` con `source: "/:path*"` y estos encabezados: `X-Frame-Options: DENY`, `Content-Security-Policy: frame-ancestors 'none'`, `X-Content-Type-Options: nosniff` y `Referrer-Policy: strict-origin-when-cross-origin`. Según el código de Next.js (Context7, `resolve-routes.ts`), estos encabezados se unen a los de la respuesta que arma `proxy`. Respaldo: una prueba que pida `/admin` sin clave (401), `/admin` con clave (200) y `/`, y compruebe en las tres los dos encabezados contra marcos |
| 2 | Media | Del cambio | `web/src/server/admin-auth.ts:16-31`, usado en `web/src/proxy.ts:11` y `web/src/server/links/create-link-handler.ts:38` | **No hay límite de intentos para el usuario y la clave.** `/admin` y `POST /api/links` aceptan intentos sin límite ni espera, así que la protección depende solo de que la clave sea larga y aleatoria. Nadie decidió un largo mínimo (D-003 y D-005 no lo dicen) | Alguien podría probar claves sin parar, con un programa, hasta adivinarla si es corta o común | **Hoy, sin código:** confirmar que `ADMIN_KEY` en Vercel tenga 20 o más caracteres aleatorios hechos con un gestor de claves, y registrarlo como supuesto. **Después:** el límite de intentos llega con el acceso por correo de VS-002 (A-007, A-008). Si la clave temporal sigue después de VS-002, evaluar una regla de límite de peticiones en el firewall de Vercel para `/admin` y `/api/links` |
| 3 | Media | Del cambio | `.claude/agents/security.md:24` | **La guarda de gitleaks no garantiza que el secreto salga oculto, y deja escribir archivos.** El permiso empieza por `gitleaks … --redact`, pero el agente puede repetir la opción más adelante con otro valor. Según la documentación de gitleaks 8.30.1 (Context7), `--redact` acepta un porcentaje de 0 a 100; si se repite, vale el último, así que `--redact=0` mostraría el secreto completo. La guarda no lo impide: `matchesForbidden` solo bloquea un `--redact` exacto o con `=` si aparece en la lista, y no aparece. Además: `--log-opts` pasa opciones a `git log`, y por ahí `--output=<archivo>` escribe un archivo; `--diagnostics` y `--diagnostics-dir` escriben archivos o abren un servidor de diagnóstico | Un agente que se equivoque (o desobedezca) podría mostrar en su sesión la clave real del panel que está en `web/.env.local`, sin pasar por la guarda de lectura de `.env*` | En `security.md:24`, agregar `"!--log-opts"` `"!--diagnostics"` `"!--diagnostics-dir"` `"!--report-template"` `"!-i"` `"!--gitleaks-ignore-path"`. Para el ocultamiento: en `guard-bash-allowlist.mjs`, que un token prohibido terminado en `=` (por ejemplo `"!--redact="`) bloquee toda palabra que **empiece** por él; luego agregar `"!--redact="` a esta guarda (el `--redact` del permiso no cambia). Respaldo: casos en `guards.test.mjs` donde `gitleaks git --redact --no-banner --redact=0 .` y `--log-opts=--output=x` quedan bloqueados |
| 4 | Media | Del cambio | `.claude/agents/reviewer.md:24` | **La guarda de Stryker deja ejecutar cualquier comando y sobrescribir el código.** El permiso del reviewer termina en `--mutate` y admite más opciones después. Según la documentación de Stryker 10.1.1 (Context7), `-b`/`--buildCommand "<comando>"` ejecuta ese comando, e `--inPlace` muta los archivos reales de `web/src` y solo los devuelve al terminar. La guarda no prohíbe ninguna de las dos. Además, `--reporters` ya no está prohibido para ninguna herramienta del reviewer, y `jscpd --reporters html` escribe una carpeta de reportes. En ESLint, `-f`/`--format <ruta>` carga un archivo JS | El reviewer, que solo debe leer, podría correr un comando que no está en su lista. Y si una corrida con `--inPlace` se corta, el código de la app quedaría mutado sin que nadie lo note | En `reviewer.md:24`, agregar `"!-b"` `"!--buildCommand"` `"!--inPlace"` `"!--plugins"` `"!--appendPlugins"` `"!--tempDirName"` `"!--incremental"` `"!--incrementalFile"` `"!-f"` `"!--format"` `"!--reporter"` `"!--preprocessor"` (las dos últimas son de knip). Para `--reporters`: cambiar el permiso de jscpd por el texto exacto `npx -y jscpd@5.4.3 src --min-lines 10` y su variante con `tests`. Así, lo que no empiece exactamente así queda fuera (el permiso de Stryker sigue necesitando `--reporters clear-text,progress`). Respaldo: casos en `guards.test.mjs` donde `--buildCommand` e `--inPlace` quedan bloqueados |
| 5 | Media | Del cambio | `.claude/agents/breaker-user.md:19` | **La guarda de lectura del breaker-user no oculta los archivos de secretos.** Oculta `web/src`, pero no `web/.env.local`. En la carpeta del breaker-user, ese archivo es una copia con la **clave real del panel**: según orchestrator-playbook §8, paso 3, solo se cambia la conexión a la base. Las reglas `deny` de `.claude/settings.json:4-6` cubren `/.env`, `/.env.*` (solo en la raíz) y `/**/.env`, pero no `**/.env.local`. Los demás agentes de revisión llevan el hook `--direct-only .env …`; este no | El agente podría leer la clave real del panel y copiarla en su reporte o su evidencia, y quedaría en el repositorio público | En `breaker-user.md`, agregar un segundo hook `Read|Grep` igual al de `security.md:20` (`guard-read-zone.mjs --direct-only .env .env.local …`), y agregar `"Read(/**/.env.*)"` a `.claude/settings.json`, que protege a todos los agentes. Respaldo: un caso en `guards.test.mjs` que intente leer `web/.env.local` con los argumentos reales del breaker-user y quede bloqueado. Al tester (`tester.md:19`) le falta lo mismo, pero eso es preexistente y va en la deuda |
| 6 | Media | Preexistente | Permiso `"git diff"` en `.claude/agents/security.md:24`, `reviewer.md:24`, `breaker-code.md:23` y `coder.md:25` | **`git diff --no-index` deja leer cualquier archivo.** Según la documentación de git (Context7), compara dos rutas cualesquiera del disco, aunque estén ignoradas o fuera del repositorio. Así, `git diff --no-index` contra `web/.env.local` mostraría sus valores sin pasar por la guarda de lectura de `.env*`. El permiso `"git diff"` ya estaba en `main` | Igual que en el 5: un agente podría ver la clave real o la cadena de conexión a la base | Agregar `"!--no-index"` a todas las guardas que permiten `git diff` (security, reviewer, breaker-code, coder y debugger), con un caso en `guards.test.mjs` |
| 7 | Baja | Del cambio | `.claude/agents/breaker-user.md:23` y `breaker-code.md:23` | **Las herramientas de prueba tienen opciones de escritura sin prohibir.** En Playwright no está prohibida `--output <carpeta>`, y según su documentación (Context7) esa carpeta **se vacía al empezar la corrida**. Además, `--reporter` y `--add-reporter` aceptan un archivo JS. En Vitest, `--outputFile` no coincide con `"!--output-file"`. **Es un riesgo aceptado de fondo:** los dos breakers escriben y corren su propio código de prueba, que puede hacer cualquier cosa; la guarda solo frena errores, y el breaker-user trabaja en una carpeta aparte | Un error de tecleo como `--output src` borraría el código de la carpeta del breaker en plena revisión | En `breaker-user.md:23`, agregar `"!--output"` `"!--reporter"` `"!--add-reporter"` `"!--last-failed-file"`. En `breaker-code.md:23`, agregar `"!--outputFile"` `"!--reporter"` `"!--globalSetup"` `"!--setupFiles"`. Al tester le falta lo mismo, pero eso es preexistente |

## Deuda técnica propuesta (Media / Baja)
- DT-propuesta — Encabezados de seguridad (hallazgo 1: contra marcos, `nosniff`, `Referrer-Policy`) — Media — antes de publicar VS-001 en producción, porque son pocas líneas en `next.config.ts`; a más tardar, en VS-002.
- DT-propuesta — Sin límite de intentos con la clave temporal (hallazgo 2) — Media — ahora: confirmar el largo de `ADMIN_KEY` y registrarlo como supuesto; en VS-002: el límite de intentos.
- DT-propuesta — Guardas de la cadena de entrega (hallazgos 3, 4, 5 y 7) — Media — antes de la próxima revisión de cierre (VS-002), en un lote de mantenimiento de las guardas con sus casos en `guards.test.mjs`.
- DT-propuesta — `git diff --no-index` rodea la guarda de `.env*` en todos los agentes que tienen `git diff` (hallazgo 6) — Media, preexistente — en ese mismo lote.
- DT-propuesta — El tester (`tester.md:19`) no oculta `web/.env.local`, `settings.json` no niega `**/.env.*` y la guarda del tester no prohíbe `--output` ni `--outputFile` (la parte preexistente de los hallazgos 5 y 7) — Media, preexistente — en ese mismo lote.
- Ya registrados, no se repiten: **DT-002** (las 4 moderadas de `npm audit`, sin cambio) y **DT-005** (500 genérico sin `DATABASE_URL`).

## Lecciones propuestas
- **Exigir una opción no fija su valor.** Si la guarda pide `--redact` al inicio, el agente puede repetir la opción más adelante con otro valor (`--redact=0`), y vale el último. Toda opción obligatoria de una guarda necesita también prohibir su forma con `=`. — Categoría Herramienta y guardas. Por qué: es el único control que evita que el detector muestre secretos.
- **Cada guarda nueva se revisa contra todas las opciones de la herramienta**, no solo contra las que escriben reportes. `--buildCommand` (Stryker), `--output` (Playwright, que vacía la carpeta), `--no-index` (git) y `--log-opts` (gitleaks) no escriben reportes, pero ejecutan, borran o leen. — Categoría Herramienta y guardas.
- **Las reglas `deny` de `settings.json` deben cubrir los nombres reales de los archivos de secretos**, como `.env.local` dentro de subcarpetas, no solo `.env`. — Categoría Secretos.

## Autorrevisión
**Rondas:** 2 · **Ronda 1:** 2 ❌ → (7) el conteo del Resumen no coincidía con la tabla de hallazgos; lo corregí (7 hallazgos: 6 Media y 1 Baja; 6 del cambio y 1 preexistente). (13) La corrección de `--reporters` en el hallazgo 4 no era concreta; ahora dice el permiso exacto de jscpd. · **Ronda 2:** 0 ❌

| # | Punto | Resultado | Evidencia |
|---|---|---|---|
| 1 | Las 10 filas de OWASP | ✅ | Las 10 filas tienen estado, más una fila para la cadena de entrega. El único "No aplica" es el 9 (IA), y comprobé su premisa: no hay SDK de IA en `package.json` ni llamadas a otros sitios en `web/src` |
| 2 | Detector y auditoría, con la cifra comparada | ✅ | gitleaks git: 0 (antes, 0 en TC-039). gitleaks dir: 13, todos en archivos ignorados (`git status --short --ignored`). npm audit: 4 moderadas de desarrollo, las mismas de DT-002. `--omit=dev`: 0 |
| 3 | Dependencias nuevas en el plan y decididas | ✅ | Comparé el plan §2.3 con `package.json`: next, drizzle-orm, pg y @vercel/functions (D-008, D-009); vitest, playwright y pglite (D-010); drizzle-kit (D-009) |
| 4 | Todo lo que recibe entrada del usuario, y los hallazgos de los breakers | ✅ | Leí `create-link-handler.ts`, `validate-link-input.ts`, `normalize-long-url.ts`, `create-link.ts`, `open-short-link-handler.ts`, las dos `route.ts`, `proxy.ts`, `admin-auth.ts`, `ShortenForm.tsx`, `ShortUrlResult.tsx` y `message-page-html.ts`. BRK-U-3/4/5, BRK-C-1/2/4 y DT-005: ningún tercero los provoca con más efecto que el ya clasificado (BRK-U-4 solo pasa en el navegador del dueño; BRK-C-1 y BRK-C-4 exigen la clave). BRK-U-2: corrección verificada |
| 5 | Cadena de entrega del diff | ✅ | `ci.yml`; las guardas de `breaker-code.md`, `breaker-user.md`, `reviewer.md` y `security.md`; los skills `security-checklist`, `review-checklist` y `orchestrator-playbook` (los comandos de Neon mandan la conexión a un archivo, sin valores); y cómo comparan `guard-bash-allowlist.mjs` y `guard-read-zone.mjs`. Salieron los hallazgos 3 a 7 |
| 6 | Rondas anteriores | ✅ (no aplica) | Es la ronda 1: no hay hallazgos de seguridad anteriores |
| 7 | `archivo:línea` existe y el origen está comprobado | ✅ | Releí cada línea citada. `git diff main...HEAD` muestra `next.config.ts`, `proxy.ts` y `admin-auth.ts` como archivos nuevos, y las líneas de hook de `security.md`, `reviewer.md`, `breaker-user.md` y `breaker-code.md` como modificadas. El permiso `"git diff"` ya estaba en `main`, así que el 6 es preexistente. `settings.json` y `tester.md` no están en el diff: esa parte es preexistente. El conteo ya coincide con la tabla |
| 8 | Severidad con su paso de §4 | ✅ | 1: paso 3 ("encabezado faltante"). 2: paso 3 ("límite de intentos débil"). 3 a 6: descarté el paso 1 (solo un agente de la sesión vería el secreto, por error o desobediencia; no un tercero) y el paso 2 (no se aprovecha desde afuera), así que quedan en el paso 3. Entre Media y Baja elegí Media por el paso 5, porque tocan la clave real o ejecutan comandos. 7: paso 4 (riesgo de fondo ya aceptado y sin secretos) |
| 9 | Crítica o Alta alcanzable | ✅ (no aplica) | No hay Crítica ni Alta |
| 10 | Comportamiento de herramientas verificado en Context7 | ✅ | gitleaks v8.30.1 (`--redact uint[=100]`, `--log-opts`, `--diagnostics`); Stryker v10.1.1 (`-b/--buildCommand`, `--inPlace`); Playwright (`outputDir` se vacía al empezar, `--output`); git (`diff --no-index`); Next.js (los encabezados de `next.config` se unen a los de `proxy`, `resolve-routes.ts`) |
| 11 | Sin secretos ni ataques paso a paso | ✅ | Releí el reporte: solo hay nombres de variables y tipos de aviso, ningún valor. Cada "cómo podría aprovecharse" ocupa una frase, sin página ni comando de ataque |
| 12 | Sin repetir un `DT` | ✅ | DT-002 y DT-005 se citan sin repetirlos. DT-001, DT-003 y DT-004 no se cruzan con ningún hallazgo |
| 13 | Prueba del coder | ✅ | Cada fila trae el archivo, la opción o el encabezado exactos y su respaldo. El 3 dice el ajuste exacto de `guard-bash-allowlist.mjs` (token terminado en `=`); el 4, el permiso exacto de jscpd. Las guardas las escribe el Manager, no el coder (orchestrator-playbook) |
| 14 | Prueba del usuario | ✅ | Los "cómo podría aprovecharse" hablan de una página maliciosa, de probar claves sin parar o de un agente que ve la clave, sin jerga |

STATUS: DONE

# Ronda 2

# Revisión de seguridad — VS-001 — ronda 2
**Fecha:** 2026-12-09 · **Rama revisada:** `feature/VS-001-acortar-y-abrir` (`8ef38da`) vs. `main` · **Desde:** `7010ac6` · **Nivel:** Alto

## Resumen
**Ninguna Crítica ni Alta: nada bloquea el DoD.** Tampoco hay una Crítica o Alta preexistente que llevar al usuario.
- **El hallazgo 1 (SEC-1, clickjacking) quedó corregido.** Los 4 encabezados salen en todas las respuestas: las páginas, el 401 que arma `proxy.ts` y el 307, 404 y 500 de las rutas `route.ts`.
- **0 hallazgos nuevos.** Ni `decodeURI` ni los encabezados abren un riesgo de seguridad. El único efecto nuevo (`%25` se lee como `%`) ya lo acepta el plan y solo puede afectar al dueño.
- **Los hallazgos 2 a 7 (SEC-2 a SEC-7) siguen abiertos como deuda aprobada** (D-026; DT-006 a DT-008 según el Manager). No se repiten.
- **Herramientas, sin cambios frente a la ronda 1:** el historial no tiene secretos; los avisos en archivos están todos en archivos ignorados; en producción, 0 vulnerabilidades; las 4 moderadas de desarrollo son DT-002.

## Hallazgos de rondas anteriores
| # anterior | Estado | Nota |
|---|---|---|
| 1 (SEC-1) — faltan los encabezados contra marcos | **Corregido** | `web/next.config.ts:4-15` declara `async headers()` con `source: "/:path*"` y los 4 encabezados con los valores exactos del plan §5.4: `X-Frame-Options: DENY`, `Content-Security-Policy: frame-ancestors 'none'`, `X-Content-Type-Options: nosniff` y `Referrer-Policy: strict-origin-when-cross-origin`. **Respuestas de `proxy.ts` (401):** según la documentación de Next.js 16.4.5 (Context7, `proxy.mdx`, "Execution order"), los `headers` de `next.config` se aplican **antes** del proxy (paso 1 de 8). Así se agregan también a la respuesta que el proxy arma él mismo (`proxy.ts:18-25`). **Rutas `route.ts`:** el 307 y el 404 de `open-short-link-handler.ts` y el 201 y 400 de `/api/links` pasan por el mismo `source: "/:path*"`. El 500 no tiene prueba, pero sale por la misma regla. **Respaldo:** `e2e/review-round-2-checks.ts:44-85`. Son 7 respuestas: `/` 200, `/admin` 401 y 200, POST 201 y 400, código existente 307 e inexistente 404. Compara los 4 valores juntos y exactos. Según el reporte del coder, las 7 fallaron sin `headers()` y pasan con él (74/74 E2E). **Lo que no está comprobado:** las 7 corrieron contra `next dev`, no contra un despliegue de Vercel. La documentación dice que el orden es el mismo, así que no es un hallazgo. Conviene que el Manager mire los encabezados del 401 de `/admin` en la previsualización (P-10) |
| 2 (SEC-2) — sin límite de intentos | Sigue abierto (deuda aprobada) | D-026, clasificacion-9c.md:55. El usuario confirmó una clave aleatoria de 15 a 18 caracteres. La ronda no toca `admin-auth.ts` (solo agrega una prueba, `admin-auth.test.ts:46-50`) |
| 3 (SEC-3) — guarda de gitleaks | Sigue abierto (deuda aprobada) | clasificacion-9c.md:56. `git diff 7010ac6..HEAD --name-only -- .claude .github` no lista ningún archivo: la ronda no tocó guardas |
| 4 (SEC-4) — guarda de Stryker | Sigue abierto (deuda aprobada) | Igual que el 3 |
| 5 (SEC-5) — breaker-user lee `.env.local` | Sigue abierto (deuda aprobada) | Igual que el 3 |
| 6 (SEC-6) — `git diff --no-index` | Sigue abierto (deuda aprobada, preexistente) | Igual que el 3 |
| 7 (SEC-7) — opciones de escritura de Playwright y Vitest | Sigue abierto (deuda aprobada) | Igual que el 3 |

## Qué podía abrir la corrección (revisado)
- **`decodeURI` en la dirección normalizada (`normalize-long-url.ts:12-22`):**
  - `normalizedUrl` solo se usa para el índice único (`create-link.ts:36` y `:41`). No sale al navegador: la respuesta 201 trae 4 campos. No va a ningún encabezado: el `Location` sale de `longUrl` (`open-short-link-handler.ts:36`). Tampoco se muestra en pantalla.
  - Si `decodeURI` dejara un salto de línea, un espacio o `<` en ese texto, solo llegaría a la base. La inserción de Drizzle lo parametriza (`insert().values()`), así que no hay inyección.
  - `decodeURI` no decodifica los reservados (`/ ? # & = …`): `a%2Fb` sigue distinto de `a/b`, y el tester lo prueba en los dos órdenes.
  - Un `%` mal formado no da 500: el `try/catch` de `:17-21` lo deja como estaba, y la prueba unitaria y la del tester lo cubren.
  - El dominio no se decodifica: `url.host` queda fuera de `withAccents`.
  - Efecto aceptado del plan §5.1.2: `%25` pasa a `%`. Eso puede juntar dos direcciones distintas (p. ej. `/%2523` y `/%23`) y dar un 409 falso. **No es de seguridad:** solo el dueño, con su clave, crea enlaces, y un 409 no guarda nada ni revela otro enlace. No lo reporto.
  - El largo de más de 2048 con `%` mal formado y muchas letras no ASCII ya está en el plan como familia de BRK-C-4. Solo lo provoca el dueño. No se repite.
- **Encabezados nuevos:**
  - `Referrer-Policy: strict-origin-when-cross-origin` en el 307 público hace que el sitio de destino reciba como mucho el origen de la página que enlazó, no la dirección completa. Mejora la privacidad.
  - `X-Content-Type-Options: nosniff` no rompe `styles.css`: Next la sirve como `text/css`, y las E2E de pantalla siguen en verde según el coder.
  - No hay otra CSP que entre en conflicto.
- **`AppHeader.tsx` y `layout.tsx`:** solo cambian un texto fijo por `texts.brand`. React lo escapa y no lleva entrada del usuario.

## Resultado de las herramientas
| Revisión | Comando | Resultado |
|---|---|---|
| Secretos en el historial | `gitleaks git --redact --no-banner .` (raíz) | **0 hallazgos** en 102 commits. En la ronda 1 fueron 0 en 91: sin cambio |
| Secretos en los archivos | `gitleaks dir --redact --no-banner -v .` (raíz) | **12 avisos, todos en archivos ignorados (L-047):** 1 en `web/.env.local:2` (`generic-api-key`, la clave del panel, enmascarada) y 11 en `web/.next/**` (claves de vista previa y de cifrado que genera Next). `git status --short --ignored` muestra `!! web/.env.local` y `!! web/.next/`, así que hay **0 en archivos versionados**. En la ronda 1 fueron 13. La diferencia es 1 aviso menos dentro de `web/.next/`, que Next regenera en cada compilación; los versionados siguen en 0 |
| Dependencias (todas) | `npm audit` (en `web/`) | **4 moderadas, solo de desarrollo** (`esbuild` → `drizzle-kit`): **DT-002**, la misma cifra de la ronda 1 |
| Dependencias (producción) | `npm audit --omit=dev` (en `web/`) | **0 vulnerabilidades**, igual que en la ronda 1 |
| Dependencias y cadena de entrega del diff | `git diff 7010ac6..HEAD --name-only -- .claude .github web/package.json web/package-lock.json` | No lista ningún archivo: la ronda no cambia dependencias, guardas ni CI |

## Checklist OWASP (solo lo cambiado desde `7010ac6`)
| # | Riesgo | Estado | Nota |
|---|---|---|---|
| 1 | Acceso a datos ajenos | OK | `proxy.ts`, `admin-auth.ts`, `create-link-handler.ts` y las `route.ts` no cambian (diff de `web/src`: solo `normalize-long-url.ts`, `AppHeader.tsx`, `layout.tsx` y pruebas). Hay una prueba nueva que refuerza el acceso: una clave sin `:` no entra (`admin-auth.test.ts:46-50`) |
| 2 | Inyección | OK | `normalizedUrl` decodificado solo llega a `insert().values()` de Drizzle, que lo parametriza (`create-link.ts:31-42`). No hay SQL armado con texto en el diff |
| 3 | Secretos | OK | gitleaks: 0 en el historial y 0 en archivos versionados. Las pruebas nuevas usan valores ficticios (`clave-de-prueba`, `ana:x@ejemplo.com`) y toman la clave E2E del entorno (`adminCredentials()`, sin valor escrito) |
| 4 | Dependencias vulnerables | OK | Sin dependencias nuevas ni cambiadas. Producción: 0. DT-002 sin cambio |
| 5 | Autenticación y sesiones | OK (SEC-2 sigue como deuda) | El diff no toca la autenticación; solo agrega pruebas. El límite de intentos es SEC-2, en deuda aprobada |
| 6 | Entradas del usuario | OK | `decodeURI` revisado arriba: no abre inyección ni salida a encabezados o pantalla, y el `%` mal formado no da 500. La validación de `longUrl` no cambia: el tope de 2048 se mide sobre lo escrito (control del tester con 2049 → 400) |
| 7 | Configuración | OK | SEC-1 corregido: 4 encabezados en todas las respuestas, también el 401 del proxy, por el orden de ejecución documentado. Queda la nota de mirarlos en la previsualización |
| 8 | Privacidad en logs | OK | En el diff de `web/src` no hay `console.*`, y `withAccents` no registra nada en su `catch` |
| 9 | Inyección de prompt | No aplica | La premisa sigue en pie: `package.json` no cambia (no hay SDK de IA), y el diff de `web/src` no agrega `fetch` ni llamadas de red |
| 10 | Datos de prueba | OK | Las pruebas nuevas usan `ejemplo.com`, `app.test` y PGlite en memoria (`createTestDb`). Las E2E usan la rama `dev` local. Los temporales `tmp-ref-round2` del tester ya no existen (Glob: 0) |
| — | Cadena de entrega | OK | La ronda no cambió `.claude/` ni `.github/`. En las pruebas nuevas de `tests/acceptance/**/*round-2*` no hay importaciones de `fs`, `child_process` ni `http`, ni lecturas de `process.env` (búsqueda: 0) |

## Hallazgos
Ninguno nuevo en esta ronda.

| # | Severidad | Origen | Archivo:línea | Qué pasa (tipo de fallo) | Cómo podría aprovecharse | Cómo se corrige |
|---|---|---|---|---|---|---|
| — | — | — | — | — | — | — |

## Deuda técnica propuesta (Media / Baja)
- Ninguna nueva. SEC-2 a SEC-7 ya son deuda aprobada (D-026; DT-006 a DT-008 según el Manager). Todavía no están escritas en `_project/tech-debt.md`, y el Manager las registra al cierre. DT-002 no cambia.

## Lecciones propuestas
- **Un encabezado de seguridad declarado en la configuración se comprueba también en las respuestas que arma el código a mano** (el 401 del proxy, las páginas de mensaje de una ruta), no solo en las páginas. La prueba de la ronda 2 cubre las 7 respuestas del contrato, y por eso detecta un `headers()` limitado a algunas rutas. — Categoría Seguridad. Por qué: es donde se suele olvidar el encabezado.

## Autorrevisión
**Rondas:** 2 · **Ronda 1:** 1 ❌ → (7) el conteo de `gitleaks dir` decía 12 y la comparación con la ronda 1 (13) no estaba explicada. Ahora dice que la diferencia está dentro de `web/.next/` (ignorado y regenerado) y que los versionados siguen en 0. · **Ronda 2:** 0 ❌

| # | Punto | Resultado | Evidencia |
|---|---|---|---|
| 1 | Las 10 filas de OWASP | ✅ | Las 10 filas tienen estado, más la fila de cadena de entrega. El único "No aplica" es el 9, y su premisa sigue en pie: `package.json` no cambia y el diff de `web/src` no agrega `fetch` |
| 2 | Detector y auditoría, con la cifra comparada | ✅ | gitleaks git: 0 en 102 commits (antes 0 en 91). gitleaks dir: 12, todos ignorados (antes 13, explicado). npm audit: 4 moderadas de desarrollo = DT-002 (sin cambio). `--omit=dev`: 0 (sin cambio) |
| 3 | Dependencias nuevas en el plan y decididas | ✅ (no aplica) | `git diff 7010ac6..HEAD --name-only -- web/package.json web/package-lock.json` no lista nada |
| 4 | Todo lo que recibe entrada del usuario, y los hallazgos de los breakers | ✅ | Leí `normalize-long-url.ts` (nuevo), `create-link.ts`, `open-short-link-handler.ts`, `schema.ts` y `proxy.ts` para seguir `normalizedUrl` y los encabezados. Los breakers no corrieron en esta ronda. BRK-C-4 (largo) ya está en el plan y solo lo provoca el dueño |
| 5 | Cadena de entrega del diff | ✅ | La ronda no cambia `.claude/` ni `.github/` (git diff por rutas). Busqué en las pruebas nuevas importaciones de sistema de archivos, procesos o red y lecturas de `process.env`: 0 |
| 6 | Rondas anteriores | ✅ | Tabla "Hallazgos de rondas anteriores": 1 corregido, con la prueba y la documentación; 2 a 7 siguen abiertos como deuda aprobada (clasificacion-9c.md:55-56). Detector y auditoría corridos completos |
| 7 | `archivo:línea` existe y el origen está comprobado | ✅ | No hay hallazgos nuevos. Las líneas citadas (`next.config.ts:4-15`, `normalize-long-url.ts:12-22`, `create-link.ts:36`, `open-short-link-handler.ts:36`, `proxy.ts:18-25`, `admin-auth.test.ts:46-50`, `review-round-2-checks.ts:44-85`) las releí en el disco y en el diff |
| 8 | Severidad con su paso de §4 | ✅ (no aplica) | Sin hallazgos nuevos. El efecto de `%25` lo descarté con el paso 1 (nadie ajeno ve ni cambia datos), el paso 2 (solo el dueño con clave) y el paso 4: no es una práctica de seguridad pendiente, sino un efecto funcional que el plan acepta |
| 9 | Crítica o Alta alcanzable | ✅ (no aplica) | No hay Crítica ni Alta |
| 10 | Comportamiento de herramientas verificado en Context7 | ✅ | Next.js v16.4.5, `proxy.mdx` "Execution order": los `headers` de `next.config` van en el paso 1, antes del proxy. Para `decodeURI` uso el comportamiento estándar de JavaScript, que respaldan las pruebas del coder y del tester (`a%2Fb`, `%` mal formado) |
| 11 | Sin secretos ni ataques paso a paso | ✅ | Releí la sección: la clave aparece solo como "enmascarada" y por su tipo. Los ejemplos de `%2523` y `/%23` describen un 409 del propio dueño, no un ataque |
| 12 | Sin repetir un `DT` | ✅ | SEC-2 a SEC-7 van como "Sigue abierto (deuda aprobada)", no como filas nuevas. DT-002 se cita sin repetirlo |
| 13 | Prueba del coder | ✅ (no aplica) | No hay Crítica ni Alta. La nota del 401 en la previsualización es para la verificación del Manager, no para el coder |
| 14 | Prueba del usuario | ✅ | El resumen habla de "encabezados que impiden mostrar la app dentro de otra página" (heredado del hallazgo 1) y de un "409 falso" que solo afecta al dueño, sin jerga de ataque |

STATUS: DONE
