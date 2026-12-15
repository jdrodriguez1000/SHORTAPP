# Lecciones aprendidas
**Última actualización:** 2026-12-15
**Último ID usado:** L-125

> **Reglas del archivo:**
> - Dos capas: índice por categoría (una línea `L-XXX — lección` por vigente, máx. ~40 líneas) + registro completo (solo se agrega).
> - Categorías: Enlaces y acceso · Producto y estructura · Herramienta · Datos y supuestos · Proceso y memoria.
> - Formato: `### L-XXX — fecha — título` + `Categoría` · `Etapa` (Construcción / Operación) · `Qué pasó` · `Lección` · `Por qué importa` · `Cómo aplicarla` · `Estado` · `Relacionada con`.
> - Estados: `Vigente` · `Obsoleta` · `Promovida a <AGENTS.md / C-XXX / D-XXX>`. Obsoletas y promovidas salen del índice. Única edición permitida: `Estado`.
> - Se registran errores **y aciertos**; el agente las propone **en el momento** en que ocurren y las registra en el cierre de sesión sin volver a preguntar.
> - Ante un problema, o antes de construir algo, leer el índice de la categoría que toca.
> - **Una lección escrita no basta contra un error que se repite:** si se repite, se ataja en el origen (una guarda, una prueba o una regla) y la lección pasa a `Promovida`.
> - **Marca `→ VEGU`:** toda lección o decisión **de método** (flujo de agentes, memoria, pruebas, proceso; no del dominio ni del stack) lleva `→ VEGU` al final. Al cerrar cada slice se revisan las marcadas y, si tienen evidencia, se llevan a VEGU.

## Índice por categoría (lecciones vigentes)

### Producto y estructura
- L-001 — Preguntar cómo se usa algo, no solo dónde "corre": "solo en mi PC" escondía que los enlaces se comparten y se abren en el celular. → VEGU

### Herramienta
- L-005 — `create-next-app` de Next.js 16 ofrece crear su propio `AGENTS.md`: en un proyecto VEGU se responde **No** (chocaría con el `AGENTS.md` del proyecto). → VEGU
- L-007 — Al planear versiones exactas, cruzar sus dependencias "peer" con lo que trae la plantilla del framework: Vitest 5 chocó con el `@types/node@^20` de `create-next-app`. → VEGU
- L-008 — `create-next-app@16.4.5` agrega una pregunta de "agent feedback" que el plan no preveía: se responde **No**; en modo no interactivo, pasar cada respuesta como opción (`--no-agent-feedback`).
- L-002 — Insertar texto con caracteres especiales (`&`, `/`) en archivos con Python, no con `sed`: el `&` del reemplazo se vuelve el texto encontrado.
- L-010 — En Next.js 16, `tsc --noEmit` falla en una copia limpia (`LayoutProps` no existe) porque los tipos de rutas solo se generan con `next dev`, `next build` o `next typegen`: el `typecheck` corre `next typegen` antes (D-017).
- L-011 — Vercel, al importar, solo lista las carpetas de `main`: si la app vive todavía en una rama, se importa con los valores por defecto y el Root Directory se escribe después en *Settings → Build and Deployment* (campo de texto libre).
- L-012 — `next dev` crea y vuelve a crear `web/AGENTS.md` aunque en `create-next-app` se haya dicho No: se guarda en git para que la carpeta quede limpia (D-018).
- L-013 — En Next.js 16 con React 19, la hoja de `public/` se enlaza desde el layout con `<link rel="stylesheet" href="/styles.css" precedence="default" />`: sin `precedence`, React no la sube al `<head>`.
- L-015 — Playwright: `page.route` no ve las credenciales de `httpCredentials`; para probar variantes de autenticación básica se manda `Authorization` con `setExtraHTTPHeaders` y se deja una sola prueba con `httpCredentials` para el desafío real.
- L-016 — Next.js 16: `proxy.ts` puede devolver un `new Response(...)` propio y sus encabezados (`WWW-Authenticate`, `Content-Type`, `Cache-Control`) llegan exactos al navegador.
- L-020 — Write y Edit convierten los escapes `·` de TypeScript en el carácter real: para que un carácter especial quede visible como código en una prueba se usa `String.fromCharCode(0x00b7)`.
- L-021 — Playwright: los locators CSS entran en el shadow DOM (herramientas de Next.js, `next-route-announcer` con `role="alert"`); para contar elementos de la página se usa `document.querySelectorAll` dentro de `page.evaluate`.
- L-022 — Para probar que una tecla "no envía nada", se registran las peticiones y se cierra la ventana con una petición centinela; no se espera un tiempo fijo.
- L-025 — Antes de guiar al usuario en un servicio, mirar qué tipo de cuenta tiene: su Neon era "Neon × Vercel", donde los proyectos solo se crean desde Vercel; los pasos de la integración "de cuenta propia" no servían.
- L-026 — Vitest en Windows: el alias con clave de texto `"@/"` no resuelve (`Cannot find package '@/db/schema'`); se usa `alias: [{ find: /^@\//, replacement: <ruta de src/> }]`.
- L-017 — Vercel: mientras la app no esté en `main`, el despliegue de producción (y su Redeploy) falla con "Root Directory web does not exist": es esperado, no se cambia el Root Directory; las variables nuevas se aplican en el próximo despliegue, sin Redeploy.
- L-028 — Vitest + PGlite: crear una base con migraciones tarda ~4 s; una base por archivo con la tabla vaciada antes de cada caso bajó 89 casos de 325 s a 17 s.
- L-029 — Escribir las pruebas como una lista de casos que reciben las funciones permite correrlas contra la real, una versión vacía y daños desde un solo archivo temporal; los generadores falsos lanzan un error claro si se les piden valores de más. → VEGU
- L-032 — Playwright: un botón con `aria-disabled="true"` no se pulsa con `click()` (lo trata como deshabilitado y espera); para probar que "otro clic no envía" se usa `click({ force: true })`.
- L-033 — Para que una prueba de pantalla falle por "el envío no hace nada" y no por un tiempo de espera, se registran las peticiones con `page.on("request")` y se exige el conteo con `expect.poll(…, { message })`.
- L-038 — Para probar que una redirección no sale de la caché del navegador se usa CDP (`redirectResponse.fromDiskCache`) y el destino externo se responde con `Fetch.fulfillRequest`: `page.route` apaga la caché y esconde el defecto.
- L-039 — Un estado de error del servidor (base caída) se captura sin dañar la app: el handler real con una base de pruebas cerrada, servido con `page.route` en el origen de la app. → VEGU
- L-040 — Tras un clic, el navegador no dibuja `:focus-visible` en un botón aunque el foco se ponga por código (en un campo sí): para capturar el anillo de un botón se llega al estado con el teclado (DT-004).
- L-042 — Una aserción sobre un encabezado secreto (`Authorization`) compara su **presencia**, nunca su valor: el mensaje de un fallo mostraría usuario y clave, y en la CI de un repositorio público quedaría en un log público. → VEGU
- L-043 — Playwright: con `httpCredentials`, Chromium agrega `Authorization` por debajo de Playwright (`request.allHeaders()` no lo muestra); que se entró con la clave se prueba con "sin clave 401" frente a "con `httpCredentials` 200".
- L-044 — Playwright: `browser.newContext()` dentro de una prueba hereda las opciones de `use` (baseURL, encabezados); un "navegador sin clave" se arma sin `httpCredentials` en `use` y se comprueba con la ausencia de `Authorization`.
- L-045 — Al pedir al usuario un Redeploy en Vercel, darle la rama, el commit y el mensaje exactos de la fila: el último despliegue de la lista era el de `main` (falla por L-017) y se redesplegó ese en lugar de la previsualización.
- L-046 — Stryker no corre con `npx` (no encuentra `typescript` junto a su núcleo): se instala en una carpeta de herramientas fuera del repositorio con las mismas versiones de TypeScript y Vitest del proyecto y se llama con `node <carpeta>/…/stryker.js` desde `web/` (D-024).
- L-047 — `gitleaks dir` encuentra valores en archivos ignorados (`web/.env.local`, `web/.next/`): no son fugas; se confirma con `git status --short --ignored` que cada hallazgo está ignorado.
- L-050 — Para reproducir con Playwright un envío desde otro sitio: `httpCredentials` con `origin` (clave recordada solo para la app) y `page.route` a un dominio inventado que sirve un formulario que se envía solo; "la página aún no cargó" se simula bloqueando `**/_next/static/**/*.js` con `goto(…, { waitUntil: "commit" })`.
- L-054 — Una prueba de "sin desplazamiento horizontal" mide también que el texto quede dentro de su tarjeta (`overflow: hidden` engaña a `scrollWidth`); en `grid`/`flex`, `overflow-wrap: anywhere` reduce el ancho mínimo y `break-word` no. → VEGU
- L-055 — Un `Request` de prueba con cuerpo de texto agrega `text/plain` solo: para probar "sin Content-Type" el cuerpo va como `Uint8Array` y se afirma `null`; y una prueba escrita para código ya correcto se valida saboteando la línea. → VEGU
- L-058 — El dominio de producción lo asigna Vercel (`shortapp-bice.vercel.app`); `shortapp.vercel.app` de las maquetas es de otra persona: se comprueba producción con los alias de `vercel inspect` del despliegue, nunca con un nombre supuesto. → VEGU
- L-059 — Vitest + PGlite: el primer arranque de PGlite pasa de ~1–4 s a 10–25 s si corre otra suite a la vez; el `hookTimeout` por defecto (10 s) lo corta: se fija en la configuración (60 s), no en cada prueba (DBG-001).
- L-063 — Al capturar una maqueta con visor, la ventana del navegador debe ser más alta que el marco más alto: si no, la barra fija del visor tapa la captura y parece un defecto del diseño. → VEGU
- L-064 — Vitest: el `hookTimeout` solo cubre los hooks; una base de PGlite creada **dentro del caso** cuenta contra el límite del caso (5 s por defecto si se quita el propio): la base se crea en un `beforeAll` (D-036).
- L-068 — La integración Neon de Vercel **no** borró las ramas `preview/<rama>` de VS-001, DBG-001 y T-008 tras fusionar: comprobar con `neonctl branches list` en cada cierre de slice, no darlo por hecho (D-020).
- L-069 — Vitest + PGlite: varias bases creadas en un mismo `beforeAll` comparten un solo `hookTimeout`; bajo carga 3 bases pasaron de 60 s. Una base por hook (D-037).
- L-071 — En una prueba temporal que debe imprimir un informe, lanzarlo como mensaje de un `Error`: el `console.log` de una prueba que pasa no aparece en la salida de Vitest.
- L-073 — GitHub Actions: un paso que lee algo que el paso anterior acaba de crear (artefactos) puede no verlo todavía; `deploy-pages` consulta una sola vez y falla con "No artifacts named github-pages" aunque la subida terminó bien: subir y publicar van en jobs separados (`needs:`), y relanzar no es remedio fiable (DBG-002, D-040).
- L-074 — `??=` deja pasar una variable vacía (`VAR=` en `.env.local`): para una variable de pruebas que evita llamar a un servicio real se usa `||=` (D-041).
- L-075 — En el navegador, leer siempre el cuerpo de la respuesta de un `fetch`, también cuando solo importa el código: si no, la prueba que espera `response.json()` en Playwright se queda colgada 30 s.
- L-076 — `npm run lint` también revisa `web/playwright-report/`: después de una E2E en rojo da cientos de errores ajenos al código; borrar el reporte o correr con `--reporter=dot` (ignorar la carpeta en ESLint es un cambio de configuración del Manager, pendiente de proponer).
- L-077 — Al partir un workflow en varios jobs, revisar los permisos **por job**: los del nivel del workflow los heredan todos, también el que no los necesita (SEC-1, DT-018).
- L-082 — Después de un Edit cuyo texto nuevo termina en espacio, revisar la unión con lo que sigue: quedó `returnresponse` y `npm test` pasó igual (ninguna unitaria carga la pantalla); lo atrapó `npm run typecheck`.
- L-079 — `gh pr merge --match-head-commit` exige el hash **completo** (40 caracteres): con uno corto falla antes de fusionar ("Could not coerce value … to GitObjectID"). Usar `$(git rev-parse <rama>)`.
- L-083 — Una conexión a una base remota sin límite de tiempo (`pg` trae 0) vuelve un corte de red un "Test timeout" de 30 s sin causa; ponerle `connectionTimeoutMillis` menor que el de la prueba (DBG-003). → VEGU
- L-084 — Despertar la base de Neon Free cuesta ~0,7 s (medido en DBG-003); no culpar al arranque en frío de esperas largas sin medir.
- L-085 — Next 16 emite la redirección de `proxy.ts` con `Location` relativo y el destino como cuerpo: no fijar lo contrario en un contrato (D-049).
- L-086 — Contra `localhost`, Chrome bloquea el `fetch` de un sitio simulado: simular el envío ajeno con un formulario y no servir documentos con `route.fulfill` (rompe el WebSocket de Next).
- L-087 — En Chromium, un campo con valor que recibe el foco ya deja el cursor al final: la prueba de `setSelectionRange` no puede fallar (lote 6).
- L-088 — Por 2.ª vez, `web/playwright-report/` de una E2E en rojo rompe `npm run lint`; se ataja en el mantenimiento tras VS-002 (T-018).
- L-092 — Candado consultivo con el pooler de Neon: solo por transacción.
- L-095 — En PowerShell `""` borra la variable; para "vacía" se usa un espacio.
- L-097 — `gitleaks -v` muestra contexto sin enmascarar.
- L-099 — Stryker con Vitest: los mutantes de constantes de módulo salen como sobrevivientes falsos.
- L-102 — Vitest pone `BASE_URL="/"`.
- L-105 — `npx <herramienta>` sin dependencias instaladas descarga otra versión (ESLint 10.17 en vez de la 9.39 del proyecto): medir siempre en una carpeta con `npm ci`.
- L-106 — Una guarda se cierra por el efecto, no por el nombre de la opción: git compara archivos de fuera sin `--no-index`, knip arregla sin `--fix`, gitleaks muestra valores con `--log-level`, `git add -f` publica un ignorado. → VEGU
- L-107 — En `settings.json`, `/ruta` es la carpeta del proyecto y `//ruta` es todo el disco: con agentes en carpetas hermanas, la regla con una `/` no las protege. → VEGU
- L-110 — "Git protege los archivos ignorados" solo vale para `git add`: `git diff <commit>:<archivo> <ruta>` los muestra y `git commit -t` los publica si se suma otra opción. → VEGU
- L-111 — Al extender una regla de una guarda a otro comando se revisan sus supuestos: `-m` es mensaje en `git commit` y `--merge` en `git switch`. → VEGU
- L-112 — Un `git commit` de prueba sin mensaje abre el editor y deja el comando colgado: correr con `GIT_EDITOR=true` y un límite de tiempo.
- L-115 — Playwright apaga la memoria de "Atrás/Adelante" del navegador: se simula `pageshow` con `persisted: true` y lo real se confirma en el dispositivo.
- L-118 — La carpeta principal no tiene `web/node_modules`: para capturar maquetas se instala en la carpeta temporal la misma versión de Playwright del proyecto.
- L-119 — Antes de borrar la carpeta de una slice, comprobar que `web/.env.local` de la carpeta principal tiene todas las variables de `.env.example`: le faltaban `AUTH_HASH_SECRET` y `AUTHORIZED_EMAIL`. → VEGU
- L-120 — El Manager no puede copiar `web/.env.local` (permiso denegado): lo corre el usuario con `!`, o un script que no imprime valores. → VEGU
- L-121 — "La base falla" en una prueba unitaria se simula con un objeto que lanza el error, no con otra base de PGlite dentro del caso.

### Datos y supuestos
- L-035 — Los datos de borde con largo fijo (151, 2049) se arman con el largo calculado y una guarda que lanza un error si no cuadra: contado a mano salió 153 y la prueba pasaba igual. → VEGU
- L-048 — Validar contra lo que la base puede guardar, no solo contra la regla de pantalla: U+0000 y un largo que crece al normalizar (`İ` en minúsculas) pasaron la validación y la base los rechazó con un 500 que culpa a la conexión.
- L-053 — Al cambiar cómo se calcula un valor que se guarda en una columna con tope, medir el largo del **resultado**, no solo el de la entrada: `new URL` volvió 6 veces más larga cada `ñ` y una dirección válida dio 500 (REV-1).
- L-060 — Contar el cupo por día de un servicio externo, no solo por hora: 10 envíos por hora caben 240 al día y el plan gratuito de Resend da 100 (A-013). → VEGU

