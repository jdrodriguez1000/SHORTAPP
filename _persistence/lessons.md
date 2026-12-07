# Lecciones aprendidas
**Última actualización:** 2026-12-07
**Último ID usado:** L-029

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

### Datos y supuestos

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
- L-019 — Mientras `main` no tenga `web/`, `web/.env.local` vive solo en la carpeta de la slice: copiarlo a la carpeta principal antes de borrar la carpeta de la slice. → VEGU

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