### Enlaces y acceso
- L-049 — Comparar, validar y redirigir con el mismo lector de direcciones (`new URL`): la normalización hecha a mano partiendo el texto dejó pasar `///`, `\` y `%2E` como direcciones distintas del mismo destino (C-002).
- L-051 — Con autenticación básica el navegador recuerda la clave y la manda sola: una API que acepta cualquier tipo de cuerpo queda abierta a formularios de otros sitios (CSRF); se exige `Content-Type: application/json`.
- L-056 — Exigir una opción en una guarda no fija su valor: `gitleaks --redact` se puede repetir como `--redact=0`; toda guarda se revisa contra todas las opciones de la herramienta (las que leen, ejecutan o borran, no solo las que escriben). → VEGU
- L-091 — Revisar → actuar → anotar se salta con peticiones a la vez.

### Proceso y memoria
- L-003 — Pedir al designer que sus maquetas acepten `?estado=&ancho=&modo=` en la dirección, para que el Manager tome las capturas sin tocar sus archivos. → VEGU
- L-006 — Un agente puede cerrar con `STATUS: BLOCKED` cuando lo único pendiente son decisiones del usuario (su regla dice `DONE`): el Manager lee el reporte y verifica en disco, no se guía solo por el estado. → VEGU
- L-009 — Toda prueba de humo lleva su **control** (el caso malo provocado a propósito): demuestra que la prueba sabe detectar el problema, como el rojo en TDD. → VEGU
- L-004 — Contrastar lo que escribe un agente sobre el uso (dispositivo, tono) con lo que dijo el usuario en la Fase 0, y preguntar ante respuestas que se contradicen. → VEGU
- L-014 — Comprobar el rojo de la CI en una rama temporal desde el commit en rojo, y leer **por qué** falla: el primer rojo fue de tipos (copia limpia), no de la prueba; sin leerlo se habría dado por bueno. Las aserciones E2E en un módulo propio permiten probarlas contra una página de referencia con daños en una sola corrida. → VEGU
- L-018 — Las capturas de revisión salen de la app compilada y cubren el ancho mínimo de cada tramo (D-019): el lote 2 se revisó completo sin pedir capturas de nuevo (acierto). → VEGU
- L-023 — Antes de lanzar al tester "en paralelo" con un lote, leer en el plan quién escribe la primera prueba del paso: P-5 (datos) solo tiene prueba del coder y el tester no tenía tarea. → VEGU
- L-024 — En la prueba de las pruebas, cada daño debe comprobar primero que cambia la página: un daño que no actúa deja la prueba en verde sin probar nada. → VEGU
- L-027 — No ejecutar `npx --yes <paquete>` para una comprobación de paso: descarga código que el proyecto no usa; usar lo que ya está instalado (Python, Node). → VEGU
- L-030 — Una walking skeleton con funcionalidad del dominio se vuelve una slice completa y tarda días en llegar a producción; la regla "deja algo usable" la empuja a crecer (D-022). → VEGU
- L-031 — El planner estima las pantallas por debajo (lote 6: +255 contra ~160; lote 5: 211 contra ~170): en lotes con pantalla se estima desde la maqueta contando iconos, sangría y atributos por línea, más un 50 %. → VEGU
- L-034 — Una prueba que compara dos valores entre sí (`updatedAt` igual a `createdAt`) pasa con un esqueleto vacío (`undefined` = `undefined`): se compara cada valor con el dato esperado exacto. → VEGU
- L-036 — Las capturas de estados alcanzados con un clic salen con el botón en `hover` y sin anillo de foco: se aleja el mouse o se pulsa con el teclado antes de capturar. → VEGU
- L-037 — La carpeta de la slice (worktree) tiene la memoria de cuando se creó la rama: los agentes no ven las lecciones nuevas de `main`; el paquete copia el **texto** de cada lección que aplica, no solo su número. → VEGU
- L-041 — En un paso que crea una ruta nueva, el coder corre la E2E del tester justo después del commit `test`, antes de crear el archivo de la ruta: después ya no puede volver al rojo real (no puede borrar archivos). → VEGU
- L-019 — Mientras `main` no tenga `web/`, `web/.env.local` vive solo en la carpeta de la slice: copiarlo a la carpeta principal antes de borrar la carpeta de la slice. → VEGU
- L-052 — Los `COMPLETAR AL DECIDIR` de las guardas de breakers, reviewer y security llegaron vacíos al cierre de la primera slice y el usuario creía que ya estaban decididos: se revisan (y se le dice al usuario que no están decididos) al aprobar el plan de la walking skeleton, no al lanzar la revisión. → VEGU
- L-057 — Los ejemplos que el Manager escribe en un contrato se ejecutan uno por uno, las dos mitades de cada igualdad: `/%2541` = `/%41` era falso aunque se probó la primera mitad. → VEGU
- L-061 — Antes de medir el efecto de un cambio, confirmar con `git diff` que el cambio está aplicado: una edición fallida dejó dos corridas "en verde" sin el cambio, que solo probaban que el fallo es intermitente. → VEGU
- L-062 — Una prueba de punta a punta puede pedir más permiso que la app (leer el correo enviado): separar la clave de la app (mínimo permiso, en el servidor) de la clave de la prueba (solo en la terminal del Manager). → VEGU
- L-065 — Antes de culpar a un lote por un rojo, correr la misma suite con el código de `main` en la misma carpeta (`git switch --detach main`, correr, volver): los 4 fallos de DT-016 ya estaban en `main`. → VEGU
- L-066 — Al mover una pieza de pantalla compartida, tomar todas las capturas desde la app compilada y preguntar a git qué imágenes de slices anteriores cambiaron; explicar cada cambio (código al azar, indicador que gira, foto histórica) y restaurar con `git checkout`. → VEGU
- L-067 — En un paso de datos, el rojo del TDD va en dos tiempos: primero "la tabla no existe" y, con tablas y migración pero funciones vacías, un segundo rojo **por el valor**; solo el segundo prueba las aserciones. → VEGU
- L-080 — La referencia temporal con que el tester prueba sus pruebas va dentro de un archivo que ya existe y se retira con Edit: su guarda no le deja borrar, y un archivo nuevo queda sobrando para el Manager (lote 5 de VS-002). → VEGU
- L-081 — En una prueba de aceptación en rojo, la aserción del comportamiento va antes de leer una tabla que aún no existe: si no, falla por "no existe la tabla" y no dice nada de la regla (complementa L-067). → VEGU
- L-070 — Antes de enviar un paquete, comprobar cada ruta que nombra con `git ls-files`: una ruta escrita de memoria (`tests/e2e/` en lugar de `tests/acceptance/e2e/`) obligó a mandar una corrección al agente ya en marcha. → VEGU
- L-072 — El Manager no puede leer `web/.env.local` ni correr programas que lo lean (regla de permisos): los secretos del portátil los escribe el usuario con un comando `!` que no imprime nada, y los scripts que usan esas claves los escribe el Manager sin imprimir valores (tapando direcciones) y los corre el usuario. En Vercel sí puede cargarlos con `node … | vercel env add … --sensitive`, sin mostrarlos. → VEGU
- L-078 — Para un debugger de un fallo en la nube (GitHub Actions), el paquete trae los registros **y** la salida de la API (`gh api …/artifacts`), descargados por el Manager antes de que venzan (artefactos: 1 día), porque la guarda del debugger no permite `gh`; sin eso el veredicto se queda en "probable" (DBG-002). → VEGU
- L-089 — Un agente puede escribir `STATUS: DONE` en un borrador con huecos: la espera también busca marcadores `__X__` y mira el estado del agente (DBG-003). → VEGU
- L-090 — Una prueba de una regla de diseño usa datos que pasarían sin la regla, y al repetir una corrida con daños se usa el mismo `--repeat-each` (lotes 6 y 7).
- L-100 — Pruebas de carrera: "lanzado de último" no es "llegó de último".
- L-101 — Dar el tiempo estimado al lanzar cada agente.
- L-103 — Una decisión sobre cómo se escriben las pruebas (D-037) se aplica también a los archivos viejos: los de VS-001 quedaron con varias bases por `beforeAll` y dejaron la suite en rojo.
- L-104 — Ante un rojo que no parece del cambio, medir `main` en una carpeta limpia antes de culpar o arreglar: separó el fallo heredado (0 de 3 en `main`) del cambio. → VEGU
- L-108 — Una prueba que depende de un archivo local de secretos puede pasar antes del arreglo (la copia no tenía las claves): se prueba con un archivo inventado.
- L-109 — La propuesta de arreglo de un revisor y el consejo de un mensaje de bloqueo se ejecutan antes de aplicarlos: el arreglo de jscpd no funcionaba y `:/ruta` falla con `_project`. → VEGU
- L-113 — La espera de un reporte no basta con ver `STATUS:`: un borrador decía `STATUS: BLOCKED — autorrevisión pendiente`; se exige además que el agente esté en `idle` o `done`. → VEGU
- L-114 — Una búsqueda que da 0 resultados no prueba nada sin un control: se repite con un texto que sí existe, mismo filtro y misma carpeta (2.ª vez del architect; punto de su lista en T-024). → VEGU
- L-116 — Cuando una pantalla empieza a mostrar o pedir datos al abrir, se buscan **todas** las capturas que la muestran y las pruebas que cuentan o interceptan esa dirección. → VEGU
- L-117 — Las preguntas de los agentes llevan un prefijo propio (`Q-n`, `QD-n`, `QP-n`), nunca `P-n`: se confunden con los pasos del esbozo. → VEGU
- L-122 — Que el plan cite una lección no basta para que el coder la aplique (una base por caso pese a L-064 y L-069): se lleva a un punto de su lista. → VEGU
- L-123 — Con poca memoria, el sistema detiene las esperas en segundo plano del Manager sin aviso del agente: se espera en primer plano y en tramos cortos, o el usuario avisa con "revisa". → VEGU
- L-124 — Una prueba de humo puede ir en paralelo con el tester si corre en una carpeta desechable, con otro puerto y sin base (acierto: H-1 de VS-003). → VEGU
- L-125 — Medir el proceso contra el código (líneas de pruebas y documentos por línea de app, % de commits de proceso): sin esa medida, el proceso creció hasta 7,3× y 59 % sin que nadie lo viera. El nivel de proceso se decide en la Fase 0. → VEGU

## Registro completo

### L-001 — 2026-12-04 — Preguntar por el uso real antes de fijar la arquitectura
- **Categoría:** Producto y estructura
- **Etapa:** Construcción
- **Qué pasó:** el usuario describió la app como "solo abrirá en mi PC"; al preguntar para qué usaba la dirección corta, resultó que la comparte por correo y la abre en el celular, lo que obliga a publicarla en internet.
- **Lección:** en la Fase 0, preguntar por el uso concreto (quién abre qué, desde dónde) antes de aceptar una restricción de plataforma dicha de pasada.
- **Por qué importa:** la diferencia entre app local y publicada cambia toda la arquitectura, el acceso y la seguridad.
- **Cómo aplicarla:** ante cada restricción de plataforma o acceso, pedir 1 o 2 escenarios reales de uso y contrastarlos.
- **Estado:** Vigente
- **Relacionada con:** D-004, C-012 → VEGU

### L-002 — 2026-12-06 — `sed` corrompe reemplazos que llevan `&`
- **Categoría:** Herramienta
- **Etapa:** Construcción
- **Qué pasó:** al inyectar un script en una copia de la maqueta con `sed "s#</body>#...#"`, cada `&&` del script se convirtió en `</body></body>` (en `sed`, `&` en el reemplazo es el texto encontrado) y las 61 capturas salieron con el estado por defecto.
- **Lección:** para insertar bloques de código o texto con caracteres especiales, usar un script de Python que lea y escriba el archivo.
- **Por qué importa:** el error es silencioso: el comando termina bien y el resultado se ve "casi" correcto.
- **Cómo aplicarla:** `sed` solo para reemplazos cortos sin `&`, `\` ni el separador; lo demás con Python (`python -I`), y revisar el archivo resultante antes de usarlo.
- **Estado:** Vigente
- **Relacionada con:** —

### L-003 — 2026-12-06 — Maquetas que se puedan capturar sin clics
- **Categoría:** Proceso y memoria
- **Etapa:** Construcción
- **Qué pasó:** las maquetas de F-001 y F-002 cambian de estado, ancho y modo solo con botones; para las 61 capturas pedidas hubo que hacer copias con un script añadido que leía esos valores de la dirección.
- **Lección:** el paquete del designer (trabajo B) debe pedir que la maqueta acepte el estado, el ancho y el modo como parámetros de la dirección.
- **Por qué importa:** el Manager toma las capturas con el navegador sin pantalla (sin clics); con parámetros, cada captura es un solo comando y no se tocan archivos del designer.
- **Cómo aplicarla:** agregarlo al paquete del designer en VS-002 y, si funciona, proponerlo como punto de su lista.
- **Estado:** Vigente
- **Relacionada con:** D-007 → VEGU

### L-004 — 2026-12-06 — Contrastar con la Fase 0 y aclarar contradicciones
- **Categoría:** Proceso y memoria
- **Etapa:** Construcción
- **Qué pasó:** el architect escribió "celular primero" en F-001, aunque en la Fase 0 el usuario dijo que usa el panel sobre todo en el portátil; el usuario lo confirmó como portátil (D-006). Además, dos respuestas del usuario sobre la página "No se pudo abrir el enlace" se podían leer al revés; se preguntó antes de escribir la aprobación.
- **Lección:** al revisar un entregable, comparar lo que dice sobre el uso (dispositivo, tono, alcance) con `project-context`; y ante respuestas que se contradicen, preguntar con dos opciones concretas en lugar de elegir.
- **Por qué importa:** un supuesto de uso equivocado cambia todo el diseño; una aprobación mal interpretada cambia el alcance sin que el usuario lo sepa.
- **Cómo aplicarla:** en la verificación de cada autorrevisión, un vistazo a dispositivo, tono y alcance contra la Fase 0; aprobaciones ambiguas → pregunta A/B.
- **Estado:** Vigente
- **Relacionada con:** D-006, PI-1 → VEGU

### L-005 — 2026-12-06 — `create-next-app` y el `AGENTS.md` del proyecto
- **Categoría:** Herramienta
- **Etapa:** Construcción
- **Qué pasó:** al verificar la documentación vigente, el planner encontró que `create-next-app` 16 pregunta si crea un `AGENTS.md` propio.
- **Lección:** en un proyecto VEGU, responder **No**; si lo crea dentro de `web/`, borrarlo antes del commit.
- **Por qué importa:** dos `AGENTS.md` darían instrucciones distintas a los agentes.
- **Cómo aplicarla:** en la preparación de VS-001 (plan §2.5, paso 2) y en cualquier proyecto nuevo con Next.js.
- **Estado:** Vigente
- **Relacionada con:** D-008, plan de VS-001 §2.5 → VEGU

### L-006 — 2026-12-06 — El estado del reporte no reemplaza la lectura
- **Categoría:** Proceso y memoria
- **Etapa:** Construcción
- **Qué pasó:** el planner terminó con `STATUS: BLOCKED` aunque el plan estaba completo y solo faltaban decisiones del usuario, que según su regla de terminado era `STATUS: DONE`.
- **Lección:** el Manager lee el reporte completo y verifica los puntos en disco antes de tratar un `BLOCKED` como bloqueo real.
- **Por qué importa:** un `BLOCKED` mal leído devolvería al agente un trabajo que ya estaba bien, gastando una sesión.
- **Cómo aplicarla:** ante `BLOCKED`, separar "error del agente" de "decisión del usuario"; si se repite, ajustar la regla de terminado del planner en la retrospectiva de VS-001.
- **Estado:** Vigente
- **Relacionada con:** orchestrator-playbook §2 etapa 4a → VEGU

### L-007 — 2026-12-07 — Versiones del plan contra la plantilla del framework
- **Categoría:** Herramienta
- **Etapa:** Construcción
- **Qué pasó:** el plan fijó `vitest@5.0.3` (versión verificada), pero `create-next-app@16.4.5` instala `@types/node@^20` y Vitest 5 pide `^22 || >=24`; `npm install` falló con ERESOLVE y hubo que decidir D-016 en medio de la preparación.
- **Lección:** verificar una versión no basta; hay que cruzar sus dependencias "peer" con lo que instala la plantilla o el proyecto existente.
- **Por qué importa:** el conflicto aparece justo cuando se instala y obliga a una decisión no planeada (o tienta a forzar con `--legacy-peer-deps`).
- **Cómo aplicarla:** el planner, en su tabla de librerías verificadas, anota las dependencias "peer" de cada versión fijada y las compara con la plantilla; el Manager nunca fuerza la instalación.
- **Estado:** Vigente
- **Relacionada con:** D-016, plan de VS-001 §2.3

### L-008 — 2026-12-07 — Preguntas nuevas de create-next-app
- **Categoría:** Herramienta
- **Etapa:** Construcción
- **Qué pasó:** la documentación de `create-next-app@16.4.5` mostró una pregunta que el plan no tenía ("agent feedback": que los agentes preparen comentarios anónimos para Next.js). La terminal del Manager no responde preguntas interactivas.
- **Lección:** revisar la referencia de la versión exacta antes de correr el comando y pasar todas las respuestas como opciones.
- **Por qué importa:** una pregunta sin responder bloquea el comando o toma un valor por defecto que nadie eligió.
- **Cómo aplicarla:** `npx create-next-app@<versión> web --ts --eslint --no-react-compiler --no-tailwind --src-dir --app --no-cache-components --import-alias "@/*" --no-agents-md --no-agent-feedback --use-npm --disable-git`.
- **Estado:** Vigente
- **Relacionada con:** L-005, D-016

### L-009 — 2026-12-07 — Prueba de humo con control (acierto)
- **Categoría:** Proceso y memoria
- **Etapa:** Construcción
- **Qué pasó:** en R-4 y R-5 cada prueba tuvo su control: sin permiso, el portapapeles falló con `NotAllowedError`; una 301 sin `no-store` sí salió de la caché (`fromDiskCache: true`). Con eso, los resultados buenos del caso real son creíbles.
- **Lección:** una prueba que solo dice "todo bien" no prueba nada si no se demuestra que sabe ver el caso malo.
- **Por qué importa:** evita confiar en pruebas que pasarían aunque el problema existiera.
- **Cómo aplicarla:** cada prueba de humo o experimento del Manager incluye su control y registra los dos resultados en `evidence/`.
- **Estado:** Vigente
- **Relacionada con:** PI-5, plan de VS-001 §9 (R-4, R-5) → VEGU

### L-010 — 2026-12-07 — Tipos de rutas de Next.js 16 en una copia limpia
- **Categoría:** Herramienta · **Etapa:** Construcción
- **Qué pasó:** la primera corrida de la CI falló en `npm run typecheck` con `TS2304: Cannot find name 'LayoutProps'`; en local pasaba porque `next dev` ya había generado los tipos en `.next/`.
- **Lección:** los tipos globales de rutas (`LayoutProps`, `PageProps`, `RouteContext`) solo existen después de `next dev`, `next build` o `next typegen`.
- **Por qué importa:** sin generarlos, la CI y cualquier carpeta recién creada fallan en los tipos aunque el código esté bien.
- **Cómo aplicarla:** `"typecheck": "next typegen && tsc --noEmit"` (D-017); para comprobar en limpio, borrar `.next` y `next-env.d.ts` y correr `npm run typecheck`.
- **Estado:** Vigente
- **Relacionada con:** D-017, plan de VS-001 §5.6, documentación `node_modules/next/dist/docs/01-app/03-api-reference/03-file-conventions/layout.md`

### L-011 — 2026-12-07 — Root Directory de Vercel cuando la app está solo en una rama
- **Categoría:** Herramienta · **Etapa:** Construcción
- **Qué pasó:** al importar el repositorio, el usuario no encontró `web` en el selector de Root Directory: Vercel lista las carpetas de `main`, y `web/` existía solo en la rama de VS-001.
- **Lección:** se importa con los valores por defecto (el despliegue de `main` queda vacío o falla, sin daño) y luego se escribe `web` en *Settings → Build and Deployment → Root Directory*, junto con Framework Next.js y Node 24.
- **Por qué importa:** evita fusionar antes de tiempo solo para que Vercel vea la carpeta.
- **Cómo aplicarla:** en la walking skeleton de un proyecto con la app en subcarpeta, dar estas instrucciones desde el inicio; después, un `push` a la rama dispara la previsualización.
- **Estado:** Vigente
- **Relacionada con:** D-008, D-013, plan de VS-001 §2.7

### L-012 — 2026-12-07 — `next dev` vuelve a crear `web/AGENTS.md`
- **Categoría:** Herramienta · **Etapa:** Construcción
- **Qué pasó:** tras la primera corrida de las E2E apareció `web/AGENTS.md` sin seguimiento, aunque en `create-next-app` se respondió No (L-005). Lo escribe `next dev` (`generate-agent-files.js`).
- **Lección:** borrarlo no sirve, vuelve; se guarda en git (D-018). Su contenido (leer la guía de `node_modules/next/dist/docs/`) además le sirve al coder.
- **Por qué importa:** una carpeta "sucia" confunde la verificación de alcance y el `git add` de los agentes.
- **Cómo aplicarla:** al preparar un proyecto Next 16, correr `next dev` una vez y hacer commit del archivo antes del primer lote.
- **Estado:** Vigente
- **Relacionada con:** L-005, D-018

### L-013 — 2026-12-07 — Hoja de estilos de `public/` con React 19
- **Categoría:** Herramienta · **Etapa:** Construcción
- **Qué pasó:** el coder enlazó `/styles.css` desde `layout.tsx` (D-011) y verificó con Context7 que React 19 necesita `precedence` para llevarla al `<head>`.
- **Lección:** `<link rel="stylesheet" href="/styles.css" precedence="default" />`, con la regla `@next/next/no-css-tags` apagada y comentada en `eslint.config.mjs`.
- **Por qué importa:** sin `precedence`, la hoja queda en el `<body>` y puede llegar tarde.
- **Cómo aplicarla:** usar ese mismo enlace en toda pantalla de React; las páginas que arma el servidor enlazan la misma hoja.
- **Estado:** Vigente
- **Relacionada con:** D-011, reporte del coder del lote 1

### L-014 — 2026-12-07 — Leer la razón del rojo de la CI, no solo su color (acierto)
- **Categoría:** Proceso y memoria · **Etapa:** Construcción
- **Qué pasó:** la rama temporal `ci-red-check` quedó en rojo en la primera corrida, pero por los tipos, no por SMOKE-1. Leyendo el paso que falló se encontró L-010 antes de subir la rama real; la segunda corrida falló por la razón correcta (`Received: "Create Next App"`). El tester, por su parte, puso las aserciones en un módulo propio y las probó contra una página de referencia con 15 daños en una sola corrida (17/17), reproducible por el Manager.
- **Lección:** un rojo solo vale si falla por la razón esperada, también en la CI; y las pruebas se prueban mejor cuando sus aserciones se pueden reutilizar contra una referencia. Un daño de "título con espacios" no sirve: el navegador limpia `document.title`.
- **Por qué importa:** un rojo por otra causa habría escondido que la CI nunca quedaría en verde.
- **Cómo aplicarla:** en el rojo de la CI, anotar en `evidence/` el paso que falló y el mensaje; pedir al tester el módulo de aserciones y la referencia temporal cuando el lote tenga valores exactos.
- **Estado:** Vigente
- **Relacionada con:** L-009, PI-5, plan de VS-001 §3 P-2 → VEGU

### L-015 — 2026-12-07 — Probar la autenticación básica contra una referencia
- **Categoría:** Herramienta · **Etapa:** Construcción
- **Qué pasó:** el tester probó sus aserciones contra una página de referencia servida con `page.route`; con `httpCredentials`, la referencia no veía las credenciales y las variantes de "clave equivocada" pasaban sin probar nada. Un 401 servido con `route.fulfill` tampoco dispara la respuesta del navegador al desafío.
- **Lección:** las variantes se envían con `page.setExtraHTTPHeaders({ Authorization })`, que es lo que manda el navegador, y una sola prueba usa `httpCredentials` contra la app real para el desafío.
- **Por qué importa:** una prueba de rechazo que pasa sin mirar la lógica no protege nada; además así se prueban encabezados que la ventana del navegador no permite escribir.
- **Cómo aplicarla:** en toda E2E de acceso con autenticación básica (hasta VS-002).
- **Estado:** Vigente
- **Relacionada con:** L-014, reporte del tester del lote 2

### L-016 — 2026-12-07 — Respuestas propias desde `proxy.ts`
- **Categoría:** Herramienta · **Etapa:** Construcción
- **Qué pasó:** el coder respondió el 401 de `/admin` con `new Response(html, { status, headers })` desde `proxy.ts`; la E2E confirmó los encabezados exactos.
- **Lección:** en Next.js 16 el proxy puede servir una página completa armada en el servidor (`renderMessagePageHtml`), sin pasar por React.
- **Por qué importa:** P-9 ("Enlace no encontrado") reutiliza el mismo patrón.
- **Cómo aplicarla:** `matcher` limitado a las rutas protegidas para no frenar `/styles.css`.
- **Estado:** Vigente
- **Relacionada con:** D-012, plan de VS-001 §3 P-3

### L-017 — 2026-12-07 — Producción en Vercel falla mientras la app no está en `main`
- **Categoría:** Herramienta · **Etapa:** Construcción
- **Qué pasó:** el usuario creó las variables y pulsó Redeploy; Vercel volvió a desplegar producción (`main`, commit `905268e`) y falló: "The specified Root Directory "web" does not exist".
- **Lección:** es esperado hasta fusionar la walking skeleton; el Root Directory no se cambia. Las variables nuevas se aplican solas en el siguiente despliegue (el próximo `push` de la rama).
- **Por qué importa:** cambiar el Root Directory para "arreglarlo" rompería las previsualizaciones de la rama.
- **Cómo aplicarla:** al pedir al usuario que cree variables en Vercel, decirle de una vez que no haga Redeploy.
- **Estado:** Vigente
- **Relacionada con:** L-011, D-013

### L-018 — 2026-12-07 — Capturas completas desde la app compilada (acierto)
- **Categoría:** Proceso y memoria · **Etapa:** Construcción
- **Qué pasó:** el designer marcó en el lote 1 el botón "N" de `next dev` y la falta de 1024 y 640; se aprobaron los dos ajustes en la ficha de evaluación mientras el tester aún escribía el lote 2, y la revisión del lote 2 salió completa y sin hallazgos.
- **Lección:** los hallazgos de proceso del designer se aplican al lote siguiente en caliente, cuando el tester todavía está escribiendo, sin costo extra.
- **Por qué importa:** evita repetir capturas y rondas de revisión visual.
- **Cómo aplicarla:** D-019; incluirlo en el paquete del tester de cada lote con pantallas.
- **Estado:** Vigente
- **Relacionada con:** D-019 → VEGU

### L-019 — 2026-12-07 — `.env.local` solo en la carpeta de la slice
- **Categoría:** Proceso y memoria · **Etapa:** Construcción
- **Qué pasó:** el playbook (§8) dice copiar `web/.env.local` desde la carpeta principal, pero en `main` aún no existe `web/`; el usuario lo creó en la carpeta de la slice.
- **Lección:** en la walking skeleton el archivo vive en la carpeta de la slice; si se borra la carpeta sin copiarlo, se pierde.
- **Por qué importa:** el usuario tendría que volver a escribir usuario, clave y conexión a la base.
- **Cómo aplicarla:** en la limpieza de VS-001 (playbook §8), copiar `web/.env.local` a `../SHORTAPP/web/` con `cp`, sin mostrarlo, antes de `git worktree remove`.
- **Estado:** Vigente
- **Relacionada con:** orchestrator-playbook §8 → VEGU

### L-020 — 2026-12-07 — Escapes de caracteres especiales en las pruebas
- **Categoría:** Herramienta · **Etapa:** Construcción
- **Qué pasó:** el tester escribió `"·"` en las pruebas y las herramientas Write y Edit lo guardaron como el carácter real "·"; sus autorrevisiones de los lotes 1 y 2 afirmaban "escapes".
- **Lección:** para que un carácter especial quede visible como código, se usa `String.fromCharCode(0x00b7)`.
- **Por qué importa:** un carácter invisible o parecido no se distingue a simple vista; la autorrevisión afirmaba algo que no era cierto.
- **Cómo aplicarla:** buscar `fromCharCode` y `\u` en las pruebas al verificar el punto de textos exactos.
- **Estado:** Vigente
- **Relacionada con:** reporte del tester, lote 3

### L-021 — 2026-12-07 — Locators de Playwright y shadow DOM
- **Categoría:** Herramienta · **Etapa:** Construcción
- **Qué pasó:** al contar campos y `role="alert"`, los locators CSS de Playwright también veían los elementos del shadow DOM de Next.js (herramientas de desarrollo y `next-route-announcer`).
- **Lección:** para contar elementos de la página se usa `document.querySelectorAll` dentro de `page.evaluate`.
- **Por qué importa:** una prueba de "exactamente dos campos" o "sin alertas" podría fallar o pasar por elementos ajenos a la app.
- **Cómo aplicarla:** en toda aserción de conteo o ausencia sobre la página.
- **Estado:** Vigente
- **Relacionada con:** `shorten-form-checks.ts`

### L-022 — 2026-12-07 — Probar que algo no se envía, con petición centinela
- **Categoría:** Herramienta · **Etapa:** Construcción
- **Qué pasó:** para probar que Enter en "Dirección larga" no envía, el tester registró las peticiones y cerró la ventana con `fetch("/styles.css?enter-sentinel=1")`.
- **Lección:** toda petición anterior llega antes que la centinela; no hace falta esperar un tiempo fijo.
- **Por qué importa:** las esperas fijas hacen pruebas lentas e intermitentes.
- **Cómo aplicarla:** en cualquier prueba de "no sale ninguna petición".
- **Estado:** Vigente
- **Relacionada con:** `shorten-form.spec.ts`

### L-023 — 2026-12-07 — Ver quién escribe la primera prueba antes de lanzar al tester
- **Categoría:** Proceso y memoria · **Etapa:** Construcción
- **Qué pasó:** el Manager propuso al usuario "designer C del lote 3 en paralelo con el tester A del lote 4", pero P-5 (capa de datos) solo tiene prueba del coder; se corrigió antes de lanzar al tester.
- **Lección:** antes de proponer el tester A de un lote, leer la línea "Prueba que va primero" del paso.
- **Por qué importa:** un agente sin tarea gasta una sesión, y prometer algo que no va confunde al usuario.
- **Cómo aplicarla:** al planear el siguiente paso, citar del plan quién escribe la prueba de cada paso del lote.
- **Estado:** Vigente
- **Relacionada con:** orchestrator-playbook §2 → VEGU

### L-024 — 2026-12-07 — Cada daño de la prueba de las pruebas debe actuar
- **Categoría:** Proceso y memoria · **Etapa:** Construcción
- **Qué pasó:** el daño "Enter sin manejador" movía el manejador a `keyup`, que seguía moviendo el foco: la prueba quedaba en verde y el daño no probaba nada; el tester lo cambió y verificó que cada daño altera la página.
- **Lección:** antes de contar un daño como "detectado", comprobar que de verdad cambia el comportamiento.
- **Por qué importa:** un daño que no actúa da una falsa confianza en las pruebas.
- **Cómo aplicarla:** en el punto 9 de la autorrevisión del tester (prueba de las pruebas).
- **Estado:** Vigente
- **Relacionada con:** reporte del tester, lote 3 → VEGU

### L-025 — 2026-12-07 — Mirar el tipo de cuenta antes de guiar en un servicio externo
- **Categoría:** Herramienta · **Etapa:** Construcción
- **Qué pasó:** el Manager dio pasos para unir "una cuenta de Neon que ya existe" a Vercel; al abrir la consola, la cuenta del usuario era "Neon × Vercel" (el botón New project decía usar la integración de Vercel) y esos pasos no aplicaban.
- **Lección:** antes de escribir pasos para un servicio externo, abrir la cuenta (o preguntar) y ver su tipo y lo que ya tiene.
- **Por qué importa:** pasos que no coinciden con la pantalla confunden a un usuario principiante y hacen perder tiempo.
- **Cómo aplicarla:** primer paso de cualquier guía de alta en un servicio: confirmar el tipo de cuenta y los recursos existentes.
- **Estado:** Vigente
- **Relacionada con:** D-020

### L-026 — 2026-12-07 — Alias `@/` de Vitest en Windows
- **Categoría:** Herramienta · **Etapa:** Construcción
- **Qué pasó:** `schema.test.ts` falló con `Cannot find package '@/db/schema'` usando `alias: { "@/": fileURLToPath(new URL("./src/", import.meta.url)) }`; el coder usó rutas relativas y lo reportó. El Manager lo reprodujo con una prueba sonda y probó tres variantes: la clave `"@"`, la expresión regular `/^@\//` y la ruta con barras normales funcionan.
- **Lección:** en Windows, el alias de Vitest se escribe con `find` como expresión regular.
- **Por qué importa:** las pruebas del tester importan `@/db/...`; habrían fallado por configuración, no por la app.
- **Cómo aplicarla:** `alias: [{ find: /^@\//, replacement: fileURLToPath(new URL("./src/", import.meta.url)) }]` (commit `85bbddb`).
- **Estado:** Vigente
- **Relacionada con:** D-010, reporte del coder lote 4

### L-027 — 2026-12-07 — Sin descargas para comprobaciones de paso
- **Categoría:** Proceso y memoria · **Etapa:** Construcción
- **Qué pasó:** para validar `ci.yml` el Manager corrió `npx --yes js-yaml`, que descargó un paquete sin necesidad; la validación la hizo después Python.
- **Lección:** para comprobar algo de paso, usar herramientas ya instaladas; nunca `npx --yes` de un paquete que el proyecto no tiene.
- **Por qué importa:** cada descarga es código ajeno ejecutado en el equipo del usuario.
- **Cómo aplicarla:** validar YAML con Python (`yaml.safe_load`) o con la propia CI.
- **Estado:** Vigente
- **Relacionada con:** — → VEGU

### L-028 — 2026-12-07 — Una base PGlite por archivo de pruebas
- **Categoría:** Herramienta · **Etapa:** Construcción
- **Qué pasó:** el tester del lote 5 creaba un PGlite con sus migraciones por cada caso: 89 casos tardaban 325 s.
- **Lección:** compartir una base por archivo y vaciar la tabla antes de cada caso; los casos que cierran la base usan una propia.
- **Por qué importa:** la suite quedó en 17 s; con una base por caso la CI y el TDD del coder se vuelven lentos.
- **Cómo aplicarla:** `createTestDb()` una vez por archivo y `db.delete(links)` antes de cada caso (solo en la base en memoria de la prueba, nunca en datos reales).
- **Estado:** Vigente
- **Relacionada con:** D-010, reporte del tester lote 5

### L-029 — 2026-12-07 — Casos como lista para probar las pruebas
- **Categoría:** Herramienta · **Etapa:** Construcción
- **Qué pasó:** el tester del lote 5 escribió los casos como una lista que recibe las funciones a probar; con un archivo temporal los corrió contra una referencia (89/89 verde), una versión vacía (0/89) y 68 daños, sin tocar los imports reales. Un generador falso que lanza "se llamó N veces, solo tenía M" dejó ver los daños que generan de más.
- **Lección:** separar los casos de la llamada a `it` hace barata la prueba de las pruebas (razón del rojo y saboteador).
- **Por qué importa:** confirma que cada prueba atrapa un error real antes de que exista el código.
- **Cómo aplicarla:** `*-cases.ts` con `run(deps)`; el `*.test.ts` solo recorre la lista; el temporal se borra antes del commit en rojo (lo borra el Manager).
- **Estado:** Vigente
- **Relacionada con:** L-014, reporte del tester lote 5 → VEGU

### L-030 — 2026-12-08 — Walking skeleton demasiado grande
- **Categoría:** Proceso y memoria · **Etapa:** Construcción
- **Qué pasó:** VS-001 (walking skeleton) se definió con acortar, validar, copiar, avisar repetidas y redirigir: 10 pasos y 8 lotes; el 2026-12-08, en el lote 6, todavía no llegaba a producción (los despliegues de producción fallan hasta fusionar, L-017).
- **Lección:** la walking skeleton debe ser un recorrido trivial por todas las capas hasta producción, sin reglas del negocio.
- **Por qué importa:** su valor es descubrir pronto los problemas de conexión entre piezas; con funcionalidad, esos problemas aparecen al final.
- **Cómo aplicarla:** ver D-022; al definir la walking skeleton, el architect no incluye reglas del dominio y la slice termina fusionada.
- **Estado:** Vigente
- **Relacionada con:** D-022, L-017, T-004 → VEGU

### L-031 — 2026-12-08 — Estimación de lotes con pantalla
- **Categoría:** Proceso y memoria · **Etapa:** Construcción
- **Qué pasó:** lote 5 (P-6) quedó en 211 líneas contra ~170 estimadas y lote 6 (P-7) en +255 netas contra ~160; en el 6 pesaron 34 líneas que solo cambiaron de sangría, ~25 de iconos SVG de la maqueta y atributos escritos uno por línea. El usuario aceptó ambos.
- **Lección:** el planner debe estimar los lotes con pantalla desde la maqueta, contando iconos, sangría y atributos por línea, y sumar un 50 %.
- **Por qué importa:** dos lotes seguidos sobre el límite debilitan la regla de ~200 líneas por lote.
- **Cómo aplicarla:** en el plan, columna Estimación: referencia en la maqueta + 50 % en pantallas; si pasa de 200, partir el paso antes de empezar.
- **Estado:** Vigente
- **Relacionada con:** PI-4, reportes del coder lotes 5 y 6 → VEGU

### L-032 — 2026-12-08 — Playwright y aria-disabled
- **Categoría:** Herramienta · **Etapa:** Construcción
- **Qué pasó:** el tester del lote 6 necesitó probar que un segundo clic en "Acortando…" no envía; el botón usa `aria-disabled` (sin `disabled`) y `click()` esperaba a que se habilitara.
- **Lección:** `click({ force: true })` manda los mismos eventos de ratón sin la comprobación de habilitado.
- **Por qué importa:** sin `force`, la prueba falla por tiempo de espera y no por la aserción.
- **Cómo aplicarla:** usar `force: true` solo en pruebas de "no debe hacer nada".
- **Estado:** Vigente
- **Relacionada con:** reporte del tester lote 6

### L-033 — 2026-12-08 — Contar peticiones en vez de esperar respuestas
- **Categoría:** Herramienta · **Etapa:** Construcción
- **Qué pasó:** en el rojo de P-7 el envío no hacía nada; con `waitForResponse` la prueba habría fallado por tiempo de espera sin mensaje.
- **Lección:** registrar las peticiones con `page.on("request")` y exigir el conteo con `expect.poll(…, { message })`.
- **Por qué importa:** el rojo queda legible: «el envío hace una petición POST a /api/links (plan §5.5)».
- **Cómo aplicarla:** mismo patrón para cualquier envío de formulario.
- **Estado:** Vigente
- **Relacionada con:** L-022, reporte del tester lote 6

### L-034 — 2026-12-08 — Comparar con el valor esperado, no entre sí
- **Categoría:** Proceso y memoria · **Etapa:** Construcción
- **Qué pasó:** la prueba del coder "now() se lee una vez" comparaba `updatedAt` con `createdAt` y pasó con el esqueleto vacío porque los dos eran `undefined`.
- **Lección:** comparar cada valor con el dato exacto esperado.
- **Por qué importa:** una prueba que pasa antes del código no prueba nada (PI-5).
- **Cómo aplicarla:** en el rojo, revisar también las pruebas que pasan y buscar comparaciones entre dos valores calculados.
- **Estado:** Vigente
- **Relacionada con:** PI-5, reporte del coder lote 5 → VEGU

### L-035 — 2026-12-08 — Bordes de largo fijo calculados
- **Categoría:** Datos y supuestos · **Etapa:** Construcción
- **Qué pasó:** `DESCRIPTION_151` del tester tenía 153 caracteres (prefijo contado a mano) y la prueba pasaba igual, porque 153 también es "demasiado larga".
- **Lección:** armar los bordes con el largo calculado (`151 - prefijo.length`) y una guarda que lanza un error si no cuadra.
- **Por qué importa:** un borde que no está en el límite exacto no prueba el límite.
- **Cómo aplicarla:** guarda en el módulo de casos para cada dato de largo fijo.
- **Estado:** Vigente
- **Relacionada con:** edge-cases, reporte del tester lote 6 → VEGU

### L-036 — 2026-12-08 — Capturas sin hover
- **Categoría:** Proceso y memoria · **Etapa:** Construcción
- **Qué pasó:** en el lote 6, 4 de los 9 estados salieron con el botón en `primary-hover` y sin anillo de foco porque el mouse quedó encima tras el clic; el designer tuvo que confirmarlo leyendo `styles.css` y las pruebas.
- **Lección:** antes de capturar un estado alcanzado con clic, alejar el mouse o pulsar con el teclado.
- **Por qué importa:** la captura debe mostrar el estado de reposo que dibuja la maqueta.
- **Cómo aplicarla:** en los archivos `*.captures.spec.ts`: `page.mouse.move(0, 0)` o enviar con el teclado; se aplica con las capturas del estado 10 (lote 7).
- **Estado:** Vigente
- **Relacionada con:** D-019, reporte del designer lote 6 → VEGU

### L-037 — 2026-12-08 — Memoria atrasada en la carpeta de la slice
- **Categoría:** Proceso y memoria · **Etapa:** Construcción
- **Qué pasó:** el tester del lote 7 avisó que `_persistence/lessons.md` de la carpeta de la slice solo tenía L-001 a L-006: la rama se creó el 2026-12-07 y la memoria se actualiza en `main`.
- **Lección:** los agentes que trabajan en la carpeta de la slice no ven las lecciones nuevas.
- **Por qué importa:** una lección citada solo por número no se aplica; el agente la busca y no la encuentra.
- **Cómo aplicarla:** en cada paquete, copiar el texto de las lecciones que aplican (como en los paquetes del tester y el coder del lote 7).
- **Estado:** Vigente
- **Relacionada con:** orchestrator-playbook §4 → VEGU

### L-038 — 2026-12-08 — Caché del navegador en las pruebas de redirección
- **Categoría:** Herramienta · **Etapa:** Construcción
- **Qué pasó:** para TC-056, el tester comprobó que `page.route` apaga la caché del navegador: un 301 salía de la caché con `Fetch.fulfillRequest` y no con `page.route`.
- **Lección:** para probar que una redirección no se guarda, se lee `redirectResponse.fromDiskCache` con CDP y el destino externo se responde con `Fetch.enable` + `Fetch.fulfillRequest`.
- **Por qué importa:** con `page.route` la prueba pasaría aunque la app mandara una redirección permanente.
- **Cómo aplicarla:** ver `web/tests/acceptance/e2e/open-link-checks.ts`.
- **Estado:** Vigente
- **Relacionada con:** C-018, TC-056, reporte del tester lote 7

### L-039 — 2026-12-08 — Capturar un estado de error del servidor
- **Categoría:** Herramienta · **Etapa:** Construcción
- **Qué pasó:** el estado 3 de F-002 ("No se pudo abrir el enlace") exige la base caída; el tester lo capturó llamando al handler real con una base PGlite cerrada y sirviendo su HTML con `page.route` en `/aB3xY9`.
- **Lección:** un estado de error del servidor se captura con el handler real y una base de pruebas rota, sin dañar la base de la app.
- **Por qué importa:** la captura usa el HTML y la hoja de estilos reales.
- **Cómo aplicarla:** ver `duplicate-open.captures.spec.ts`.
- **Estado:** Vigente
- **Relacionada con:** D-019, F-002 → VEGU

### L-040 — 2026-12-08 — Anillo de foco en botones tras un clic
- **Categoría:** Herramienta · **Etapa:** Construcción
- **Qué pasó:** con el mouse ya alejado (L-036), las capturas de los estados 4, 11, 12 y 13 siguieron sin anillo de foco en los botones; el foco estaba bien (`toBeFocused`).
- **Lección:** después de un clic, el navegador no dibuja `:focus-visible` en un botón aunque el foco se ponga por código; en un campo de texto sí.
- **Por qué importa:** la captura no muestra el anillo que dibuja la maqueta y el revisor tiene que deducirlo.
- **Cómo aplicarla:** llegar con el teclado a los estados con foco en un botón (Enter en Descripción, Enter sobre Copiar). Registrado como DT-004.
- **Estado:** Vigente
- **Relacionada con:** L-036, DT-004, reporte del designer lote 7

### L-041 — 2026-12-08 — Leer el rojo E2E antes de crear la ruta
- **Categoría:** Proceso y memoria · **Etapa:** Construcción
- **Qué pasó:** en P-9, el coder creó `[shortCode]/route.ts` antes de leer el rojo E2E; como no puede borrar archivos, lo leyó con un sustituto vacío temporal, que no es igual al 404 por defecto de Next.js.
- **Lección:** en un paso que crea una ruta o un archivo nuevo, correr la E2E del tester justo después del commit `test`, antes de crearlo.
- **Por qué importa:** el rojo leído debe ser el real, no el de un sustituto.
- **Cómo aplicarla:** proponer en la retrospectiva de VS-001 un punto en la autorrevisión del coder (punto 2, "Rojo leído").
- **Estado:** Vigente
- **Relacionada con:** reporte del coder lote 7 → VEGU

### L-042 — 2026-12-08 — No mostrar el valor de un encabezado secreto en una aserción
- **Categoría:** Herramienta · **Etapa:** Construcción
- **Qué pasó:** en el lote 8, un daño a propósito del tester ("el navegador nuevo manda usuario y clave") hizo que `expect(headers.authorization).toBeUndefined()` mostrara en su mensaje el valor en base64 del usuario y la clave locales.
- **Lección:** las aserciones sobre encabezados secretos comparan la presencia (`"authorization" in headers` = `false`), nunca el valor.
- **Por qué importa:** si la prueba falla en la CI de un repositorio público (C-013), la clave real queda en un log público.
- **Cómo aplicarla:** ver `open-link-checks.ts` (`expectNoCredentialsSent`); el reviewer y el security lo revisan en la revisión de cierre.
- **Estado:** Vigente
- **Relacionada con:** C-013, reporte del tester lote 8 → VEGU

### L-043 — 2026-12-08 — httpCredentials no se ve en los encabezados de Playwright
- **Categoría:** Herramienta · **Etapa:** Construcción
- **Qué pasó:** JOURNEY-1 exigía `Authorization: Basic …` en la petición a `/admin`; Chromium responde el desafío por debajo y `request.allHeaders()` no lo mostró.
- **Lección:** la entrada con clave se prueba por el resultado (401 sin clave, 200 con `httpCredentials`), no por el encabezado.
- **Por qué importa:** la aserción del encabezado falla aunque la entrada funcione.
- **Cómo aplicarla:** como en `published-journey-checks.ts`, pasos 1 y 2. Complementa L-015.
- **Estado:** Vigente
- **Relacionada con:** L-015, reporte del tester lote 8

### L-044 — 2026-12-08 — newContext hereda las opciones de use
- **Categoría:** Herramienta · **Etapa:** Construcción
- **Qué pasó:** el tester confirmó (documentación de Playwright 1.64) que `browser.newContext()` dentro de una prueba hereda `baseURL`, encabezados y, si estuviera en `use`, `httpCredentials`.
- **Lección:** un navegador "sin clave" solo es tal si `httpCredentials` no está en `use`; se comprueba con la ausencia de `Authorization`.
- **Por qué importa:** si alguien sube `httpCredentials` a la configuración, las pruebas de la redirección pública pasarían a probar con clave.
- **Cómo aplicarla:** dejar `httpCredentials` solo dentro de las pruebas que lo necesitan.
- **Estado:** Vigente
- **Relacionada con:** L-015, C-012, reporte del tester lote 8

### L-045 — 2026-12-08 — Redeploy de la fila equivocada en Vercel
- **Categoría:** Herramienta · **Etapa:** Operación
- **Qué pasó:** al cambiar la clave del panel (T-006), el usuario hizo Redeploy del despliegue de `main` (el más reciente, con el mensaje del commit de cierre), que falla por L-017; la previsualización siguió con la clave vieja hasta redesplegar la fila de la rama.
- **Lección:** en Vercel, el despliegue más reciente no siempre es el de la previsualización.
- **Por qué importa:** una variable nueva solo se aplica al redesplegar el despliegue correcto; el error de `main` confunde.
- **Cómo aplicarla:** al pedir un Redeploy, nombrar rama, commit corto y mensaje de la fila, y confirmar después con el estado del commit en GitHub (`gh api repos/<repo>/commits/<hash>/statuses`) y con una petición real.
- **Estado:** Vigente
- **Relacionada con:** L-017, T-006

### L-046 — 2026-12-08 — Stryker por npx no encuentra TypeScript
- **Categoría:** Herramienta · **Etapa:** Construcción
- **Qué pasó:** `npx -p @stryker-mutator/core -p @stryker-mutator/vitest-runner stryker run` falló con `Cannot find package 'typescript'`, también agregando `-p typescript`.
- **Lección:** Stryker carga TypeScript y sus plugins desde su propia carpeta; `npx` los aísla.
- **Por qué importa:** la mutación (D-024) no se podía correr sin agregar dependencias al proyecto (D-015).
- **Cómo aplicarla:** `npm install` de `@stryker-mutator/core`, `@stryker-mutator/vitest-runner`, `typescript` y `vitest` (versiones del proyecto) en `C:\Users\USUARIO\herramientas\stryker`; correr con `node …/bin/stryker.js run --testRunner vitest --reporters clear-text,progress --mutate <archivo>` desde `web/`. Un archivo tarda ~2 min y no deja residuos.
- **Estado:** Vigente
- **Relacionada con:** D-024

### L-047 — 2026-12-08 — gitleaks dir y los archivos ignorados
- **Categoría:** Herramienta · **Etapa:** Construcción
- **Qué pasó:** `gitleaks dir --redact` dio 13 avisos: todos en `web/.env.local` y en la caché `web/.next/`; `gitleaks git` sobre 78 commits, 0.
- **Lección:** el escaneo de carpeta incluye lo que git ignora.
- **Por qué importa:** sin la aclaración, el security reportaría fugas que nunca se suben.
- **Cómo aplicarla:** confirmar cada aviso con `git status --short --ignored` (ya está en `security-checklist`).
- **Estado:** Vigente
- **Relacionada con:** D-024, C-013

### L-048 — 2026-12-08 — Validar contra lo que la base puede guardar
- **Categoría:** Datos y supuestos · **Etapa:** Construcción
- **Qué pasó:** BRK-C-1 (U+0000) y BRK-C-4 (2048 caracteres con `İ`, que en minúsculas mide 2058) pasaron `validateLinkInput` y PostgreSQL los rechazó: 500 con "Revise su conexión".
- **Lección:** la validación debe cubrir lo que la base no acepta y medir los largos también después de transformar.
- **Por qué importa:** una entrada "válida" termina en un error que culpa a otra cosa.
- **Cómo aplicarla:** al definir una validación (architect, planner), listar caracteres de control y transformaciones que cambian el largo como bordes.
- **Estado:** Vigente
- **Relacionada con:** BRK-C-1, BRK-C-4, VS-005

### L-049 — 2026-12-08 — Un solo lector de direcciones
- **Categoría:** Enlaces y acceso · **Etapa:** Construcción
- **Qué pasó:** `normalize-long-url.ts` separaba la autoridad por texto; la validación y la redirección usan `new URL`, que trata `\` como `/`, salta barras de más y decodifica `%2E`. Se guardaron dos enlaces al mismo destino (BRK-C-2).
- **Lección:** comparar con la misma lectura que usa quien abre la dirección.
- **Por qué importa:** C-002 es dura y se saltaba con un error de tecleo.
- **Cómo aplicarla:** normalizar desde `new URL(...)`; en las pruebas de repetidas incluir formas raras del mismo destino.
- **Estado:** Vigente
- **Relacionada con:** C-002, C-015, D-025

### L-050 — 2026-12-08 — Reproducir envíos de otro sitio y la página sin cargar
- **Categoría:** Herramienta · **Etapa:** Construcción
- **Qué pasó:** el breaker-user reprodujo BRK-U-2 y BRK-U-4 solo con Playwright, sin un segundo servidor.
- **Lección:** `httpCredentials` con `origin` + `page.route` a un dominio inventado simulan el sitio ajeno; bloquear `**/_next/static/**/*.js` simula la página sin cargar.
- **Por qué importa:** son ataques y estados reales difíciles de montar.
- **Cómo aplicarla:** usar esas dos técnicas en las pruebas de esas correcciones.
- **Estado:** Vigente
- **Relacionada con:** BRK-U-2, BRK-U-4

### L-051 — 2026-12-08 — Autenticación básica y envíos de otros sitios
- **Categoría:** Enlaces y acceso · **Etapa:** Construcción
- **Qué pasó:** con la clave recordada por el navegador, un formulario `text/plain` de otra página creó un enlace (201) en `/api/links` (BRK-U-2).
- **Lección:** la autenticación que manda el navegador solo no protege de acciones pedidas por otro sitio.
- **Por qué importa:** alguien de afuera crea enlaces en el panel del dueño.
- **Cómo aplicarla:** exigir `Content-Type: application/json` (D-025); al pasar a sesión con cookie (VS-002), revisar `SameSite` y el origen.
- **Estado:** Vigente
- **Relacionada con:** C-012, D-003, D-025, VS-002

### L-052 — 2026-12-08 — Las guardas de la revisión de cierre se preparan temprano
- **Categoría:** Proceso y memoria · **Etapa:** Construcción
- **Qué pasó:** al lanzar la revisión de cierre de VS-001, las guardas de los breakers, el reviewer y el security tenían sus `COMPLETAR AL DECIDIR` vacíos (base, carpetas, herramientas, mutación). El usuario creía que ya estaban decididos; prepararlos llevó media sesión.
- **Lección:** lo que la revisión de cierre necesita se decide al aprobar el plan de la walking skeleton.
- **Por qué importa:** retrasa el cierre y confunde al usuario.
- **Cómo aplicarla:** al aprobar el plan de la walking skeleton, buscar `COMPLETAR AL DECIDIR` en `.claude/` y presentar al usuario los que siguen abiertos como "sin decidir".
- **Estado:** Vigente
- **Relacionada con:** D-023, D-024 → VEGU

### L-053 — 2026-12-09 — Medir el largo del valor guardado, no solo el de la entrada
- **Categoría:** Datos y supuestos · **Etapa:** Construcción
- **Qué pasó:** R1-1 normalizó las direcciones con `new URL`, que codifica cada `ñ` como `%C3%B1`; una dirección válida de 420 caracteres quedó con una forma normalizada de 2420 y la columna `varchar(2048)` la rechazó (500). Lo encontró el reviewer (REV-1); ninguna prueba de la ronda medía el largo del resultado.
- **Lección:** si una corrección cambia cómo se calcula un valor que se guarda en una columna con tope, hay que revisar el largo máximo del resultado.
- **Por qué importa:** una corrección pequeña abrió una regresión con texto común en español.
- **Cómo aplicarla:** al planear el cambio, agregar un caso con el máximo de la entrada en su forma más "cara" (letras no ASCII) y comprobar que cabe.
- **Estado:** Vigente
- **Relacionada con:** L-048, D-026, REV-1

### L-054 — 2026-12-09 — Probar "sin desplazamiento horizontal" de verdad
- **Categoría:** Herramienta · **Etapa:** Construcción
- **Qué pasó:** en la ronda 1, la prueba del tester con `scrollWidth <= clientWidth` pasaba también con `overflow-x: hidden`, que solo esconde el desborde; el tester lo vio en su prueba de las pruebas y agregó medir el texto dentro de la tarjeta y la columna de 640 px. El coder vio que `overflow-wrap: break-word` no reduce el ancho mínimo en `grid`/`flex` y usó `anywhere`.
- **Lección:** el ancho de la página no basta; se mide que el contenido quede dentro de su contenedor.
- **Por qué importa:** una prueba que se pone en verde escondiendo el defecto no protege nada.
- **Cómo aplicarla:** en pruebas de desborde, medir `scrollWidth`, la caja de la tarjeta y el borde del texto (`Range.getClientRects`); en CSS de textos largos dentro de `grid`/`flex`, `overflow-wrap: anywhere`.
- **Estado:** Vigente
- **Relacionada con:** BRK-U-1, D-025 → VEGU

### L-055 — 2026-12-09 — `Request` sin Content-Type y pruebas de código ya correcto
- **Categoría:** Herramienta · **Etapa:** Construcción
- **Qué pasó:** la prueba "sin Content-Type" de R1-2 usaba un cuerpo de texto, y `new Request` le agregó `text/plain;charset=UTF-8`: repetía otro caso (REV-2). En R2-3, las pruebas nuevas pasaron a la primera porque el código ya era correcto; el coder saboteó cada línea vigilada y vio fallar cada prueba.
- **Lección:** el cuerpo va como `Uint8Array` y se afirma que el encabezado es `null`; una prueba que nace en verde se valida con un saboteo.
- **Por qué importa:** una prueba cuyo nombre promete algo que no hace engaña al que la lee y a la mutación.
- **Cómo aplicarla:** en el reporte, cada prueba sin rojo trae el saboteo que la pone en rojo.
- **Estado:** Vigente
- **Relacionada con:** REV-2, D-026 → VEGU

### L-056 — 2026-12-09 — Una opción obligatoria no fija su valor en una guarda
- **Categoría:** Enlaces y acceso · **Etapa:** Construcción
- **Qué pasó:** el security encontró que la guarda exige `gitleaks … --redact`, pero el agente podría repetir `--redact=0` al final y vale el último; también `--buildCommand` (Stryker), `--output` (Playwright, vacía la carpeta), `git diff --no-index` y `--log-opts` pasan las guardas.
- **Lección:** cada guarda se revisa contra todas las opciones de la herramienta, no solo las que escriben reportes; una opción obligatoria también prohíbe su forma con `=`.
- **Por qué importa:** es el único control que evita que el detector muestre secretos o que un agente de solo lectura ejecute comandos.
- **Cómo aplicarla:** en el lote de mantenimiento de DT-007 y DT-008, con casos en `guards.test.mjs`.
- **Estado:** Vigente
- **Relacionada con:** DT-007, DT-008, D-024 → VEGU

### L-057 — 2026-12-09 — Ejecutar los ejemplos del contrato, las dos mitades
- **Categoría:** Proceso y memoria · **Etapa:** Construcción
- **Qué pasó:** el Manager escribió en el plan §5.1.2 que `/%2541` = `/%41`. Corrió Node con `/%2541` (→ `/%41`) pero no con `/%41` (→ `/A`): el ejemplo era falso. El reviewer lo detectó y mostró el choque real (`/a%252Fb` = `/a%2Fb`).
- **Lección:** cada igualdad de un ejemplo se comprueba normalizando las dos direcciones y comparándolas.
- **Por qué importa:** el tester y el coder escriben contra esos ejemplos; uno falso termina en una prueba falsa o en un hallazgo tarde.
- **Cómo aplicarla:** antes de escribir un ejemplo en el contrato, correr una sola línea que imprima las dos formas y su comparación.
- **Estado:** Vigente
- **Relacionada con:** REV-12, D-026 → VEGU

### L-058 — 2026-12-09 — Comprobar producción en su dominio real
- **Categoría:** Herramienta · **Etapa:** Operación
- **Qué pasó:** al fusionar VS-001, el Manager comprobó producción en `https://shortapp.vercel.app` (el ejemplo de las maquetas) y vio "URL Shortener App" y 504: es el sitio de otra persona. `vercel inspect` del despliegue de producción mostró el dominio real, `https://shortapp-bice.vercel.app`, donde todo respondía bien.
- **Lección:** el nombre bonito de Vercel no es nuestro por defecto; el dominio de producción sale de los alias del despliegue y queda anotado en `AGENTS.md`.
- **Por qué importa:** una comprobación contra un sitio ajeno da falsas alarmas o, peor, falsos verdes; y una prueba E2E publicada podría enviar datos a un tercero.
- **Cómo aplicarla:** antes de comprobar producción, `vercel ls <proyecto> --prod` y `vercel inspect <despliegue>` (sección Aliases); usar la dirección anotada en `AGENTS.md`.
- **Estado:** Vigente
- **Relacionada con:** D-013, L-045

### L-059 — 2026-12-09 — `hookTimeout` de Vitest y el primer arranque de PGlite
- **Categoría:** Herramienta · **Etapa:** Construcción
- **Qué pasó:** en VS-001, `npm test` en el portátil agotaba tiempos (`Hook timed out in 10000ms`) en el `beforeEach` que crea PGlite, siempre en la primera prueba del archivo y casi siempre con otra suite corriendo (reviewer ∥ security). DBG-001 lo reprodujo (4 de 4 suites en rojo con dos a la vez) y lo confirmó con una prueba en rojo: la base termina de crearse en 18–25 s, pero el límite por defecto es 10 s.
- **Lección:** no es un cuelgue ni un defecto de la app: es un límite corto para un arranque en frío bajo carga. La CPU ocupada sola no lo provoca; otro proceso que arranca PGlite a la vez sí.
- **Por qué importa:** sin la causa se usó `--maxWorkers=2` (D-027), que duplica el tiempo y no lo garantiza.
- **Cómo aplicarla:** `hookTimeout: 60_000` en `web/vitest.config.mts` (PR #4); las pruebas con su propio límite (`it(..., 20_000)`) no lo heredan.
- **Estado:** Vigente
- **Relacionada con:** DBG-001, D-027, D-032, L-028, DT-012

### L-060 — 2026-12-09 — El cupo diario de un servicio externo
- **Categoría:** Datos y supuestos · **Etapa:** Construcción
- **Qué pasó:** al definir VS-002, el límite de envíos aprobado (1 por minuto, 10 por hora) parecía seguro, pero permite 240 envíos al día y el plan gratuito de Resend da 100, compartidos entre producción, previsualizaciones y portátil. El architect lo detectó y se agregó un máximo de 20 por día (A-013).
- **Lección:** un límite por ventana corta no protege un cupo de ventana larga; se comprueba cada ventana del proveedor (día, mes).
- **Por qué importa:** con el cupo agotado, el dueño no puede entrar ese día.
- **Cómo aplicarla:** al usar un servicio con cupo, multiplicar cada límite propio hasta la ventana del cupo y compararlo, contando todos los entornos que lo comparten.
- **Estado:** Vigente
- **Relacionada con:** A-012, A-013, C-020, D-030 → VEGU

### L-061 — 2026-12-09 — Confirmar que el cambio está aplicado antes de medirlo
- **Categoría:** Proceso y memoria · **Etapa:** Construcción
- **Qué pasó:** al preparar el PR #4, la edición de `vitest.config.mts` falló (el archivo no se había leído) y el Manager corrió dos veces "dos suites a la vez": salieron en verde, pero sin el cambio. Se notó al leer el error y se repitió con el cambio aplicado (3 de 3 en verde) y con la prueba en rojo de DBG-001.
- **Lección:** un verde sin el cambio solo dice que el fallo es intermitente; la evidencia de un arreglo exige ver el diff aplicado antes de la corrida.
- **Por qué importa:** con un fallo intermitente, un verde falso se habría reportado como prueba del arreglo.
- **Cómo aplicarla:** `git diff --stat` justo antes de la corrida de evidencia, y una prueba determinista en rojo cuando el fallo es intermitente.
- **Estado:** Vigente
- **Relacionada con:** DBG-001, PI-5 → VEGU

### L-062 — 2026-12-10 — Clave de la app y clave de la prueba, separadas
- **Categoría:** Proceso y memoria
- **Etapa:** Construcción
- **Qué pasó:** la prueba publicada de VS-002 necesita leer el código que llega al correo; la clave de Resend de solo envío no puede leer los correos enviados.
- **Lección:** una dependencia que el producto necesita para probarse de punta a punta puede pedir un permiso mayor que el que necesita la app; se separan las dos claves.
- **Por qué importa:** darle a la app la clave de permiso total ampliaría el daño si se filtrara desde el servidor.
- **Cómo aplicarla:** la app usa la clave de mínimo permiso (en Vercel); la de la prueba vive solo en `web/.env.local` del portátil, nunca en Vercel ni en la CI (D-035).
- **Estado:** Vigente
- **Relacionada con:** D-035, C-013, plan de VS-002 §5.7 → VEGU

### L-063 — 2026-12-10 — Capturas de maqueta: ventana más alta que el marco
- **Categoría:** Herramienta
- **Etapa:** Construcción
- **Qué pasó:** en la etapa 2a de VS-002, las capturas de 640 × 900 px salieron con la barra del visor encima del contenido, porque la ventana de Playwright medía 1000 px de alto y la barra es fija.
- **Lección:** la ventana del navegador que captura el marco de una maqueta debe ser más alta que el marco más alto más la barra del visor.
- **Por qué importa:** lo que es un defecto de la captura parecía un defecto del diseño.
- **Cómo aplicarla:** ventana de 1600 × 1600 px para las maquetas con visor; además, medir en la captura que no haya desborde horizontal (`scrollWidth` frente a `clientWidth` del marco).
- **Estado:** Vigente
- **Relacionada con:** L-003, D-019 → VEGU

### L-064 — 2026-12-10 — El hookTimeout no protege una base creada dentro del caso
- **Categoría:** Herramienta
- **Etapa:** Construcción
- **Qué pasó:** en el cierre del lote 1 de VS-002 fallaron 4 pruebas de VS-001 con `Test timed out in 20000ms` (24–25 s), aunque D-032 había subido el `hookTimeout` a 60 s: esas pruebas creaban su base de PGlite dentro del caso, no en un hook. Quitar solo su límite propio las habría dejado con 5 s.
- **Lección:** el arranque en frío de PGlite va en un `beforeAll`/`beforeEach`; dentro del caso cuenta contra el límite del caso.
- **Por qué importa:** un arreglo en la configuración (D-032) parecía cubrir todo y dejó fuera justo lo que DBG-001 marcó como "probable".
- **Cómo aplicarla:** al quitar un límite propio, revisar también los casos que crean su propia base; toda prueba nueva crea la base en un hook (D-036). Una DT que puede romper el cierre local de cada lote no espera a su disparador.
- **Estado:** Vigente
- **Relacionada con:** L-059, D-032, D-036, DT-016, DBG-001

### L-065 — 2026-12-10 — Control con main antes de culpar a un lote
- **Categoría:** Proceso y memoria
- **Etapa:** Construcción
- **Qué pasó:** el coder se bloqueó porque `npx vitest run` fallaba; con su control (sin su archivo de prueba) aún fallaba, pero no sabía si venía de la rama. El Manager corrió la misma suite con el código de `main` en la misma carpeta (`git switch --detach main`) y fallaban las mismas 4: no era del lote.
- **Lección:** un rojo se atribuye a un cambio solo después de verlo desaparecer sin ese cambio, con el mismo equipo y las mismas dependencias.
- **Por qué importa:** evita mandar al coder a "arreglar" algo que no rompió y lleva la decisión al dueño correcto (aquí, el tester y la configuración).
- **Cómo aplicarla:** con la carpeta limpia, `git switch --detach main`, correr la misma orden, guardar la salida y volver a la rama; comparar los nombres de los fallos.
- **Estado:** Vigente
- **Relacionada con:** L-009, D-036 → VEGU

### L-066 — 2026-12-10 — Comparar capturas viejas tras mover una pieza compartida
- **Categoría:** Proceso y memoria
- **Etapa:** Construcción
- **Qué pasó:** P-1 movió `TextField` (lo usa el formulario de acortar). Al correr las 140 capturas desde la app compilada, sobrescribieron la evidencia de VS-001; `git status` mostró 41 imágenes cambiadas, todas explicables (código corto al azar, indicador que gira, una foto histórica del lote 2 sin formulario, 5 píxeles de suavizado) y las del formulario, idénticas byte a byte. Se restauró la evidencia con `git checkout`.
- **Lección:** la evidencia versionada sirve de referencia visual gratuita: git dice qué cambió y la diferencia de píxeles dice cuánto y dónde.
- **Por qué importa:** demuestra que un cambio compartido no alteró otras pantallas sin pedirle una revisión completa al designer.
- **Cómo aplicarla:** comparar por nombre de captura (sin el número de línea del archivo), medir la diferencia de píxeles de cada grupo cambiado, mirar a ojo las grandes y restaurar con `git checkout -- _project/slices/<slice anterior>`.
- **Estado:** Vigente
- **Relacionada con:** D-019, L-018 → VEGU

### L-067 — 2026-12-10 — Rojo en dos tiempos en un paso de datos
- **Categoría:** Proceso y memoria
- **Etapa:** Construcción
- **Qué pasó:** en P-2 de VS-002 (tablas `access_codes` y `sessions`), el primer rojo del coder fue "la tabla no existe" (15 fallan). Antes de escribir las funciones generó las tablas y la migración y volvió a correr con las funciones vacías: 14 fallaron por el valor (huella esperada, "1 fila", largo del token, fecha exacta). La prueba del índice único pasó en ese segundo tiempo, porque su comportamiento es la tabla.
- **Lección:** en un paso de datos, "la tabla no existe" no prueba las aserciones; hace falta un segundo rojo, con el esquema ya creado, que falle por el valor.
- **Por qué importa:** una prueba que solo se vio fallar por la importación podría estar comparando mal y pasaría igual con cualquier código.
- **Cómo aplicarla:** commit `test(P-X)` con funciones vacías; luego esquema y migración; correr y leer los rojos por valor; recién entonces escribir las funciones. En el reporte, los dos tiempos con su razón.
- **Estado:** Vigente
- **Relacionada con:** L-023, `tdd-cycle` → VEGU

### L-068 — 2026-12-10 — Las ramas de previsualización de Neon no se borraron solas
- **Categoría:** Herramienta
- **Etapa:** Construcción
- **Qué pasó:** al comprobar la migración del lote 2 de VS-002 con `neonctl branches list`, seguían vivas `preview/feature/VS-001-acortar-y-abrir`, `preview/chore/DBG-001-hook-timeout`, `preview/chore/DBG-001-guardas` y `preview/chore/T-008-retrospectiva-agentes`, todas de ramas ya fusionadas. D-020 y el manual suponían que la integración de Vercel las borra con su despliegue.
- **Lección:** el borrado automático de las ramas de Neon no ocurre (o no siempre); hay que comprobarlo y, si siguen, borrarlas a mano con autorización.
- **Por qué importa:** cada rama copia datos de producción y ocupa el cupo del plan gratuito de Neon; dejarlas acumula copias que nadie usa.
- **Cómo aplicarla:** en el cierre de cada slice o PR, `npx -y neonctl@9.15.3 branches list --project-id green-queen-26688697 --output json` filtrando solo los nombres; las `preview/*` de ramas fusionadas se borran con `branches delete`, con el visto bueno del usuario. Revisar el texto de D-020 y de la sección 8 del manual.
- **Estado:** Vigente
- **Relacionada con:** D-020, D-023

### L-069 — 2026-12-10 — Una base de PGlite por beforeAll
- **Categoría:** Herramienta
- **Etapa:** Construcción
- **Qué pasó:** en el lote 3 de VS-002, `request-code.test.ts` creaba 3 bases de PGlite seguidas en un solo `beforeAll`. Con `npm test` completo, el hook pasó de 60 s en 2 de 3 corridas y los 83 casos quedaron saltados, sin ninguna aserción fallida. Con una base por hook: 3 de 3 corridas en verde.
- **Lección:** el `hookTimeout` cuenta por hook, no por base: los arranques en frío de varias bases dentro de un mismo hook se suman (18–25 s cada una bajo carga, DBG-001).
- **Por qué importa:** el corte deja la suite en rojo a ratos en el portátil, aunque el código esté bien, y bloquea el cierre de cada lote.
- **Cómo aplicarla:** una base por `beforeAll`; nunca un límite propio en el caso ni subir el `hookTimeout` sin medir.
- **Estado:** Vigente
- **Relacionada con:** D-036, D-037, DBG-001, L-059, L-064

### L-070 — 2026-12-10 — Comprobar las rutas del paquete antes de enviarlo
- **Categoría:** Proceso y memoria
- **Etapa:** Construcción
- **Qué pasó:** el paquete del coder del lote 3 nombró la E2E afectada como `tests/e2e/shorten-form.spec.ts`; la ruta real es `tests/acceptance/e2e/shorten-form.spec.ts`. Hubo que mandar una corrección con el agente ya trabajando (quedó en cola hasta su siguiente pausa).
- **Lección:** una ruta escrita de memoria en un paquete puede estar mal, y el agente la sigue al pie de la letra.
- **Por qué importa:** una ruta equivocada hace que el agente corra nada o busque un archivo que no existe, y la corrección llega tarde.
- **Cómo aplicarla:** antes de enviar un paquete, `git ls-files | grep <nombre>` por cada archivo que nombra.
- **Estado:** Vigente
- **Relacionada con:** `orchestrator-playbook` §4 → VEGU

### L-071 — 2026-12-10 — Informe de una prueba temporal: como mensaje de un Error
- **Categoría:** Herramienta
- **Etapa:** Construcción
- **Qué pasó:** el tester del lote 3 de VS-002 usó una prueba temporal para imprimir un informe con `console.log`; como la prueba pasaba, la salida no apareció y tuvo que repetir una corrida de 7 minutos.
- **Lección:** Vitest no siempre muestra el `console.log` de una prueba que pasa; lanzar el informe como mensaje de un `Error` lo muestra siempre.
- **Por qué importa:** evita repetir corridas largas solo para leer un resultado.
- **Cómo aplicarla:** en pruebas temporales de diagnóstico, `throw new Error(informe)` y retirar la prueba al terminar.
- **Estado:** Vigente
- **Relacionada con:** L-069

### L-072 — 2026-12-10 — Secretos del portátil: los maneja el usuario, sin que pasen por el chat
- **Categoría:** Proceso y memoria
- **Etapa:** Construcción (preparación del lote 4 de VS-002)
- **Qué pasó:** el Manager quiso listar solo los nombres de `web/.env.local` y luego correr la prueba H-1 con las claves de ese archivo; las dos acciones las bloqueó la regla de permisos. El secreto del portátil lo agregó el usuario con un `! node -e "…appendFileSync…"` que no imprime nada, y H-1 la corrió el usuario con un script del Manager que no imprime claves y tapa direcciones (el error de Resend trae el correo de la cuenta). En Vercel Preview, el Manager cargó `AUTH_HASH_SECRET` con `node -e … \| vercel env add AUTH_HASH_SECRET preview --project shortapp --scope … --sensitive --yes`, sin mostrarlo y sin enlazar la carpeta (`vercel link` podría bajar variables a `.env.local`).
- **Lección:** todo lo que lee `.env.local` lo corre el usuario; el Manager prepara el comando o el script, sin salida sensible.
- **Por qué importa:** evita perder tiempo con bloqueos y que un secreto o el correo autorizado terminen en el chat.
- **Cómo aplicarla:** al planear un paso con claves locales, darle al usuario el comando exacto con `!`, revisar antes que no imprima valores (ni direcciones dentro de los mensajes de error) y verificar solo por el resultado (sí/no).
- **Estado:** Vigente
- **Relacionada con:** C-013, D-039, L-062 → VEGU

### L-073 — 2026-12-10 — `deploy-pages` no espera a que GitHub liste el artefacto
- **Categoría:** Herramienta
- **Etapa:** Operación (página de avance)
- **Qué pasó:** el workflow "Página de avance" falló 6 de 19 veces (4 seguidas) en `deploy-pages` con "No artifacts named github-pages were found", siempre medio segundo después de que `upload-pages-artifact` terminara bien. DBG-002: misma versión de las acciones, mismo artefacto, regiones e imágenes mezcladas; `gh api …/artifacts` mostró después el artefacto. Un relanzamiento manual falló igual. Con subir y publicar en dos jobs, la primera corrida salió bien.
- **Lección:** la lista de artefactos de una corrida se actualiza con retraso variable y `deploy-pages` no reintenta.
- **Por qué importa:** la página de avance quedó dos sesiones sin publicarse y relanzar no la arreglaba.
- **Cómo aplicarla:** en workflows de Pages, subir y publicar en jobs separados (`needs:`); ante el mismo error, comprobar con `gh api repos/<repo>/actions/runs/<id>/artifacts` si el artefacto existe antes de culpar al workflow.
- **Estado:** Vigente (se confirma si no vuelve a fallar en los próximos cierres)
- **Relacionada con:** D-014, D-040, DBG-002

### L-074 — 2026-12-10 — `??=` deja pasar el valor vacío
- **Categoría:** Herramienta
- **Etapa:** Construcción (lote 4 de VS-002)
- **Qué pasó:** `playwright.config.ts` ponía `EMAIL_OUTBOX_DIR ??= "test-results/outbox"`. El tester vio que si `.env.local` trae `EMAIL_OUTBOX_DIR=` (como quedará `.env.example`), la variable existe vacía, `??=` no la cambia y la app usaría Resend de verdad en las E2E.
- **Lección:** `??=` solo actúa con `undefined`/`null`; `||=` también con texto vacío.
- **Por qué importa:** una prueba que manda correos reales gasta el cupo diario (100) y llena el Gmail del dueño.
- **Cómo aplicarla:** las variables de prueba que protegen de un servicio real se fijan con `||=`.
- **Estado:** Vigente
- **Relacionada con:** D-041, A-013

### L-075 — 2026-12-10 — Leer siempre el cuerpo de un `fetch`
- **Categoría:** Herramienta
- **Etapa:** Construcción (lote 4 de VS-002)
- **Qué pasó:** la primera corrida en verde del coder dio 57/60: con 200, la pantalla no leía el cuerpo de la respuesta y las 3 pruebas que esperaban `response.json()` se quedaban 30 s esperando.
- **Lección:** el cuerpo que nadie lee deja la respuesta abierta para Playwright.
- **Por qué importa:** parece una prueba lenta o intermitente y es un detalle de la pantalla.
- **Cómo aplicarla:** en la pantalla, leer el cuerpo (`await response.json()`) en todas las ramas, también en la de éxito.
- **Estado:** Vigente
- **Relacionada con:** VS-002 P-4

### L-076 — 2026-12-10 — El lint revisa el reporte de Playwright
- **Categoría:** Herramienta
- **Etapa:** Construcción (lote 4 de VS-002)
- **Qué pasó:** después de una E2E en rojo, `npm run lint` falló con cientos de errores dentro de `web/playwright-report/`, ajenos al código.
- **Lección:** ESLint no ignora esa carpeta en este proyecto.
- **Por qué importa:** un lint rojo falso puede tapar uno real o hacer perder una corrida.
- **Cómo aplicarla:** borrar `web/playwright-report/` antes del lint o correr las E2E intermedias con `--reporter=dot`. Ignorar la carpeta en `web/eslint.config.mjs` es configuración (riesgo Alto): proponerlo con ficha.
- **Estado:** Vigente
- **Relacionada con:** —

### L-077 — 2026-12-10 — Permisos por job al partir un workflow
- **Categoría:** Herramienta
- **Etapa:** Operación (arreglo de DBG-002)
- **Qué pasó:** al partir `status-page.yml` en `subir` y `publicar`, los permisos siguieron en el nivel del workflow: `subir` recibe `pages: write` e `id-token: write` aunque no despliega (SEC-1, preexistente).
- **Lección:** los permisos del nivel del workflow los heredan todos sus jobs.
- **Por qué importa:** mínimo privilegio: un paso comprometido tendría permisos que no usa.
- **Cómo aplicarla:** al crear o partir jobs, `permissions: {}` arriba y los permisos de cada job en el job (DT-018).
- **Estado:** Vigente
- **Relacionada con:** D-040, DT-018

### L-078 — 2026-12-10 — Paquete del debugger para fallos en la nube
- **Categoría:** Proceso y memoria
- **Etapa:** Operación (DBG-002)
- **Qué pasó:** el Manager descargó con `gh` los registros de 6 corridas para el debugger, cuya guarda no permite `gh` ni la API. El debugger pidió como "siguiente experimento" la lista de artefactos de la API; el Manager la consultó después y confirmó la hipótesis, a tiempo porque los artefactos vencen a 1 día.
- **Lección:** en un fallo de herramienta en la nube, la evidencia útil no es solo el registro: también el estado que la API muestra después.
- **Por qué importa:** con la salida de la API desde el inicio, el debugger podría haber llegado más lejos en su tiempo.
- **Cómo aplicarla:** al preparar un DBG de CI o despliegue, guardar en su evidencia los registros, el JSON de la corrida y lo que la API diga del recurso que falla (artefactos, despliegues), antes de que venza.
- **Estado:** Vigente
- **Relacionada con:** D-031, DBG-002, L-073 → VEGU

### L-079 — 2026-12-10 — `--match-head-commit` pide el hash completo
- **Categoría:** Herramienta
- **Etapa:** Operación (PR #6, pilotos de velocidad)
- **Qué pasó:** `gh pr merge 6 --merge --match-head-commit 143ca1f6` falló con "Could not coerce value \"143ca1f6\" to GitObjectID". No se fusionó nada y la cadena de limpieza se detuvo a tiempo. Con `$(git rev-parse chore/PV-pilotos)` fusionó bien.
- **Lección:** la API de GitHub compara el commit esperado por su hash completo; el corto que se muestra al usuario no sirve.
- **Por qué importa:** la fusión con `--match-head-commit` es la que liga la aceptación del usuario a un commit (playbook §8); si falla, no hay que buscar otra forma de fusionar, sino pasar el hash completo.
- **Cómo aplicarla:** al usuario se le muestra el hash corto; al comando se le pasa `$(git rev-parse <rama>)` y se comprueba que empieza por el corto aceptado.
- **Estado:** Vigente
- **Relacionada con:** D-001, PR #6 → VEGU

### L-080 — 2026-12-10 — Referencia temporal del tester en un archivo existente
- **Categoría:** Proceso y memoria
- **Etapa:** Construcción (lote 5 de VS-002)
- **Qué pasó:** para la "prueba de las pruebas", el tester creó `zz-temporal-ref.test.ts`; retiró el código pero no pudo borrar el archivo (su guarda no permite borrar) y lo dejó con una prueba omitida para que lo borrara el Manager antes del commit en rojo.
- **Lección:** lo temporal que un agente sin permiso de borrar crea en un archivo nuevo queda sobrando.
- **Por qué importa:** un archivo olvidado entraría al commit y a la CI.
- **Cómo aplicarla:** el código de referencia temporal va dentro de un archivo que ya existe y se retira con Edit; el paquete del tester lo recuerda.
- **Estado:** Vigente
- **Relacionada con:** L-024 → VEGU

### L-081 — 2026-12-10 — La aserción del comportamiento antes que leer una tabla nueva
- **Categoría:** Proceso y memoria
- **Etapa:** Construcción (lote 5 de VS-002)
- **Qué pasó:** en su primera ronda, las pruebas de TC-108 del tester fallaban por `relation "access_code_requests" does not exist` y no por la regla del límite; las reordenó para que la aserción del código HTTP vaya primero.
- **Lección:** un rojo por algo que aún no existe no prueba la regla.
- **Por qué importa:** con la tabla creada, una aserción que nunca se vio fallar por su valor puede estar mal escrita sin que nadie lo note.
- **Cómo aplicarla:** en las pruebas del tester, comprobar primero la respuesta (código y cuerpo) y después contar filas de tablas que el lote crea.
- **Estado:** Vigente
- **Relacionada con:** L-067 → VEGU

### L-082 — 2026-12-10 — Revisar la unión tras un Edit que termina en espacio
- **Categoría:** Herramienta
- **Etapa:** Construcción (lote 5 de VS-002)
- **Qué pasó:** el coder hizo un Edit cuyo texto nuevo terminaba en espacio; el espacio se perdió y quedó `returnresponse`. `npm test` pasó (ninguna unitaria carga la pantalla); `npm run typecheck` lo atrapó.
- **Lección:** la unión de un reemplazo es un punto frágil, y las unitarias no cubren los archivos de pantalla.
- **Por qué importa:** sin el `typecheck` del cierre, el error habría llegado a la CI.
- **Cómo aplicarla:** después de un Edit, leer la línea donde se une el texto nuevo; el cierre del lote siempre incluye `typecheck`.
- **Estado:** Vigente
- **Relacionada con:** D-017

### L-083 — 2026-12-11 — Conexión a una base remota sin límite de tiempo
- **Categoría:** Herramienta
- **Etapa:** Construcción (lotes 5 a 8 de VS-002, DBG-003)
- **Qué pasó:** Tres cortes de 30 s en E2E contra la base `dev` de Neon sin causa visible. DBG-003 probó que `pg` trae `connectionTimeoutMillis` = 0 (espera sin fin) en `withDb` y en `getDb`. Con el límite de 10 s en `withDb` (lote 8), dos cortes fallaron con `timeout expired` de `pg` y su causa a la vista.
- **Lección:** Un cliente de base remota sin límite de conexión convierte un corte de red en un "Test timeout" mudo.
- **Por qué importa:** Sin causa visible, cada corte gasta una investigación; con el límite, el fallo dice qué pasó.
- **Cómo aplicarla:** Toda conexión a una base remota (pruebas y app) lleva su propio límite, menor que el de la prueba. En la app: DT-020.
- **Estado:** Vigente
- **Relacionada con:** DBG-003, DT-020, DT-021, D-048

### L-084 — 2026-12-11 — El arranque en frío de Neon Free cuesta poco
- **Categoría:** Herramienta
- **Etapa:** Construcción (DBG-003)
- **Qué pasó:** Se sospechaba que la base `dev` dormida causaba los cortes. Medido: tras 6,5 min sin uso, la primera conexión tardó 1,1 s frente a 0,42 s (`pg_postmaster_start_time()` confirmó que despertó).
- **Lección:** Despertar Neon Free suma ~0,7 s; no explica esperas de 30 s.
- **Por qué importa:** Culpar al arranque en frío sin medir lleva a arreglos que no atacan la causa.
- **Cómo aplicarla:** Medir antes de culpar (DBG-003 deja las pruebas de medición en su evidencia).
- **Estado:** Vigente
- **Relacionada con:** DBG-003

### L-085 — 2026-12-11 — La redirección de `proxy.ts` en Next 16
- **Categoría:** Herramienta
- **Etapa:** Construcción (lote 8 de VS-002)
- **Qué pasó:** El plan pedía para `/admin` un 307 con `Location` absoluto y cuerpo vacío. Next 16.4.5 convierte a relativa la redirección al mismo origen y escribe el destino como cuerpo; `proxy.ts` no puede cambiarlo (el tester lo vio en el código de Next).
- **Lección:** Un contrato HTTP no debe fijar detalles que el framework decide.
- **Por qué importa:** Una prueba que exige lo imposible queda en rojo para siempre o se ablanda a escondidas.
- **Cómo aplicarla:** Al planear una respuesta del proxy, fijar código y destino, no la forma exacta del `Location` ni el cuerpo.
- **Estado:** Vigente
- **Relacionada con:** D-049

### L-086 — 2026-12-11 — Simular otro sitio en Chromium contra `localhost`
- **Categoría:** Herramienta
- **Etapa:** Construcción (lote 8 de VS-002)
- **Qué pasó:** TC-098 con `fetch` desde un sitio simulado no podía pasar: Chrome bloquea ese `fetch` hacia `localhost`. Servir el documento con `route.fulfill` además rompió el WebSocket de Next y la página no cargó su JavaScript.
- **Lección:** Un envío desde otro sitio se simula con un formulario, y la página propia se sirve con `route.continue`.
- **Por qué importa:** Una prueba que nunca puede pasar parece un defecto de la app.
- **Cómo aplicarla:** Para envíos desde otro sitio, formulario; nunca `route.fulfill` para un documento de `localhost` en desarrollo.
- **Estado:** Vigente
- **Relacionada con:** L-050, L-051

### L-087 — 2026-12-11 — El cursor al final no se puede probar en Chromium
- **Categoría:** Herramienta
- **Etapa:** Construcción (lote 6 de VS-002)
- **Qué pasó:** El coder quitó `setSelectionRange` (cursor al final de "Correo") y las 3 pruebas de "cursor al final" siguieron pasando: Chromium ya deja el cursor al final al enfocar un campo con valor.
- **Lección:** Una prueba no distingue lo que el navegador ya hace por su cuenta.
- **Por qué importa:** En la mutación o la revisión, esa línea sobrevive sin ser un hueco de las pruebas.
- **Cómo aplicarla:** Anotarlo en el reporte en vez de escribir una prueba que no puede fallar.
- **Estado:** Vigente
- **Relacionada con:** —

### L-088 — 2026-12-11 — `playwright-report/` vuelve a romper el lint
- **Categoría:** Herramienta
- **Etapa:** Construcción (lote 7 y 8 de VS-002)
- **Qué pasó:** Por 2.ª vez (L-076), `npm run lint` falló por los archivos del visor de trazas que deja una E2E en rojo; correr la E2E con `--reporter=line` no regenera la carpeta.
- **Lección:** Las carpetas generadas por las pruebas se excluyen también en ESLint.
- **Por qué importa:** Un rojo esperado deja el lint en rojo por archivos ajenos y cuesta corridas.
- **Cómo aplicarla:** Repetida: atajar en el origen en el mantenimiento tras VS-002 (T-018: `playwright-report/**` en lo que ignora ESLint).
- **Estado:** Vigente
- **Relacionada con:** L-076, T-018

### L-089 — 2026-12-11 — Un `STATUS: DONE` en un borrador
- **Categoría:** Proceso y memoria
- **Etapa:** Construcción (DBG-003)
- **Qué pasó:** El debugger escribió su reporte con huecos (`__COLA__`, `__AUTO__`) y ya con `STATUS: DONE` al final, mientras corría sus últimos experimentos; la espera del Manager terminó antes de tiempo.
- **Lección:** La última línea `STATUS:` no basta para saber que un reporte está completo.
- **Por qué importa:** Leer un borrador como entrega lleva a decidir con datos a medias.
- **Cómo aplicarla:** La espera también comprueba que no queden marcadores `__X__` y que el agente esté en espera (`herdr agent get`).
- **Estado:** Vigente
- **Relacionada con:** orchestrator-playbook §3

### L-090 — 2026-12-11 — Pruebas de diseño que pasan sin la regla
- **Categoría:** Proceso y memoria
- **Etapa:** Construcción (lotes 6 y 7 de VS-002)
- **Qué pasó:** Lote 6: "en celular el botón baja debajo" pasaba sin la regla porque el correo de prueba ya no cabía al lado. Lote 7: el tester repitió con `--repeat-each=4` una corrida que había fallado con `--repeat-each=11`, y así probó otros daños (por `repeatEachIndex`).
- **Lección:** Una prueba de una regla de diseño usa un contenido que pasaría sin la regla; una repetición de daños repite los mismos índices.
- **Por qué importa:** Si no, la prueba o la repetición no prueban lo que dicen.
- **Cómo aplicarla:** Datos mínimos que caben (p. ej. `a@b.co`) y el mismo `--repeat-each` al repetir.
- **Estado:** Vigente
- **Relacionada con:** —

### L-091 — 2026-12-11 — Revisar → actuar → anotar se salta con peticiones a la vez
- **Categoría:** Enlaces y acceso
- **Etapa:** Construcción (Revisión de cierre de VS-002 (ronda 1))
- **Qué pasó:** Los dos breakers, cada uno por su lado, mostraron contra Neon que con ráfagas se saltaban el bloqueo de 5 intentos (20 probados; el bueno entró tras 19 equivocados), el límite de envíos (25 pedidos → 25 correos) y "solo vale el último código" (10 códigos válidos). El plan los había dado por mitigados (R-9: "suma atómica", "transacción", "casi inalcanzable con un solo dueño").
- **Lección:** Una regla de "como máximo N" o "uno a la vez" sobre datos compartidos no se cumple si revisa y anota por separado; una transacción en READ COMMITTED tampoco lo garantiza. Hace falta que la base ponga en fila a las peticiones (candado `pg_advisory_xact_lock` o `SELECT … FOR UPDATE`) y probarlo contra PostgreSQL real: PGlite atiende de a una y nunca lo muestra.
- **Por qué importa:** La ruta de entrada es pública: "un solo dueño" no limita a quien manda peticiones con un programa.
- **Cómo aplicarla:** Toda regla de concurrencia lleva una prueba en el grupo `pg` (D-049). El planner lo considera al escribir los riesgos (propuesta de la retrospectiva, T-018).
- **Estado:** Vigente
- **Relacionada con:** D-049, L-092 → VEGU

### L-092 — 2026-12-11 — Candado consultivo con el pooler de Neon: solo por transacción
- **Categoría:** Herramienta
- **Etapa:** Construcción (Revisión de cierre de VS-002 (security))
- **Qué pasó:** El security comprobó en la documentación de Neon (Context7) que el pooler en modo transacción no sostiene candados consultivos de sesión; P-11 usa `pg_advisory_xact_lock` dentro de `db.transaction`, que sí funciona.
- **Lección:** Con Neon (y cualquier PgBouncer en modo transacción), un candado consultivo se toma siempre por transacción, nunca por sesión.
- **Por qué importa:** Un candado de sesión parecería funcionar en el portátil y fallaría en silencio en producción.
- **Cómo aplicarla:** Usar `pg_advisory_xact_lock` dentro de una transacción; dentro, todas las consultas por `tx`, nunca por `db` (con el grupo de conexiones lleno se quedaría esperando).
- **Estado:** Vigente
- **Relacionada con:** L-091, D-049

### L-093 — 2026-12-11 — El paquete no pide comandos que la guarda del agente no admite
- **Categoría:** Proceso y memoria
- **Etapa:** Construcción (Lote 9 de VS-002)
- **Qué pasó:** El paquete del coder le pidió correr las capturas con `CI=true CAPTURES=1 …`; su guarda bloquea comandos con variables delante y el coder terminó en `STATUS: BLOCKED` con el lote hecho.
- **Lección:** Antes de enviar un paquete, cada comando se compara con la lista de la guarda del agente (playbook §4); lo que no cabe lo corre el Manager y el paquete lo dice.
- **Por qué importa:** Un agente bloqueado al final cuesta una vuelta y confunde el estado del lote.
- **Cómo aplicarla:** Las capturas de cada lote las corre el Manager después del coder (propuesta para el playbook, T-018).
- **Estado:** Promovida a playbook §2 y §4 (T-018, PR #8)
- **Relacionada con:** L-082

### L-094 — 2026-12-11 — Un Edit también pierde el espacio cuando el texto viejo termina en espacio
- **Categoría:** Herramienta
- **Etapa:** Construcción (Lote 9 de VS-002 (coder))
- **Qué pasó:** Segunda vez del tipo de L-082, ahora con el texto **viejo** terminado en espacio (`verifyError: `): quedó `verifyError:"…`. Typecheck, lint y pruebas pasaron; solo lo vio leyendo el `git diff`.
- **Lección:** El control de las uniones después de un Edit es leer el `git diff`, no confiar en el typecheck.
- **Por qué importa:** Repetido 2 veces: una lección escrita no basta.
- **Cómo aplicarla:** Atajarlo en el origen en T-018: un formateador o regla de lint (p. ej. `key-spacing`, `comma-spacing`) que lo marque (el reviewer vio también `pgTable,timestamp`).
- **Estado:** Promovida a regla de ESLint `key-spacing`/`comma-spacing` (T-018, PR #8)
- **Relacionada con:** L-082

### L-095 — 2026-12-11 — En PowerShell `""` borra la variable; para "vacía" se usa un espacio
- **Categoría:** Herramienta
- **Etapa:** Construcción (Lote 9 de VS-002 (tester))
- **Qué pasó:** Para el rojo de control de P-10 había que correr con `RESEND_READ_API_KEY` vacía; en PowerShell `$env:X = ""` la borra y la prueba toma el valor real de `.env.local`.
- **Lección:** Una variable "vacía a propósito" se pone con un espacio (`" "`) y la prueba la trata como vacía con `trim()`.
- **Por qué importa:** Si no, el rojo de control pasaría a verde con la clave real y no probaría nada.
- **Cómo aplicarla:** Así se corrió el control de JOURNEY-2 (`RESEND_READ_API_KEY=" "`).
- **Estado:** Vigente
- **Relacionada con:** —

### L-096 — 2026-12-11 — Variables de los breakers con un script que corre el usuario
- **Categoría:** Proceso y memoria
- **Etapa:** Construcción (Revisión de cierre de VS-002)
- **Qué pasó:** La regla `Read(.env.*)` impide al Manager leer o filtrar `web/.env.local`; el usuario corrió con `!` un script que copia el archivo cambiando solo `DATABASE_URL` a la rama del breaker y quitando las claves de Resend, sin imprimir valores.
- **Lección:** Las variables de las carpetas de breakers y debugger se preparan con un script del usuario, sin claves de servicios reales.
- **Por qué importa:** Los breakers no deben mandar correos reales ni gastar el cupo; el Manager no debe ver valores.
- **Cómo aplicarla:** Reusar el script (`env-breakers.sh`, cambiando las ramas) y llevarlo al playbook §8 en T-018.
- **Estado:** Promovida a `.claude/scripts/env-breakers.sh` + playbook §8 (T-018, PR #8)
- **Relacionada con:** D-039, D-023

### L-097 — 2026-12-11 — `gitleaks -v` muestra contexto sin enmascarar
- **Categoría:** Herramienta
- **Etapa:** Construcción (Revisión de cierre de VS-002 (security, SEC-2))
- **Qué pasó:** `--redact` tapa el valor detectado, pero la salida detallada muestra ~20 caracteres de contexto, también de la línea anterior: dejó ver el final de un valor de `web/.env.local`.
- **Lección:** Las guardas prohíben también las opciones que solo "muestran más" (`-v`, `--verbose`).
- **Por qué importa:** Un trozo de un secreto queda en la conversación del agente.
- **Cómo aplicarla:** DT-025 en T-018; mientras tanto el security no usa `-v`.
- **Estado:** Vigente
- **Relacionada con:** DT-025

### L-098 — 2026-12-11 — `gh pr merge` necesita el mensaje de fusión aparte
- **Categoría:** Proceso y memoria
- **Etapa:** Construcción (Fusión de VS-002 (PR #7))
- **Qué pasó:** `gh pr merge 7 --merge --match-head-commit …` dejó el commit de fusión solo con el título del PR; el mensaje (¿cómo se probó?, ¿qué riesgo?, ¿cómo se deshace?) quedó solo en el PR.
- **Lección:** El mensaje de fusión se pasa al comando: `gh pr merge <n> --merge --match-head-commit <hash> --body-file <archivo>`.
- **Por qué importa:** El historial de git es la memoria ultrafría: el mensaje debe estar en el commit, no solo en GitHub.
- **Cómo aplicarla:** Corregir el playbook §8 en T-018.
- **Estado:** Promovida a playbook §8 (`--body-file`, T-018, PR #8)
- **Relacionada con:** —

### L-099 — 2026-12-11 — Stryker con Vitest: los mutantes de constantes de módulo salen como sobrevivientes falsos
- **Categoría:** Herramienta
- **Etapa:** Construcción (Revisión de cierre de VS-002 (reviewer))
- **Qué pasó:** 33 de 44 sobrevivientes eran cambios a constantes de nivel de módulo ("Ran all tests for this mutant") que pruebas exactas sí matarían (p. ej. `EMAIL_SHAPE` sin `^` frente a `a@b@gmail.com`). Con `--testFiles "src/**/*[!g].test.ts","tests/acceptance/integration/*.test.ts"` la mutación no tocó la base compartida.
- **Lección:** Los sobrevivientes estáticos se leen aparte y no se cuentan como pruebas débiles; la mutación excluye el grupo `pg`.
- **Por qué importa:** Si no, se piden pruebas que ya existen o se cree que hay un hueco donde no lo hay.
- **Cómo aplicarla:** Para medir un estático de verdad: Stryker de a un archivo, solo con su prueba.
- **Estado:** Vigente
- **Relacionada con:** D-024

### L-100 — 2026-12-11 — Pruebas de carrera: "lanzado de último" no es "llegó de último"
- **Categoría:** Proceso y memoria
- **Etapa:** Construcción (Ronda 1 de cierre de VS-002 (tester))
- **Qué pasó:** Una variante "el bueno de último, todos a la vez" fallaba con un candado correcto (y la reproducción `BRK-C-1b` también): nadie garantiza el orden de llegada. El tester lo descubrió probando sus pruebas con un candado de referencia puesto desde la prueba.
- **Lección:** Para exigir un orden, la petición se lanza cuando las anteriores ya respondieron; y una prueba de carrera se prueba con una referencia correcta antes de entregarla.
- **Por qué importa:** Si no, la prueba queda en rojo con el código correcto o pasa por azar.
- **Cómo aplicarla:** Así quedó `tests/acceptance/concurrency/` (17 pruebas, con una demora fija por consulta para no depender de lo lenta que sea la base).
- **Estado:** Vigente
- **Relacionada con:** L-091

### L-101 — 2026-12-11 — Dar el tiempo estimado al lanzar cada agente
- **Categoría:** Proceso y memoria
- **Etapa:** Construcción (Ronda 1 de cierre de VS-002)
- **Qué pasó:** El Manager llamó "corta" a la corrección pensando en las ~40 líneas; el tester tardó ~20 min (pruebas de carrera, prueba de sus pruebas y 3 corridas) y el usuario preguntó por la demora.
- **Lección:** Al lanzar un agente se dice cuánto suele tardar su etapa (tester o coder 15–30 min, CI ~5 min, reviewer con mutación 30–45 min); el tamaño del código no es el tiempo del agente.
- **Por qué importa:** El usuario planea su tiempo con eso y no se sorprende.
- **Cómo aplicarla:** Cada mensaje de lanzamiento lleva el tiempo estimado.
- **Estado:** Vigente
- **Relacionada con:** —

### L-102 — 2026-12-11 — Vitest pone `BASE_URL="/"`
- **Categoría:** Herramienta
- **Etapa:** Construcción (Revisión de cierre de VS-002 (breaker-code))
- **Qué pasó:** La guarda "nunca contra `BASE_URL`" de una prueba de Vitest se disparaba siempre: Vitest define `process.env.BASE_URL = "/"` (la base de Vite).
- **Lección:** En Vitest, la guarda exige que `BASE_URL` empiece por `http`.
- **Por qué importa:** Si no, la guarda bloquea todo o se quita y deja de proteger.
- **Cómo aplicarla:** Así lo hacen `tests/acceptance/concurrency/support.ts` y las reproducciones del breaker-code.
- **Estado:** Vigente
- **Relacionada con:** —

### L-103 — 2026-12-11 — Una regla de pruebas nueva también se aplica a los archivos viejos
- **Categoría:** Proceso y memoria
- **Etapa:** Construcción (T-018, lote 1)
- **Qué pasó:** `npm test` falló 2 de 2 veces con "Hook timed out" en `create-link.test.ts` y `open-link.test.ts` (VS-001): eran los únicos con varias bases de PGlite en un mismo `beforeAll`, lo que D-037 prohibió en VS-002 solo para los archivos de esa slice.
- **Lección:** Cuando una decisión cambia cómo se escriben las pruebas, se buscan y se ajustan también los archivos que ya existían (con una búsqueda, no de memoria).
- **Por qué importa:** El archivo viejo sigue fallando y parece un problema nuevo del cambio en curso.
- **Cómo aplicarla:** Al registrar una decisión de pruebas, el mismo lote corre `grep` del patrón prohibido en todo `web/tests` y `web/src`.
- **Estado:** Vigente
- **Relacionada con:** D-036, D-037, D-053

### L-104 — 2026-12-11 — Medir `main` antes de culpar al cambio
- **Categoría:** Proceso y memoria
- **Etapa:** Construcción (T-018, lote 1)
- **Qué pasó:** Tras el arreglo de D-037 la rama quedó 2 de 3 en verde, con un corte de 15 archivos a la vez. Medir `main` en una carpeta limpia (`git worktree add --detach`, `npm ci`, 3 corridas) dio 0 de 3: el fallo era heredado.
- **Lección:** Un rojo que no se explica por el cambio se compara contra `main` con el mismo número de corridas antes de decidir.
- **Por qué importa:** Evita arreglar en la rama lo que no causó, o frenarla por un fallo que ya estaba.
- **Cómo aplicarla:** Carpeta `--detach` de `main`, 3 corridas, y se borra al terminar (`git worktree remove --force`).
- **Estado:** Vigente
- **Relacionada con:** L-103, D-053, T-020 → VEGU

### L-105 — 2026-12-11 — `npx` sin dependencias instaladas usa otra versión
- **Categoría:** Herramienta
- **Etapa:** Construcción (T-018, fichas)
- **Qué pasó:** Para ver la versión de ESLint se corrió `npx eslint --version` en la carpeta principal, que no tiene `node_modules`: npx descargó ESLint 10.17 y Playwright 1.66, no las versiones del proyecto (9.39.5 y 1.64.1).
- **Lección:** La versión del proyecto se lee en `package-lock.json` o se corre en una carpeta con `npm ci`.
- **Por qué importa:** Una decisión tomada con la versión equivocada (p. ej. reglas que ya no existen) sale mal.
- **Cómo aplicarla:** En la carpeta principal, `grep` en `web/package-lock.json`; los comandos de herramientas, en la carpeta de la rama.
- **Estado:** Vigente
- **Relacionada con:** —

### L-106 — 2026-12-11 — Una guarda se cierra por el efecto, no por el nombre de la opción
- **Categoría:** Herramienta · **Etapa:** Construcción
- **Qué pasó:** en T-018 se prohibieron `--no-index`, `-v` y `--fix` por su nombre; el security mostró que git compara un archivo de fuera del repositorio sin `--no-index`, que gitleaks con `--log-level=trace` muestra valores, que knip arregla con `--fix-type` y que `git add -f` puede publicar `.env.local`.
- **Lección:** al prohibir una opción se pregunta de qué otras formas se llega al mismo efecto (leer, mostrar, escribir, publicar) y cada forma lleva su caso con la guarda real.
- **Por qué importa:** DT-008, DT-025 y DT-007 se habrían marcado atendidas sin estarlo.
- **Cómo aplicarla:** en cada cambio de guarda, una fila "efecto → todas las vías" en los criterios; pendientes: DT-034 a DT-039.
- **Estado:** Vigente
- **Relacionada con:** L-056, D-054, DT-034 → VEGU

### L-107 — 2026-12-11 — En `settings.json`, `/` es la carpeta del proyecto y `//` todo el disco
- **Categoría:** Herramienta · **Etapa:** Construcción
- **Qué pasó:** las reglas `Read(/**/.env.local)` protegían solo la carpeta del agente; los agentes trabajan en carpetas hermanas y la principal tiene su propio `.env.local`. La documentación de permisos de Claude Code (Context7) confirma `//` = raíz del disco (en Windows, todas las unidades).
- **Lección:** una regla de secretos que debe valer en todas las carpetas de trabajo va con `//**/`.
- **Por qué importa:** con worktrees, un agente podía leer el `.env.local` de la carpeta principal.
- **Cómo aplicarla:** ya en `settings.json` (T-018 CA-22); falta `//**/.env` (DT-036).
- **Estado:** Vigente
- **Relacionada con:** DT-007, DT-036 → VEGU

### L-108 — 2026-12-11 — Una prueba con el archivo local de secretos puede no probar nada
- **Categoría:** Proceso y memoria · **Etapa:** Construcción
- **Qué pasó:** la primera prueba de DT-024 exigía que las claves de Resend no llegaran al grupo `pg`; pasó antes del arreglo porque la copia de `.env.local` de esa carpeta no traía esas claves.
- **Lección:** la prueba de algo que lee un archivo de configuración usa un archivo inventado que la prueba controla, y se comprueba su rojo contra el comportamiento viejo.
- **Por qué importa:** una prueba que pasa antes del arreglo no respalda nada (PI-5), y no se puede leer el archivo real para saber por qué.
- **Cómo aplicarla:** extraer la carga a una función que reciba la ruta y el destino (`tests/pg-env.ts`).
- **Estado:** Vigente
- **Relacionada con:** DT-024, PI-5

### L-109 — 2026-12-11 — El arreglo propuesto por un revisor y el consejo de un mensaje se ejecutan antes de aplicarlos
- **Categoría:** Proceso y memoria · **Etapa:** Construcción
- **Qué pasó:** el arreglo del security para jscpd (permiso exacto) no funcionaba, porque las guardas aceptan opciones agregadas al final; el consejo `:/ruta` que puse en el mensaje de la guarda falla con `_project` (`Unimplemented pathspec magic '_'`), y les pasó a los dos revisores.
- **Lección:** una propuesta de corrección y todo consejo escrito para un agente se prueban con el mecanismo real y con la carpeta más usada antes de aplicarlos.
- **Por qué importa:** se corrige dos veces y el agente pierde tiempo con un error nuevo.
- **Cómo aplicarla:** en los criterios, un caso permitido para cada consejo de un mensaje de bloqueo (DT-035).
- **Estado:** Vigente
- **Relacionada con:** D-054, DT-035 → VEGU

### L-110 — 2026-12-14 — "Git protege los archivos ignorados" solo vale para `git add`
- **Categoría:** Herramienta · **Etapa:** Construcción
- **Qué pasó:** en los criterios de T-021 el Manager escribió que `git commit -t` era seguro porque git aborta; lo probó solo. Security señaló que con `--cleanup=verbatim`, `--trailer` o `--allow-empty-message` sí crea el commit, y que `git diff <commit>:<archivo> web/.env.local` muestra el archivo del disco. Las dos se confirmaron con una clave inventada.
- **Lección:** cada comando que lee el disco se comprueba por separado, y "la herramienta lo impide" se prueba también junto con las demás opciones permitidas.
- **Por qué importa:** el repositorio es público: una clave en un mensaje de commit queda expuesta.
- **Cómo aplicarla:** en la tabla "efecto → todas las vías" de los criterios, la columna "qué hace git" sale de una corrida en un repositorio temporal, sola y combinada.
- **Estado:** Vigente
- **Relacionada con:** L-106, D-056, T-021 → VEGU

### L-111 — 2026-12-14 — Una regla extendida a otro comando arrastra sus supuestos
- **Categoría:** Herramienta · **Etapa:** Construcción
- **Qué pasó:** la guarda ignora las letras después de la `m` porque en `git commit` ahí empieza el mensaje; al extenderla a `git switch`, donde `-m` es `--merge`, `-mf` dejó de revisarse. No hubo daño: git rechaza `-f` con `-m`.
- **Lección:** al ampliar una regla a otro comando se revisa qué significa cada letra en ese comando.
- **Por qué importa:** la regla parece cubrir el comando nuevo y deja un hueco.
- **Cómo aplicarla:** un caso propio por cada comando que se suma a una regla.
- **Estado:** Vigente
- **Relacionada con:** L-106, D-056, T-021 → VEGU

### L-112 — 2026-12-14 — Un `git commit` de prueba sin mensaje cuelga el comando
- **Categoría:** Herramienta · **Etapa:** Construcción
- **Qué pasó:** al reproducir SEC-2 sin `GIT_EDITOR`, git abrió el editor configurado (VS Code con `--wait`) y el comando quedó esperando hasta que se detuvo.
- **Lección:** las pruebas de git que pueden abrir un editor van con `GIT_EDITOR=true` y `timeout`.
- **Por qué importa:** se pierde tiempo y puede abrir una ventana en el equipo del usuario.
- **Cómo aplicarla:** `GIT_EDITOR=true timeout 10 git commit …`.
- **Estado:** Vigente
- **Relacionada con:** L-110, T-021

### L-113 — 2026-12-14 — La espera de un reporte exige también el estado del agente
- **Categoría:** Proceso y memoria · **Etapa:** Construcción
- **Qué pasó:** la espera del playbook §3 terminó con un borrador del security cuya última línea era `STATUS: BLOCKED — autorrevisión pendiente`; el agente seguía en `working`.
- **Lección:** la espera termina solo si la sección tiene `STATUS:` **y** el agente está en `idle` o `done`; el paquete pide no escribir `STATUS:` hasta terminar la autorrevisión.
- **Por qué importa:** el Manager podría llevarle al usuario hallazgos sin revisar.
- **Cómo aplicarla:** así se hizo en la ronda 2 y funcionó. Falta llevarlo al comando del playbook §3 (propuesta, con ficha).
- **Estado:** Vigente
- **Relacionada con:** L-089, L-006, T-021 → VEGU

### L-114 — 2026-12-14 — Una búsqueda con 0 resultados necesita un control
- **Categoría:** Proceso y memoria · **Etapa:** Construcción
- **Qué pasó:** el architect escribió que ninguna prueba borra enlaces ("0 resultados"); su filtro no encontraba ningún archivo. Había 33 resultados, uno de ellos sobre `links` en una base en memoria. Según su reporte, ya le había pasado en VS-002.
- **Lección:** antes de afirmar "no hay", se corre la misma búsqueda con un texto que sí existe.
- **Por qué importa:** un 0 falso llega al plan como un hecho: aquí tocaba la regla de no borrar enlaces.
- **Cómo aplicarla:** punto para la lista del architect (§3b) en el próximo mantenimiento del proceso (T-024, con ficha). El Manager repite con otra herramienta toda búsqueda que sustente un "no existe".
- **Estado:** Vigente
- **Relacionada con:** L-009, T-024 → VEGU

### L-115 — 2026-12-14 — Playwright no puede probar la memoria de "Atrás"
- **Categoría:** Herramienta · **Etapa:** Construcción
- **Qué pasó:** al planear CA-62 (tras cerrar sesión, "Atrás" no muestra los enlaces), la documentación de Playwright 1.64.1 dice que esa memoria (bfcache) está apagada.
- **Lección:** lo automático simula el evento `pageshow` con `persisted: true`; lo real lo confirma el usuario en su navegador.
- **Por qué importa:** una prueba en verde de "Atrás" no demuestra que los enlaces no se vean.
- **Cómo aplicarla:** plan de VS-003: `EXIT-1` en P-9 y el recorrido a mano del lote 6.
- **Estado:** Vigente
- **Relacionada con:** CA-62, D-059

### L-116 — 2026-12-14 — Una pantalla que empieza a pedir datos afecta pruebas lejanas
- **Categoría:** Proceso y memoria · **Etapa:** Construcción
- **Qué pasó:** el architect nombró 3 archivos de capturas del panel y el planner halló un cuarto. Después, el Manager preguntó por una prueba que cuenta las peticiones del panel, y el planner halló otra que intercepta la misma dirección una sola vez.
- **Lección:** se buscan todas las capturas que muestran la pantalla y todas las pruebas que cuentan, esperan o interceptan la dirección nueva.
- **Por qué importa:** son fallos intermitentes o capturas con datos reales en un repositorio público.
- **Cómo aplicarla:** tabla de cruces del plan de VS-003 §5.9; el planner la hace cuando una pantalla agrega una petición.
- **Estado:** Vigente
- **Relacionada con:** L-022, D-059 → VEGU

### L-117 — 2026-12-14 — Prefijo propio para las preguntas de los agentes
- **Categoría:** Proceso y memoria · **Etapa:** Construcción
- **Qué pasó:** las preguntas del architect se llamaban `P-n`, igual que los pasos del esbozo; en VS-002 hubo que aclararlo.
- **Lección:** `Q-n` para el architect, `QD-n` para el designer y `QP-n` para el planner.
- **Por qué importa:** el usuario aprueba por número: una confusión aprueba otra cosa.
- **Cómo aplicarla:** el paquete de cada agente pide el prefijo (hecho en VS-003 con el designer y el planner).
- **Estado:** Vigente
- **Relacionada con:** D-057, D-058, D-059 → VEGU

### L-118 — 2026-12-14 — Capturar maquetas sin dependencias en la carpeta principal
- **Categoría:** Herramienta · **Etapa:** Construcción
- **Qué pasó:** el guion de capturas falló porque `web/node_modules` solo existe en la carpeta de cada slice.
- **Lección:** se instala en la carpeta temporal `@playwright/test` con la versión exacta del proyecto (usa los navegadores ya descargados).
- **Por qué importa:** evita instalar en el repositorio y medir con otra versión.
- **Cómo aplicarla:** `npm i --ignore-scripts @playwright/test@<versión de web/package.json>` en la carpeta temporal; 224 capturas con medidas de desborde en una corrida.
- **Estado:** Vigente
- **Relacionada con:** L-003, L-105

### L-119 — 2026-12-14 — Variables locales incompletas en la carpeta principal
- **Categoría:** Herramienta · **Etapa:** Construcción
- **Qué pasó:** al copiar `web/.env.local` de la carpeta principal a la de VS-003, faltaban `AUTH_HASH_SECRET` y `AUTHORIZED_EMAIL`, y 9 E2E del lote 1 no corrían. Causa probable, sin confirmar: solo estaban en la carpeta de VS-002, que se borró al cerrar esa slice.
- **Lección:** el archivo de la carpeta principal es la fuente de cada copia; se revisa antes de borrar la carpeta de una slice.
- **Por qué importa:** un nombre que falta bloquea al tester y obliga a crear claves nuevas (el portátil quedó con un `AUTH_HASH_SECRET` nuevo, SEC-2 de VS-002 atendida ahí).
- **Cómo aplicarla:** al limpiar una slice, el usuario corre con `!` un script que solo dice "sí" o "FALTA" por cada nombre de `.env.example`, sin mostrar valores.
- **Estado:** Vigente
- **Relacionada con:** L-019, L-120, D-039 → VEGU

### L-120 — 2026-12-14 — El Manager no puede copiar el archivo de claves
- **Categoría:** Herramienta · **Etapa:** Construcción
- **Qué pasó:** el plan (§2.4) y el playbook (§8) dicen que el Manager copia `web/.env.local` con `cp`; el permiso lo negó.
- **Lección:** toda acción que lee ese archivo la corre el usuario con `!` (como ya decía D-039 para los scripts); el Manager le da el comando exacto.
- **Por qué importa:** el plan y el playbook prometen algo que el Manager no puede hacer.
- **Cómo aplicarla:** corregir el playbook §8 y el molde del plan (T-024).
- **Estado:** Vigente
- **Relacionada con:** D-039, L-019, T-024 → VEGU

### L-121 — 2026-12-14 — Simular "la base falla" sin otra base
- **Categoría:** Herramienta · **Etapa:** Construcción
- **Qué pasó:** la prueba del coder que crea una segunda base de PGlite dentro del caso pasó de 5 s con la máquina cargada.
- **Lección:** un objeto falso cuyo `select` lanza un error prueba lo mismo (que el manejador atrapa el error) y tarda milisegundos.
- **Por qué importa:** una base dentro del caso cuenta contra el límite del caso (L-064).
- **Cómo aplicarla:** como en `list-links-handler.test.ts` (`fc69da5`).
- **Estado:** Vigente
- **Relacionada con:** L-064, L-069

### L-122 — 2026-12-14 — Una lección citada en el plan no basta
- **Categoría:** Proceso y memoria · **Etapa:** Construcción
- **Qué pasó:** P-1 citaba L-059, L-064 y L-069 ("una base por `beforeAll`") y el coder creó una base por caso en `beforeEach`; el Manager lo devolvió como ajuste (`25802c9`: de ~30 s a ~11 s).
- **Lección:** lo que se repite entre slices se convierte en un punto de la autorrevisión del agente o en una regla automática.
- **Por qué importa:** las bases por caso agravan los cortes de T-020.
- **Cómo aplicarla:** evaluar en la retrospectiva de VS-003 un punto en la lista del coder ("bases de prueba: una por hook, nunca por caso").
- **Estado:** Vigente
- **Relacionada con:** L-064, L-069, D-036, D-037, T-020 → VEGU

### L-123 — 2026-12-14 — Las esperas en segundo plano se pierden con poca memoria
- **Categoría:** Proceso y memoria · **Etapa:** Construcción
- **Qué pasó:** con el coder corriendo pruebas de pantalla, el sistema detuvo por falta de memoria la espera del reporte del Manager; el usuario tuvo que avisar que el coder había terminado.
- **Lección:** la espera de un reporte no es confiable bajo presión de memoria.
- **Por qué importa:** sin espera, nadie retoma el trabajo y el usuario queda esperando.
- **Cómo aplicarla:** si la memoria libre baja, esperar en primer plano y en tramos de menos de 10 minutos, o acordar con el usuario el aviso "revisa".
- **Estado:** Vigente
- **Relacionada con:** L-113, T-020 → VEGU

### L-124 — 2026-12-14 — Prueba de humo en paralelo con el tester (acierto)
- **Categoría:** Proceso y memoria · **Etapa:** Construcción
- **Qué pasó:** a pedido del usuario, H-1 la hizo un agente en una carpeta desechable (sin rama, puerto 3100, sin base de datos y con el panel abierto sin sesión de forma temporal) mientras el tester escribía el lote 2. Pasó 5 de 5 con su control, el Manager la repitió y no hubo choques.
- **Lección:** separar carpeta, puerto y base es lo que permite el paralelo; quitar la sesión es válido cuando la pregunta no depende de ella.
- **Por qué importa:** ahorró unos 20 minutos de espera.
- **Cómo aplicarla:** el paquete dice qué carpeta, qué puerto y qué no tocar; el Manager repite el resultado antes de aceptarlo.
- **Estado:** Vigente
- **Relacionada con:** L-009, D-060, D-061 → VEGU

### L-125 — 2026-12-15 — El proceso creció sin que nadie lo midiera
- **Categoría:** Proceso y memoria · **Etapa:** Construcción
- **Qué pasó:** a mitad de VS-003 el usuario preguntó si había sobreingeniería. Medido con `git ls-files` y `git log`: app 1.873 líneas, pruebas 13.702 (7,3×), documentos de `_project/` 12.935, 59 % de los commits eran de documentos o cierres. Ninguna métrica de slice lo mostraba: se medían rondas, hallazgos y líneas por lote, no el peso del proceso frente al producto.
- **Lección:** lo que no se mide crece; cada control nuevo tenía una buena razón, pero nadie miraba la suma. El nivel de proceso debe elegirse según el proyecto (Fase 0) y vigilarse con metas numéricas.
- **Por qué importa:** el usuario suspendió la slice para repensar el método (D-062, D-063).
- **Cómo aplicarla:** al cerrar cada slice, sumar a sus métricas la proporción pruebas:código, líneas de documentos y % de commits de proceso, y compararlas con las metas del nivel (`para-vegu.md`, G.1).
- **Estado:** Vigente
- **Relacionada con:** D-062, D-063, `_project/para-vegu.md` (F, G, G.1) → VEGU
