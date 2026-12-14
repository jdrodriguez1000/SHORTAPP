# Plan de trabajo — VS-003 "Ver mis enlaces"

**Aprobación del plan:** Aprobado 2026-12-14, con QP-1 (sí, "Cargando…" al abrir), QP-2 (borrar la fila de la sesión) y QP-3 (DT-027 aquí; DT-022 al mantenimiento). El piloto de §4.1 no se usa en esta slice

**Fecha:** 2026-12-14 · **Autor:** planner · **Slice:** `_project/slices/VS-003.md` · **Features:** F-005, F-006 (aprobadas; diseño aprobado el 2026-12-14, opción A, DoR cumplido) · **Nivel de riesgo esperado:** Alto

---

## 1. Resumen

Se detallan los **10 pasos del esbozo aprobado** (P-1 a P-10), con el mismo número, nombre y naturaleza, en **6 lotes**. Ninguno se agrega, se parte ni se junta: los pasos que comparten lote conservan su prueba y su "terminado" propios.

| Lote | Pasos | Qué deja | Riesgo esperado |
|---|---|---|---|
| 1 | P-1, P-2 | El servidor entrega una página de enlaces; la fecha en hora de Bogotá | Alto |
| 2 | P-3 | El panel muestra los enlaces, el mensaje de vacío y el aviso de falla | Normal |
| 3 | P-4, P-5 | Pasar de página; el enlace nuevo aparece de primero | Normal |
| 4 | P-6, P-7 | **Copiar** y **Abrir** en cada fila | Normal |
| 5 | P-8 | El servidor termina la sesión | Alto |
| 6 | P-9, P-10 | Botón **Cerrar sesión** y recorrido publicado | Alto |

**Cómo funciona, en cuatro ideas:**
1. El panel abre como hoy y, enseguida, **el navegador pide los enlaces** a `GET /api/links?page=N`. La página del panel nunca trae enlaces escritos dentro (pregunta QP-1).
2. **Pasar de página** pide otra página de enlaces y cambia la dirección a `/admin?page=N` sin recargar. Por eso se conserva lo escrito, y recargar o usar "Atrás" funciona.
3. **Cerrar sesión** borra en el servidor la fila de esa sesión y la cookie del navegador (pregunta QP-2).
4. **Sin cambios de tablas, de índices ni de dependencias.**

---

## 2. Preparación

### 2.1 Rama
`feature/VS-003-ver-mis-enlaces`, en su propia carpeta (`git worktree`), creada desde `main` por el Manager al aprobar el plan. Cada lote termina en verde y con commit. La slice llega a `main` con un PR (commit de fusión).

### 2.2 Dependencias
**Ninguna nueva.** Documentación revisada con Context7 el 2026-12-14, para las versiones instaladas:

| Herramienta | Versión | Lo que se confirmó | Fuente |
|---|---|---|---|
| Next.js | 16.4.5 | `window.history.pushState` y `replaceState` cambian la dirección **sin recargar** y se integran con el enrutador. Una página dinámica responde `Cache-Control: private, no-cache, no-store, max-age=0, must-revalidate`; una estática, `s-maxage=31536000`. `GET` en una ruta de API no se guarda en caché. Un método que la ruta no exporta responde **405**. Un `<a>` normal **no** se carga por adelantado; `<Link>` sí | `/vercel/next.js/v16.4.5` |
| Playwright | 1.64.1 | La memoria de "Atrás/Adelante" del navegador (bfcache) **está apagada y no se puede probar**. `context.route` sirve también para las pestañas nuevas y apaga la caché HTTP. `networkidle` es 500 ms sin conexiones, y la documentación desaconseja usarlo para saber si la página está lista. Un patrón con `*` debe coincidir con la dirección completa | `/microsoft/playwright/v1.64.1` |

La documentación **no** dice qué hace Next.js con "Atrás" después de recargar en una dirección puesta con `pushState`: lo cubre la prueba de humo H-1 (§9, R-1).

### 2.3 Variables de entorno
Ninguna nueva. Se usan `DATABASE_URL`, `AUTH_HASH_SECRET`, `AUTHORIZED_EMAIL`, `BASE_URL`, `VERCEL_AUTOMATION_BYPASS_SECRET` y `RESEND_READ_API_KEY`, como en VS-002 (aquí solo los nombres).

### 2.4 Lo que hace el Manager ("lo corre el Manager")
| Cuándo | Qué |
|---|---|
| Al aprobar el plan | `git worktree add ../SHORTAPP-VS-003 -b feature/VS-003-ver-mis-enlaces`; copiar `web/.env.local` a la carpeta nueva (L-019); `npm ci` en `web/`. Confirmar visibilidad y minutos: `gh repo view jdrodriguez1000/SHORTAPP --json visibility` y `gh api users/jdrodriguez1000/settings/billing/usage` |
| Antes del lote 2 | **Prueba de humo H-1** con su control (§9, R-1) |
| Cierre de los lotes 2, 3, 4 y 6 | **Capturas** (§5.8), en PowerShell y desde `web/`: `npm run build`; `$env:CI="true"; $env:CAPTURES="1"; npx playwright test <archivo>`; y al terminar `Remove-Item Env:CI, Env:CAPTURES`. Revisar que todas muestran datos inventados antes del commit |
| Lote 2, con las pruebas del tester en rojo y **antes** de que el coder empiece | Rojo de control de `LIST-3` contra la app **compilada** (comando en P-3) |
| Cierre de cada lote | Búsqueda de seguridad de los datos (comando debajo de esta tabla) |
| Lote 6 (P-10) | `JOURNEY-3` contra la previsualización, primero con su rojo de control (P-10) |
| Cada vez | No correr a la vez las E2E y `npm run test:pg` sobre la base `dev`: los dos grupos borran las sesiones |

**Búsqueda de seguridad de los datos** (lo corre el Manager). Solo puede salir `link-list-support.ts`, sobre la base en memoria (§5.6):
```
git grep -n -i -E "delete from links|truncate|update links|delete\(links\)|update\(links\)" -- web/tests/acceptance/e2e
```

### 2.5 Lo que hace el usuario a mano
| Cuándo | Qué |
|---|---|
| Durante la construcción | Saber que **correr las pruebas de pantalla cierra la sesión que tenga abierta en su portátil** (ya pasa desde VS-002) |
| Lote 6 | Recorrido a mano en la previsualización, en portátil y celular: entrar → acortar → verlo de primero → **Copiar** y pegar → **Abrir** → **Cerrar sesión** → "Atrás". Comprobar lo de F-005 §5.7 y F-006 §5.7, sobre todo que **"Atrás" no muestre los enlaces** en Chrome o Edge: ninguna prueba automática puede confirmarlo |
| Evidencia a mano | No enviar capturas con enlaces reales: la previsualización es copia de producción y el repositorio es público (D-020, C-013). Basta una nota con el resultado de cada punto |

---

## 3. Pasos

> **Convenciones de todos los pasos**
> - **Rojo del tester:** deja en rojo las pruebas de aceptación del lote (commit `test(acceptance)`), escritas **solo** con §5 y §6. En los pasos de pantalla esa E2E es el rojo del coder, que no escribe otra igual.
> - **"Terminado" de cada paso:** poner en verde **sus propias pruebas**. "Todas las E2E del lote en verde" va solo en el cierre del lote.
> - **Datos de las E2E:** las reglas de §5.6 mandan. **Está prohibido vaciar, borrar o cambiar la tabla `links` de la base real en una E2E.**
> - **Dependencias entre lotes:** ninguna prueba afirma que falta algo que un paso posterior agrega (p. ej. "la fila no tiene botones").
> - **Lecciones de todos los pasos con pantalla:** L-020 (caracteres especiales con `String.fromCharCode`), L-021 (contar avisos con `document.querySelectorAll` dentro de `page.evaluate`), L-022 y L-033 (contar peticiones y cerrar con una centinela, sin esperas fijas), L-032 (`click({ force: true })` sobre `aria-disabled`), L-036 y L-040 (capturas sin el mouse encima y con foco de teclado).
> - **Desarrollo contra compilada:** en `next dev`, React monta dos veces, así que **al abrir pueden salir 2 peticiones** del listado. Ninguna prueba exige "exactamente 1" al abrir. Toda prueba que cuente peticiones `GET /api/links` llama primero a `expectLinkListSettled(page)` (§5.9) y cuenta desde ahí; `networkidle` solo no basta.
> - **Lint:** tras una E2E en rojo, `web/playwright-report/` puede ensuciar `npm run lint` (L-076, L-088): usar `--reporter=dot`.

### P-1 — Entregar una página de enlaces
- **Feature y casos:** F-005 · TC-110, TC-111, TC-112, TC-115, TC-118, TC-119, TC-128, TC-130.
- **Capa:** lógica + servidor.
- **Archivos:**
  - Crear `web/src/server/links/list-links.ts` → `PAGE_SIZE`, `parsePage`, `listLinks` (§5.1). **Mutación: sí.**
  - Crear `web/src/server/links/list-links-handler.ts` → `listLinksHandler` (§5.1, §5.2). **Mutación: sí.**
  - Modificar `web/src/app/api/links/route.ts`: agregar `GET`, con el mismo `try/catch` que `POST` (sin `DATABASE_URL` → 500). **Es la misma dirección de hoy: no se agrega ninguna.**
  - Pruebas del coder: crear `web/src/server/links/list-links.test.ts` y `list-links-handler.test.ts`; agregar un caso a `web/src/app/api/links/route.test.ts`.
- **Prueba que va primero:**
  - **Coder:** `list-links.test.ts`: 21 enlaces activos dan 10, 10 y 1, del más reciente al más antiguo. **Rojo:** el módulo no existe; después, con la función vacía, falla por la cantidad (0 en vez de 10).
  - **Tester:** `web/tests/acceptance/integration/list-links.test.ts` (TC-110, 111, 112, 115, 118, 119 y 128 contra `listLinksHandler`) y `web/tests/acceptance/e2e/list-links-access.spec.ts` (con `request`: TC-128 "pedir el panel" y TC-130). **Rojo:** la primera, por módulo inexistente (revisar cada aserción como pide su autorrevisión, punto 7); la segunda, porque hoy `GET /api/links` responde **405**. La parte "pedir el panel sin sesión" de TC-128 ya pasa hoy: protege lo de VS-002 y se justifica así.
- **Empate (CA-46):** orden `created_at DESC, id DESC`. `id` ya existe y crece con cada enlace guardado, así que "el que se guardó de último" es el de `id` mayor. **No hace falta cambiar tablas ni índices.**
- **Concurrencia:** no hay reglas de "máximo N" ni de "uno a la vez". Contar y leer son dos consultas; si se crea un enlace en medio, la página puede quedar atrasada hasta recargar (borde aceptado, `VS-003.md` §7.2).
- **Condiciones defensivas:** falla de la base → 500: alcanzable, **lleva prueba** (base de pruebas cerrada). Número enorme: alcanzable, TC-118; nunca llega a la base como desplazamiento, porque primero se compara con la cantidad de páginas.
- **Lecciones:** L-034 (comparar con el valor exacto), L-041 (el coder corre la E2E **antes** de tocar `route.ts` y anota el rojo), L-059, L-064 y L-069 (una base por `beforeAll`), L-090 (datos guardados **en desorden**, para que el orden por `id` solo no pase TC-110).
- **Reglas de carpeta o configuración:** `reserved-paths.test.ts` mira el primer nivel de `src/app` y `public/`: no cambia. ESLint: complejidad máxima 10 (DT-009).
- **Terminado:** pruebas del coder y del tester de este paso en verde.

### P-2 — Fecha en hora de Bogotá
- **Feature y casos:** F-005 · TC-116.
- **Capa:** lógica (regla del dominio).
- **Archivos:** crear `web/src/ui/format-date.ts` → `formatDate` (§5.1), la **única** función de fechas de la app (`design-system.md` §6), y `web/src/ui/format-date.test.ts`. **Mutación: sí.**
- **Prueba que va primero:**
  - **Coder:** `format-date.test.ts`: `2027-01-01T04:30:00Z` (31/12/2026, 11:30 p. m. en Bogotá) da `31/12/2026`. **Rojo:** el módulo no existe; después, con una función que use UTC, da `01/01/2027`.
  - **Tester:** `web/tests/acceptance/integration/link-date.test.ts`, con los 4 casos exactos de TC-116. **Rojo:** la función no existe.
- **Lecciones:** L-034. Fechas fijas escritas en la prueba, nunca "hoy".
- **Reglas de carpeta o configuración:** vive en `ui/` porque solo la usa la pantalla; no importa nada del servidor.
- **Terminado:** las dos pruebas en verde, también con la máquina en otra zona horaria (la función fija `America/Bogota`).

### P-3 — Ver los enlaces en el panel
- **Feature y casos:** F-005 · TC-114, TC-117, TC-131 (al abrir); base de TC-109 (se completa en P-7). Pruebas sin TC: `LIST-1`, `LIST-2`, `LIST-3` y `LIST-4`.
- **Capa:** pantalla.
- **Archivos:**
  - Crear `web/src/ui/AdminPanel.tsx` (`"use client"`): pide los enlaces y guarda el estado del listado; pinta `ShortenForm` y, debajo, `LinkList`. **Mutación: no** (pantalla, la vigila la E2E).
  - Crear `web/src/ui/LinkList.tsx`: la sección "Mis enlaces" con sus estados y las filas (descripción, dirección corta, dirección larga y fecha).
  - Modificar `web/src/app/admin/page.tsx`: usa `AdminPanel` en vez de `ShortenForm` y exporta `dynamic = "force-dynamic"`, para que la página responda con `no-store` (§5.2).
  - Modificar `web/src/ui/texts.ts` (§6) y `web/public/styles.css` (clases de la maqueta `mockup-a.html`, bloque "NUEVO VS-003": `.link-section`, `.link-list-head`, `.section-title`, `.page-position`, `.link-list`, `.link-list-empty`, `.link-row`, `.link-description`, `.link-short-url`, `.link-long-url`, `.link-date`, `.link-foot` y su regla de celular). **La opción B y `width-content-wide` no se construyen.**
- **Prueba que va primero (tester):** `web/tests/acceptance/e2e/link-list.spec.ts`, con su apoyo `link-list-support.ts` (§5.6):
  - `LIST-1`: 3 enlaces, uno con la descripción `<b>Año</b> & "ñ"` y otro con dos espacios seguidos: 3 filas con cada texto exacto, la fecha y "Página 1 de 1". Anota las peticiones **desde antes** de abrir `/admin` y comprueba que todo `GET` al listado fue a `/api/links?page=1`, nunca sin `?` (§5.9, cruce 2).
  - TC-114 (0 enlaces), TC-117 (navegador en `Asia/Tokyo`) y TC-131 al abrir (500 y petición cortada).
  - `LIST-2`: descripción de 150 y dirección de 2048 sin espacios, a 1366 y 320 px: la página no se ensancha y el texto queda **dentro de su tarjeta** (L-054).
  - `LIST-3`: `GET /admin` con sesión lleva `no-store` en `Cache-Control`.
  - `LIST-4`: si el listado responde 401 al abrir, se ve la pantalla de entrada.
  - **Rojo esperado:** el panel de hoy no tiene `link-list-section`. `LIST-3` puede pasar en `next dev`, que pone sus propios encabezados: su rojo es **contra la app compilada antes de este paso**, donde la página es estática (`s-maxage`). Lo corre el Manager (PowerShell, desde `web/`, en el commit `test(acceptance)` del lote 2): `npm run build`; `$env:CI="true"; npx playwright test link-list.spec.ts -g "LIST-3"`; `Remove-Item Env:CI`.
- **Pruebas existentes que cambian aquí (tester, en el mismo commit `test(acceptance)` del lote 2):** las capturas del panel pasan a usar enlaces inventados, y la comprobación de Enter en "Dirección larga" empieza a contar cuando el listado ya respondió (§5.9). Las 4 pruebas de Enter de `shorten-form.spec.ts` quedan en **rojo** hasta que el coder termine este paso, porque todavía no hay listado que esperar.
- **Lecciones:** L-021, L-031, L-035 (150 y 2048 calculados, con guarda), L-039 (falla real: el manejador con una base cerrada), L-054, L-075 (leer siempre el cuerpo de la respuesta), L-090.
- **Reglas de carpeta o configuración:** la regla de React contra cambiar estado de forma directa dentro de un efecto: el estado inicial ya es "cargando" y solo cambia cuando llega la respuesta. `expectOnlyTwoTextFields` exige solo dos campos en el panel: el listado no agrega ninguno.
- **Terminado:** las pruebas del paso y la regresión del formulario (`shorten-form.spec.ts`, `shorten.spec.ts`) en verde.

### P-4 — Pasar de página
- **Feature y casos:** F-005 · TC-113, TC-120, TC-129, TC-131 (al pasar de página).
- **Capa:** pantalla.
- **Archivos:** modificar `web/src/ui/AdminPanel.tsx` (pedir otra página, dirección e historial, §5.4), `web/src/ui/LinkList.tsx` (`Pager` y estado "Cargando…"), `web/src/ui/texts.ts` y `web/public/styles.css` (`.btn-secondary`, `.pager`, `.pager-next` y su regla de celular).
- **Prueba que va primero (tester):** `web/tests/acceptance/e2e/link-list-paging.spec.ts`:
  - TC-113 con 21 enlaces; TC-120 con 11.
  - TC-120 también comprueba que **pasar de página y "Atrás" no piden otra vez el documento** y que lo escrito en el formulario sigue; y lo mismo con texto escrito **después** de recargar en la página 2.
  - TC-129 con la sesión vencida de verdad (§5.6).
  - TC-131 al pasar a la página 2, y recargar después pide la página 2 (QD-3).
  - Transición "Cargando" con la respuesta retenida: rueda, mismas filas, y un segundo clic no pide otra página.
  - **Rojo esperado:** con más de 10 enlaces no existe `next-page`.
- **Lecciones:** L-022, L-032, L-033, L-040 (llegar con el teclado para ver el anillo del título).
- **Condiciones defensivas:** respuesta atrasada que llega después de otra más nueva: alcanzable ("Atrás" mientras carga), **lleva prueba**; gana la última pedida.
- **Reglas de carpeta o configuración:** los controles son `<a>` normales, **no** `<Link>` de Next.js, que carga por adelantado y navega por su cuenta.
- **Terminado:** las pruebas del paso en verde.

### P-5 — El enlace nuevo aparece en el listado
- **Feature y casos:** F-005 · TC-124, TC-125, TC-126, TC-127, TC-132.
- **Capa:** pantalla.
- **Archivos:** modificar `web/src/ui/ShortenForm.tsx` (recibe `onCreated` y lo llama solo tras un 201) y `web/src/ui/AdminPanel.tsx` (al crear, muestra la página 1, §5.4).
- **Prueba que va primero (tester):** `web/tests/acceptance/e2e/link-list-create.spec.ts`: los 5 casos, más `LIST-5`: con la página 2 retenida se acorta un enlace y, al liberarla, el listado sigue en la página 1 con el nuevo de primero. TC-124 comprueba también que la petición tras el 201 va a `/api/links?page=1` (§5.9, cruce 2). **Rojo esperado:** tras el 201 la primera fila sigue siendo la de antes.
  - TC-127 ya pasa antes de este paso (hoy nada cambia el listado): se justifica como protección. Su prueba de valor es un daño a propósito: refrescar también tras un error.
  - **TC-132:** la prueba intercepta el `POST`, lo manda al servidor real con `route.fetch()` y **no entrega la respuesta**. Así el enlace queda guardado mientras la pantalla dice "Acortando…"; después recarga. También pasa antes de este paso (lo logra P-3): se justifica igual.
- **Decisión sobre lo escrito:** este paso no reescribe ningún campo; los campos se vacían tras el 201 como hoy. Deshacer, rehacer y la selección no cambian.
- **Lecciones:** L-022, L-033, L-090 y L-100 ("lanzado de último" no es "llegó de último": el orden se fija reteniendo respuestas).
- **Terminado:** las pruebas del paso y `shorten.spec.ts` en verde (el foco sigue en **Copiar** del resultado).

### P-6 — Copiar desde el listado
- **Feature y casos:** F-005 · TC-121.
- **Capa:** pantalla.
- **Archivos:**
  - Crear `web/src/ui/CopyStatus.tsx`: el icono ✓, el mensaje de copiado y la función que escribe en el portapapeles, que hoy viven dentro de `ShortUrlResult.tsx`. Así la confirmación vive en **un solo archivo** (§5.1).
  - Modificar `web/src/ui/ShortUrlResult.tsx` (lo importa; **nada cambia en pantalla**), `web/src/ui/LinkList.tsx` (botón **Copiar** y confirmación por fila), `web/src/ui/AdminPanel.tsx` (qué fila está copiada), `web/src/ui/texts.ts` y `web/public/styles.css` (`.link-actions` y su regla de celular).
- **Prueba que va primero (tester):** en `web/tests/acceptance/e2e/link-list-actions.spec.ts`, TC-121 más sus variantes: copiar dos veces la misma fila; la confirmación desaparece al pasar de página y al crear un enlace; si el portapapeles falla, nada cambia; la confirmación del resultado y la de una fila se ven a la vez (QD-4). **Rojo esperado:** no existe `copy-link-button` en la fila.
- **Lecciones:** L-020, L-036, L-040.
- **Reglas de carpeta o configuración:** las pruebas de VS-001 exigen **un solo** `copy-button`, `copy-status` y `short-url`: las filas usan identificadores propios (§5.5).
- **Terminado:** TC-121 y sus variantes, y `shorten.spec.ts`, en verde.

### P-7 — Abrir desde el listado
- **Feature y casos:** F-005 · TC-122, TC-123, TC-109 (completo) y TC-133.
- **Capa:** pantalla.
- **Archivos:** modificar `web/src/ui/LinkList.tsx` (enlace **Abrir**) y `web/src/ui/texts.ts`.
- **Prueba que va primero (tester):** en `link-list-actions.spec.ts`:
  - TC-122 y TC-123 con el servidor real. TC-123 exige además **0 peticiones** a la dirección corta antes del clic, también al pasar el mouse y al recorrer con Tab (C-018).
  - TC-109 y TC-133 completos. TC-133 compara la tabla `links` entera antes y después **con una huella (hash)**, para que un fallo no muestre enlaces.
  - **Rojo esperado:** no existe `open-link` en la fila.
- **Lecciones:** L-038 (`context.route` apaga la caché: TC-123 cuenta consultas; que no salga de la caché ya lo vigila TC-056), L-044.
- **Reglas de carpeta o configuración:** `<a>` normal, no `<Link>` (C-018). El destino `https://ejemplo.com/…` lo responde la prueba con `context.route`, que también sirve para la pestaña nueva.
- **Terminado:** las pruebas del paso en verde.

### P-8 — Terminar la sesión en el servidor
- **Feature y casos:** F-006 · TC-135, TC-136, TC-138, TC-142, TC-143, TC-144, TC-145, TC-146.
- **Capa:** servidor (acceso).
- **Archivos:**
  - Modificar `web/src/server/auth/session.ts` → `closeSession` (§5.1). **Mutación: sí.**
  - Modificar `web/src/server/auth/session-cookie.ts` → `buildExpiredSessionCookie`. **Mutación: sí.**
  - Crear `web/src/server/auth/sign-out-handler.ts` → `signOutHandler`. **Mutación: sí.**
  - Crear `web/src/app/api/sign-out/route.ts` → `POST`, con el mismo `try/catch` de `/api/links`.
  - **DT-027 (QP-3):** mover `MIN_SECRET_LENGTH` a `web/src/server/auth/secret-hash.ts` y ajustar los imports de `session.ts`, `request-access-code-handler.ts` y `verify-access-code-handler.ts`. No cambia ningún comportamiento. Esa deuda no arrastra otra.
  - Pruebas del coder: casos nuevos en `session.test.ts` y `session-cookie.test.ts`; crear `sign-out-handler.test.ts` (en `web/src/server/auth/`).
- **Prueba que va primero:**
  - **Coder:** `session.test.ts`: `closeSession` borra solo la fila de ese token; la otra sesión queda idéntica. **Rojo:** la función no existe; con la función vacía, quedan 2 filas en vez de 1.
  - **Tester:** `web/tests/acceptance/integration/sign-out.test.ts` (TC-135, 136, 138, 142, 143 y las respuestas de 145) y `web/tests/acceptance/e2e/sign-out-server.spec.ts` (TC-136 "pedir el panel", TC-144, los encabezados de TC-145 y TC-146). **Rojo:** la de integración, por módulo inexistente (revisar cada aserción); la E2E, porque hoy `POST /api/sign-out` responde **404** y la sesión sigue sirviendo. TC-144 y TC-146 pueden pasar antes del código (no hay ruta que cierre nada): se validan con un daño a propósito, p. ej. mandar el formulario ajeno a una referencia que borre la cookie sin mirar el tipo de contenido.
- **Forma de cerrar (QP-2), ninguna de las dos primeras cambia la base:**
  - **Borrar la fila (recomendada, la de este plan).** Un solo borrado por huella, sin reloj ni condición. En contra: no queda constancia del cierre.
  - **Poner la hora del cierre en `expires_at`.** La app ya rechaza toda sesión con `expires_at` igual o anterior a la hora actual. A favor: la fila queda, y la hora del cierre con ella. En contra: la columna pasa a significar dos cosas (venció o se cerró); la función necesita la hora y solo puede tocar sesiones vigentes, para no mover el vencimiento de una ya vencida; y la fila se queda guardada. Si se elige, en P-8 cambian `closeSession` (recibe `now`), su fila de §5.1 y la prueba del coder (compara `expires_at` en vez de contar filas). Respuestas, pantallas, lotes y TC siguen igual.
  - Una columna propia (`closed_at`) sería lo más claro para guardar el historial, pero exige una migración y nadie pidió ese historial.
- **Por qué otro sitio no puede cerrar la sesión (CA-66), tres barreras:** un formulario ajeno no puede mandar `application/json` → **400**; un enlace usa `GET` → **405**; y la cookie `SameSite=Lax` no viaja en un `POST` ajeno. **El rechazo va antes de tocar la cookie y nunca lleva `Set-Cookie`:** si lo llevara, el navegador del dueño perdería la sesión aunque el servidor la conservara.
- **Concurrencia (T-018, L-091):** cerrar no es "revisar y después actuar": es un solo borrado por huella, y repetirlo no cambia nada. Dos cierres a la vez responden los dos 200. **No** hay regla de "máximo N" ni de "uno a la vez", así que no lleva prueba contra PostgreSQL real.
- **Condiciones defensivas:** secreto ausente o corto → 500: alcanzable por configuración, **lleva prueba**. Base caída → 500 sin `Set-Cookie`: **lleva prueba**.
- **Lecciones:** L-041, L-042 (nunca mostrar el token en un mensaje), L-051, L-055 (probar "sin Content-Type" con `Uint8Array`), L-086 (simular el envío ajeno con un formulario), L-034.
- **Reglas de carpeta o configuración:** la carpeta se llama `sign-out`, con guion, dentro de `api`: no tiene forma de código corto (C-003). **No** usar `logout` ni `signin` (6 letras).
- **Terminado:** las pruebas del paso y la regresión de acceso (`session-access.test.ts`, `session-access.spec.ts`) en verde.

### P-9 — Botón "Cerrar sesión"
- **Feature y casos:** F-006 · TC-134, TC-137, TC-139, TC-140, TC-141. Prueba sin TC: `EXIT-1`.
- **Capa:** pantalla.
- **Archivos:**
  - Crear `web/src/ui/AdminShell.tsx` (`"use client"`): cabecera con **Cerrar sesión**, aviso de falla arriba del título y, dentro de `<main>`, el contenido que recibe.
  - Modificar `web/src/ui/AppHeader.tsx` (`action` opcional; sin ella, igual que hoy), `web/src/app/admin/page.tsx` (usa `AdminShell`), `web/src/ui/texts.ts` y `web/public/styles.css` (`.header-action`).
- **Prueba que va primero (tester):** `web/tests/acceptance/e2e/sign-out.spec.ts`: los 5 casos; "Cerrando…" con la respuesta retenida (una sola petición con clic, Enter y barra espaciadora); la cabecera mide lo mismo que la de `/login` al mismo ancho (tolerancia 1 px) a 1366 y 320; `/login` y `/` no tienen el botón.
  - `EXIT-1`: al disparar a mano un evento `pageshow` con `persisted: true`, el panel se recarga; con `false`, no. Es la única forma automática de cubrir la memoria de "Atrás" (§2.2).
  - **Rojo esperado:** no existe `sign-out-button`; en `EXIT-1`, no sale ninguna petición del documento.
- **Lecciones:** L-022, L-032, L-033, L-036, L-040, L-042, L-044.
- **Reglas de carpeta o configuración:** `capture-support.ts` deja el mouse en (ancho − 2, 2): no toca el botón, que queda a 24 px del borde (16 en celular) y al menos 4 px abajo.
- **Terminado:** las pruebas del paso en verde.

### P-10 — Prueba de punta a punta publicada
- **Feature y casos:** F-005, F-006 · `JOURNEY-3` (CA-45, CA-53, CA-54, CA-55, CA-60 y CA-62 en el entorno publicado).
- **Capa:** prueba de punta a punta. **0 líneas de la app.**
- **Archivos (tester):** modificar `web/tests/acceptance/e2e/published-journey-checks.ts` y `published-journey.spec.ts`: `JOURNEY-3` **reemplaza** a `JOURNEY-2` y conserva sus comprobaciones (entrada, código, cookie, redirección sin sesión). Agrega:
  1. Tras acortar, la primera fila es el enlace creado.
  2. **Copiar** en esa fila deja su dirección corta en el portapapeles.
  3. **Abrir** llega a la dirección larga en otra pestaña.
  4. **Cerrar sesión** lleva a la entrada. La comprobación "en todo el recorrido no se pide usuario y clave" (ningún 401) se hace **antes** de este punto.
  5. "Atrás" muestra la entrada y ningún enlace.
- **Prueba que va primero:** la propia `JOURNEY-3`. **Rojo de control** (lo corre el Manager, en PowerShell, con un **espacio** en la clave, L-095): `$env:BASE_URL="<dirección de la previsualización>"; $env:RESEND_READ_API_KEY=" "; npx playwright test published-journey.spec.ts` → falla con `RESEND_READ_API_KEY_MISSING`. Después, con la clave real puesta en la terminal sin mostrarla, la misma orden en verde (envía 1 correo).
- **Lecciones:** L-042, L-044, L-058, L-095.
- **Reglas de carpeta o configuración:** contra `BASE_URL` **no** se toca ninguna base ni se guardan capturas, video ni trazas: la pantalla muestra enlaces reales del dueño (D-020). Los mensajes de fallo no muestran otras filas, solo la primera.
- **Terminado:** `JOURNEY-3` en verde en local, en la CI y contra la previsualización, con su rojo de control anotado; nota del recorrido a mano en `evidence/`.

---

## 4. Lotes

| Lote | Pasos | Estimación | Cierre |
|---|---|---|---|
| **1** | P-1, P-2 | **Estimación: ~115 líneas** · referencia: `verify-access-code-handler.ts` y su lógica (lote 7 de VS-002, 112 reales). Aquí: `list-links.ts` ~45, manejador ~40, `route.ts` ~12, `format-date.ts` ~18 | Integración de P-1 y P-2, y `list-links-access.spec.ts`, en verde |
| **2** | P-3 | **Estimación: ~175 líneas** · referencia: `LoginScreen` (lote 6 de VS-002, 100) y `ShortUrlResult.tsx` (81). Aquí: `AdminPanel` ~45, `LinkList` ~45, estilos ~22, textos ~8 = ~120, más 50 % (L-031) | `link-list.spec.ts` en verde; capturas |
| **3** | P-4, P-5 | **Estimación: ~150 líneas** · referencia: el envío de `ShortenForm.tsx` (145 el archivo). Aquí: historial y peticiones ~45, `Pager` ~35, estilos y textos ~15, P-5 ~15 = ~110, más ~35 % | `link-list-paging.spec.ts` y `link-list-create.spec.ts` en verde; capturas |
| **4** | P-6, P-7 | **Estimación: ~90 líneas** · referencia: `ShortUrlResult.tsx` (81; parte se mueve). Aquí: `CopyStatus` ~40, fila ~35, estado ~8, estilos y textos ~7 | `link-list-actions.spec.ts` en verde; capturas de los 12 estados |
| **5** | P-8 | **Estimación: ~85 líneas** · referencia: `verify-access-code-handler.ts` con su ruta. Aquí: manejador ~40, `closeSession` ~15, cookie ~8, ruta ~15, DT-027 ~5 | Integración y `sign-out-server.spec.ts` en verde |
| **6** | P-9, P-10 | **Estimación: ~105 líneas** · referencia: el botón con rueda de `LoginScreen` (lote 8 de VS-002, pantalla + acceso, 193). Aquí: `AdminShell` ~60, `AppHeader`, página, estilos y textos ~15, recarga con `pageshow` ~8 = ~83, más 25 %. P-10: 0 | `sign-out.spec.ts` y `JOURNEY-3` en verde; suite completa en la CI; capturas; recorrido a mano |

- **Código de la app** = `web/src/` sin los `*.test.ts`, más `web/public/styles.css` (D-008).
- **Al cerrar cada lote** (coder): `npm run lint` → `npm run typecheck` → `npx vitest run --project unit` → `npx playwright test <archivos del lote>`. La suite completa la corre la CI.
- **Lote 2, el más cercano al límite:** si al construir pasa de 200, el coder avisa; el paso no se parte sin aprobación.
- **Al cerrar la slice:** el Manager compara cada estimación con `git diff --shortstat`.

### 4.1 Piloto: ¿puede el tester preparar el lote N+1 mientras el coder construye el N?
| Preparar | Mientras se construye | ¿Se puede? | Por qué |
|---|---|---|---|
| Lote 2 | 1 | **No** | Su apoyo (§5.6) importa `listLinksHandler`, que nace en el lote 1 |
| Lote 3 | 2 | **No** | Su rojo necesita ver las filas, que nacen en el lote 2 |
| Lote 4 | 3 | **Sí** | Solo necesita las filas del lote 2; el rojo es "no hay botones". Las variantes que pasan de página se confirman al terminar el lote 3 |
| Lote 5 | 4 | **Sí** | Es solo servidor; no usa nada del lote 4 |
| Lote 6 (P-9) | 5 | **Sí, con cuidado** | El rojo es "no hay botón". Su corrida con una referencia espera la ruta del lote 5 |
| Lote 6 (P-10) | 5 | **No** | El recorrido necesita el botón de P-9 |

Es solo información: usar el piloto lo decide el usuario. Cada lote tiene sus propios archivos de prueba, así que no se pisan.

---

## 5. Interfaces públicas (contrato)

> El coder respeta estos nombres exactos. El tester escribe sus pruebas **solo** con esta sección y §6. Rutas relativas a `web/`; `@/` apunta a `web/src/`. Lo de VS-001 y VS-002 que no se nombra aquí sigue igual.

### 5.1 Funciones
| Archivo · función | Parámetros | Resultado | Errores |
|---|---|---|---|
| `src/server/links/list-links.ts` · `PAGE_SIZE` | — | `10` (A-004) | — |
| `list-links.ts` · `parsePage(values)` | `values: string[]` (todos los valores de `page` en la dirección) | El número, si hay **exactamente uno** y cumple `/^[1-9][0-9]*$/`; en otro caso, `1` | Nunca lanza |
| `list-links.ts` · `listLinks(db, page)` | `db: Db`; `page: number` (entero ≥ 1) | `Promise<{ links: { shortCode: string; longUrl: string; description: string; createdAt: Date }[]; page: number; pageCount: number }>`. Solo `isActive`; orden `createdAt` descendente y, si empatan, `id` descendente; `pageCount` = activos ÷ 10 hacia arriba (0 si no hay). Si `page > pageCount`, entrega la página 1 | Se propagan |
| `src/server/links/list-links-handler.ts` · `listLinksHandler(request, deps)` | `request: Request`; `deps: { db: Db; hashSecret: string \| undefined; now?: () => Date }` | `Promise<Response>` según §5.2 | Nunca lanza |
| `src/ui/format-date.ts` · `formatDate(instant)` | `instant: Date` | `DD/MM/AAAA` del calendario de `America/Bogota`, con día y mes de dos cifras, sin importar la zona de la máquina | — |
| `src/server/auth/session.ts` · `closeSession(db, token, deps)` | `db: Db`; `token: string`; `deps: { hashSecret: string }` | `Promise<void>`: borra la fila de `sessions` con esa huella, vencida o no. Si no hay ninguna, no hace nada | Se propagan |
| `src/server/auth/session-cookie.ts` · `buildExpiredSessionCookie(options)` | `options: { secure: boolean }` | `string` exacta: `shortapp_session=; Path=/; Max-Age=0; HttpOnly; SameSite=Lax`, más `; Secure` al final si `secure` | — |
| `src/server/auth/sign-out-handler.ts` · `signOutHandler(request, deps)` | `request: Request`; `deps: { db: Db; hashSecret: string \| undefined }` | `Promise<Response>` según §5.3 | Nunca lanza |
| `src/server/auth/secret-hash.ts` · `MIN_SECRET_LENGTH` (DT-027) | — | `32` | — |

**Piezas de pantalla** (para el coder; el tester las ve solo por la pantalla): `ShortenForm({ onCreated })`, con `onCreated: () => void`; `AppHeader({ section, action })`, con `action?: ReactNode`; `AdminShell({ children })`; `CopyStatus.tsx` exporta `CheckIcon`, `CopyStatus({ copied, testId })` y `copyText(text): Promise<boolean>`.

### 5.2 `GET /api/links` y `GET /admin`
**`GET /api/links?page=N`.** No lee cuerpo: el tipo de contenido de la petición **no importa** y no cambia la respuesta. Otros parámetros se ignoran. **Orden:** sesión → número de página → consulta. Respuestas JSON con `Cache-Control: no-store`, **sin** `Set-Cookie`, **sin** `WWW-Authenticate` y **sin** encabezados que den permiso a otros sitios (CORS).

| Caso | Código | Cuerpo exacto |
|---|---|---|
| Con enlaces activos | 200 | `{"links":[{"shortCode":"aB3xY9","shortUrl":"<origen de la petición>/aB3xY9","longUrl":"…","description":"…","createdAt":"2026-12-14T15:00:00.000Z"}],"page":1,"pageCount":3}`: de 1 a 10 enlaces, con **solo** esos 5 campos; `createdAt` en UTC |
| Sin enlaces activos | 200 | `{"links":[],"page":1,"pageCount":0}` |
| Página inválida o que no existe (CA-51), o sin `page` | 200 | La página 1 |
| Sin cookie, token inventado, sesión vencida o cerrada, secreto ausente o corto | 401 | `{"error":"UNAUTHORIZED"}`, el mismo de `POST /api/links` |
| La base falla o falta `DATABASE_URL` | 500 | `{"error":"INTERNAL_ERROR"}` |

`page` se lee ya decodificado: `%202`, `2%20`, `%2B2`, `2%E2%80%8B` (espacio de ancho cero) y `%EF%BC%92` (`２`) son inválidos.

**`POST /api/links`:** sin cambios.

**`GET /admin`:** con sesión, **200** con `Cache-Control` que **contiene** `no-store`; sin sesión, el 307 a `/login` de VS-002. La página **nunca** trae descripciones, direcciones largas ni códigos: llegan solo por `GET /api/links`. `/admin?page=<lo que sea>` responde igual.

**Encabezados:** toda respuesta de la app lleva los 4 de D-026 (`X-Frame-Options: DENY` · `Content-Security-Policy: frame-ancestors 'none'` · `X-Content-Type-Options: nosniff` · `Referrer-Policy: strict-origin-when-cross-origin`). Los pone `next.config.ts`: **no** aparecen al llamar al manejador directamente; se comprueban con `request` de Playwright.

### 5.3 `POST /api/sign-out`
Acepta **solo** `Content-Type: application/json` (se compara lo de antes del primer `;`, sin espacios y sin distinguir mayúsculas). El cuerpo es cualquier JSON válido y su contenido se ignora; la pantalla manda `{}`. **Orden:** configuración → cuerpo → cierre. Respuestas JSON con `Cache-Control: no-store`.

| Caso | Código | Cuerpo exacto | `Set-Cookie` y efecto |
|---|---|---|---|
| `AUTH_HASH_SECRET` falta o tiene menos de 32 caracteres | 500 | `{"error":"INTERNAL_ERROR"}` | Sin `Set-Cookie`; nada cambia |
| Sin `Content-Type`, otro tipo, o cuerpo que no es JSON | 400 | `{"error":"INVALID_BODY"}` | **Sin `Set-Cookie`; la sesión sigue vigente** |
| Sesión vigente | 200 | `{"status":"SIGNED_OUT"}` | `buildExpiredSessionCookie({ secure })`, con `secure` = la petición llegó por `https`; se borra **solo** esa sesión |
| Sin cookie, token inventado, sesión vencida o ya cerrada (CA-64) | 200 | `{"status":"SIGNED_OUT"}` | La misma respuesta, byte a byte; las demás sesiones no cambian |
| La base falla o falta `DATABASE_URL` | 500 | `{"error":"INTERNAL_ERROR"}` | Sin `Set-Cookie` |
| `GET` (un enlace) | 405 | Lo pone Next.js: no se fija el texto, y no trae datos de enlaces ni de sesión | Sin `Set-Cookie`; la sesión sigue vigente |

Todas llevan los 4 encabezados de D-026 y ninguno de permiso a otros sitios. `GET /{shortCode}` no cambia (CA-67).

### 5.4 Comportamiento del listado
1. **Al abrir o recargar:** en cuanto se monta el panel, sin temporizador ni reintentos, pide `/api/links` con lo que haya después de `?` en la dirección, tal cual (el servidor decide si el número vale). **Si no hay nada después de `?`, pide `/api/links?page=1`: el navegador nunca pide el listado sin `?`** (§5.9, cruce 2). Mientras llega se ve `link-list-loading` (QP-1). El foco sigue en "Dirección larga".
2. **Respuesta 200** → filas o mensaje de vacío. **401** → `window.location.assign("/login")`, sin mensaje. **Cualquier otra respuesta, un cuerpo que no es JSON o un fallo de red** → `link-list-error-alert`.
3. **Anterior / Siguiente** (clic o Enter): una sola petición a `/api/links?page=N`. Mientras llega: estado 6 de F-005.
   - **200 o falla:** `history.pushState` a `/admin?page=N`, desaparece la confirmación de copiado y el foco va al título "Mis enlaces", que queda a la vista. Por eso, recargar tras una falla pide la página que falló (QD-3).
   - **401:** va a `/login` sin cambiar antes la dirección.
   - Con Ctrl, Mayús, Alt, Cmd o el botón del medio, el navegador hace lo suyo (otra pestaña).
4. **"Atrás" y "Adelante"** entre páginas del listado: pide la página que diga la dirección (`/admin` sin número es la 1) y, cuando llega, cambia las filas y desaparece la confirmación de copiado. No muestra "Cargando…"; si un control lo mostraba, vuelve a lo normal. No recarga el documento ni mueve el foco, y lo escrito en el formulario sigue. Si falla o da 401, como en el punto 2.
5. **Crear un enlace (201):** el resultado aparece de inmediato; la dirección pasa a `/admin` con `history.replaceState`; desaparece la confirmación de copiado del listado; se pide `/api/links?page=1`. El listado no muestra "Cargando…" ni mueve el foco. Si esa petición falla, se ve el aviso del estado 7 debajo del resultado.
6. **Gana la última petición:** una respuesta atrasada se descarta. Si se crea un enlace mientras carga la página 2, queda la página 1.
7. **Error de campo, repetida o error general:** el listado no cambia ni pide nada.
8. **Copiar en una fila:** escribe en el portapapeles la `shortUrl` exacta. Si se logra, la confirmación queda solo en esa fila; si falla, nada cambia.
9. **Con tiempo:** ningún mensaje desaparece solo y el navegador no corta la espera por su cuenta (igual que hoy al acortar).

### 5.5 Identificadores de prueba y atributos
| Elemento | `data-testid` | Atributos y reglas |
|---|---|---|
| Sección | `link-list-section` | `<section>` con `aria-labelledby` = el `id` del título. Siempre existe, al final de `<main>` |
| Título | `link-list-title` | `h2`, `tabindex="-1"`; `aria-describedby` = el `id` de la posición, solo si la posición existe |
| Posición | `page-position` | Solo con enlaces |
| Cargando al abrir | `link-list-loading` | Tarjeta con `Cargando…`; sin filas, sin posición y sin Pager |
| Lista | `link-list` | `<ul>`, `aria-labelledby` = título; `aria-busy="true"` solo en el estado 6 |
| Fila | `link-row` | `<li>`, de 0 a 10 |
| Descripción | `link-description` | `h3`, `white-space: pre-wrap`; `textContent` = la descripción guardada |
| Dirección corta | `link-short-url` | Texto, no enlace; `id` único por fila |
| Dirección larga | `link-long-url` | Texto, no enlace; completa |
| Fecha | `link-created-on` | `Creado el DD/MM/AAAA` |
| Abrir (P-7) | `open-link` | `<a>` con `href` = `shortUrl`, `target="_blank"`, `rel="noopener"`, `aria-label` (§6), `aria-describedby` = el `id` de la dirección corta de su fila |
| Copiar (P-6) | `copy-link-button` | `<button type="button">`, `aria-label` (§6), el mismo `aria-describedby` |
| Confirmación (P-6) | `copy-link-status` | `role="status"` en **cada** fila, vacío y sin ocupar espacio hasta copiar |
| Vacío | `link-list-empty` | Dentro de una tarjeta; sin `link-list`, posición ni Pager |
| Aviso de falla | `link-list-error-alert` | `Alert` `danger`, `role="alert"`; sin `link-list`, vacío, posición ni Pager |
| Pager (P-4) | `pager` | `<nav>` con `aria-label` (§6). No existe con una sola página |
| Anterior / Siguiente | `previous-page` / `next-page` | `<a href="/admin?page=N">` con `aria-label` (§6). El que no aplica **no existe** |
| … mientras carga | los mismos | El pulsado: rueda `aria-hidden`, `Cargando…`, **sin** `aria-label`, `aria-busy="true"` y `aria-disabled="true"`. El otro, si existe: conserva su texto, con `aria-disabled="true"` |
| Cerrar sesión (P-9) | `sign-out-button` | `<button type="button">` en la cabecera, antes de "Dirección larga" con Tab. Cerrando: rueda `aria-hidden`, `Cerrando…`, `aria-busy="true"`, `aria-disabled="true"`, **sin** `disabled` |
| No se pudo cerrar (P-9) | `sign-out-error-alert` | `Alert` `danger`, `role="alert"`, primer elemento de `<main>`, arriba del `h1` |

`short-url`, `copy-button` y `copy-status` siguen siendo **solo** del resultado "Enlace creado".

**Aspecto:** los valores son los del bloque "NUEVO VS-003" de `_project/design/F-005/mockup-a.html` (sin "Solo opción B") y `.header-action` de `_project/design/F-006/mockup.html`. Las reglas de celular van con `@media (max-width: 639px)`. "Cargando al abrir" usa la misma tarjeta y la misma letra que el mensaje de vacío.

**Comportamiento de "Cerrar sesión":** al pulsar (clic, Enter o barra espaciadora) desaparece el aviso anterior y sale **una sola** petición `POST /api/sign-out` con `{}`; otro clic no manda otra. **200** → `window.location.assign("/login")`, y el botón sigue en "Cerrando…" hasta que cambia la página. **Cualquier otra respuesta o fallo de red** → `sign-out-error-alert`, el botón vuelve a "Cerrar sesión" y el foco queda en él. El aviso no se quita al acortar ni al pasar de página. Si el navegador restaura el panel desde su memoria (`pageshow` con `persisted: true`), la página se recarga y el servidor decide.

### 5.6 Datos y sesiones en las E2E
**Regla principal.** Hay dos funciones llamadas `withDb`:
- La de `tests/acceptance/integration/create-link-support.ts` usa una base **en memoria**: puede vaciar `links`.
- La de `tests/acceptance/e2e/access-support.ts`, igual que `e2eDb()`, usa la base **real** de las E2E (`dev` en el portátil).

**En una E2E está prohibido** borrar, vaciar o cambiar filas de `links` en la base real, o insertar ahí enlaces con fecha futura (quedarían de primeros para siempre). Contra `BASE_URL` no se toca nada.

**Cantidades exactas (0, 1, 3, 10, 11, 21): base en memoria.** El apoyo `tests/acceptance/e2e/link-list-support.ts` (nuevo, del tester, único lugar de estas ayudas):
1. Crea con `createTestDb()` una base en memoria, una por archivo en `beforeAll`, y vacía **esa** antes de cada caso.
2. Guarda en ella enlaces **inventados** (`https://ejemplo.com/…`) con el `createdAt` que pida el caso.
3. Entra al panel con una sesión real (`createTestSession` y `putSessionCookie`, para que el servidor abra `/admin`) e inserta también la huella de ese token (`expectedHash`) en la base en memoria. Si la prueba entra con `openPanel` u `openReadyPanel`, que crean su propia sesión, el apoyo toma el token de la cookie al atender la primera petición y guarda ahí su huella.
4. Con `context.route` para la ruta exacta `/api/links` (con `?`, el `GET`; sin `?`, el `POST`), responde con los manejadores **reales** `listLinksHandler` y `createLinkHandler` sobre la base en memoria. El encabezado `Cookie` se arma con `context.cookies()`: el que entrega `route.request().headers()` no lo trae.
5. Deja retener o hacer fallar **solo** las peticiones `GET`. La falla sale del manejador real con otra base en memoria **cerrada** (L-039) → 500; la variante "sin conexión" corta la petición.

Ya hay un precedente de `createTestDb()` y un manejador real dentro de Playwright: `duplicate-open.captures.spec.ts`.

| Casos | Base |
|---|---|
| `LIST-1`, `LIST-2`, `LIST-4` (el 401 sale de no guardar la huella de la sesión en la base en memoria), `LIST-5`, TC-109, 113, 114, 117, 120, 121, 124, 125, 126, 127, 131, 134, 140 y **todas las capturas del panel** | En memoria para los enlaces; la sesión y el cierre, reales |
| TC-122, 123, 129, 132, 133, 137, 139, 141, `LIST-3`, `EXIT-1` y `JOURNEY-3` local | Servidor y base reales, **solo agregando** enlaces inventados con la hora actual: TC-122 y TC-133, 11 cada uno (así la primera fila de la página 2 es suya); TC-129 y TC-137, solo los que falten para 11 activos; TC-123 y TC-139, 1; los demás, ninguno aparte de los que crea la propia prueba |
| TC-128 (panel), 130, 136 (panel), 144, 145 (encabezados) y 146 | Servidor y base reales con `request`; si necesitan un enlace, agregan 1 |

En TC-129 y TC-137 la cantidad total es "11 o más", porque la base real ya tiene enlaces: lo que se prueba es la sesión, no la cantidad.

**Sesión vencida (TC-129, TC-141):** ayuda nueva en `session-support.ts`, `expireTestSession(token)`: cambia el `expires_at` de **esa** fila de `sessions` a una hora pasada, con el panel ya abierto. La cookie no se toca. **Sesión cerrada en otra pestaña (TC-137):** el botón real.

**Otro sitio (TC-144):** entrar con `signInThroughApp` (cookie con los atributos reales) y servir con `page.route` una página de `https://sitio-ajeno.example/`, con un formulario `text/plain` en una corrida, `application/x-www-form-urlencoded` en otra, y un enlace en la tercera.

**Corren con Playwright aunque la feature diga "Integración"**, porque lo prueba el servidor real: TC-130, TC-146, los encabezados de TC-145 y la parte "pedir el panel" de TC-128 y TC-136.

### 5.7 Configuración
No cambian `playwright.config.ts`, `vitest.config.mts`, `next.config.ts`, `ci.yml` ni `proxy.ts`.

### 5.8 Capturas (D-019): 1366, 1024, 640 y 320 px, claro y oscuro
Las escribe el tester y **las corre el Manager** (§2.4). Siempre con enlaces inventados. Salida: `_project/slices/VS-003/evidence/capturas/lote-N/`.

| Lote | Archivo (en `web/tests/acceptance/e2e/`) | Estados |
|---|---|---|
| 2 | `link-list.captures.spec.ts` (nuevo) | F-005: 1, 5, 7, 11 y "cargando al abrir". Las filas todavía sin botones |
| 3 | El mismo | F-005: 2, 3, 4, 6, 8, 10 y 12 (los tres casos de 12: error de campo, repetida y error general) |
| 4 | El mismo, completo | F-005: **1 a 12**, ya con botones. Es el juego que compara el designer; el 9 es nuevo |
| 5 | — | Sin pantalla |
| 6 | `sign-out.captures.spec.ts` (nuevo) y los cuatro de capturas de §5.9 | F-006: 1 a 4; y el panel de F-001 y F-004 con la cabecera nueva |

El foco de cada captura es el de la tabla de estados. Los estados con foco en un botón o en el título (3, 4, 6, 8, 9 y 10 de F-005; 2 y 3 de F-006) se alcanzan con el teclado (L-040).

### 5.9 Pruebas existentes que cambian a propósito
| Archivo (en `web/tests/acceptance/e2e/`) | Cambio | Paso |
|---|---|---|
| `shorten-form.captures.spec.ts`, `shorten.captures.spec.ts`, `session-access.captures.spec.ts` (solo el estado 8) y `duplicate-open.captures.spec.ts` (solo el estado 10 de F-001, que también muestra el panel) | Usan los enlaces inventados de §5.6: si no, mostrarían los de la base `dev`. La salida de esos estados pasa a `VS-003/evidence/capturas/lote-6/`, para no pisar la evidencia de VS-001 y VS-002 | P-3 (se corren en el lote 6) |
| `shorten-form-checks.ts` | Se agrega la ayuda `expectLinkListSettled(page)`, y `expectEnterOnLongUrlMovesFocus` la llama después de `networkidle` y antes de empezar a contar (cruce 1). El filtro de peticiones prohibidas **no cambia** | P-3 |
| `session-support.ts` | Se agrega `expireTestSession`; lo demás no cambia | P-4 |
| `published-journey-checks.ts`, `published-journey.spec.ts` | `JOURNEY-3` reemplaza a `JOURNEY-2` | P-10 |

**Deben seguir en verde sin tocarlas** (si alguna falla, es un defecto o una pregunta, no un ajuste): el resto de `shorten-form-checks.ts` (solo dos campos, 0 `role="alert"`, foco inicial, medidas), `shorten-checks.ts`, `shorten-duplicate-checks.ts`, `review-round-1-checks.ts` (sin desborde a 320 px), `session-access.spec.ts` (TC-077, TC-093 y TC-100) y `open-link-checks.ts`.

**Cruces con la petición que el panel hace al abrir.** Desde P-3, abrir el panel pide el listado (1 vez; 2 en `next dev`, las dos al montar y antes de cualquier respuesta). Revisadas las pruebas que cuentan, esperan o interceptan peticiones en el panel:

| # | Prueba | ¿Se cruza? | Qué se hace |
|---|---|---|---|
| 1 | `expectEnterOnLongUrlMovesFocus` (`shorten-form-checks.ts`, 222-271): prohíbe **cualquier** petición a `/api/links`, también `GET` | **Sí, a veces.** `openPanel` no espera al listado. La función espera `networkidle` (500 ms sin conexiones) antes de contar, y eso cubre el caso normal: con la petición en curso no hay calma. Pero si React tarda más de 500 ms en arrancar después de la última descarga (equipo cargado, `next dev`), la calma llega **antes** de que salga la petición, y esta cae dentro del conteo | El **tester**, en P-3, agrega la espera de `expectLinkListSettled` antes de contar |
| 2 | `answerNextPost` (`shorten-checks.ts`, 113-128): intercepta `**/api/links` **una sola vez** (`times: 1`) y deja pasar lo que no es `POST` | **Sí, si el listado se pidiera sin `?`:** una petición `GET /api/links` tardía podría gastar ese único uso, y el `POST` llegaría al servidor real | No se toca la prueba. El contrato exige `?` siempre (§5.4, puntos 1 y 5), y el patrón `**/api/links` debe coincidir con la dirección completa, así que no captura `/api/links?page=1` |
| 3 | `holdLinkPosts`, `trackLinkPosts`, `expectPostCount` y los `waitForResponse` de `review-round-1-checks.ts` y `session-access.spec.ts` | No: filtran por `POST` | Nada |
| 4 | `trackChallenges` (TC-077) y `challenges` (`JOURNEY`): anotan todo 401 | No: sin sesión el panel no se monta, y con sesión el listado responde 200 | `JOURNEY-3` comprueba esa lista **antes** de cerrar la sesión |
| 5 | Las que solo esperan `networkidle` en el panel (`openReadyPanel`, TC-077, `JOURNEY`) | No fallan: no cuentan `GET`, y el listado no mueve el foco ni cambia el formulario | Nada |
| 6 | TC-091 y otras que terminan o cambian de página recién abierto el panel | No: la petición se corta al salir. Las pruebas corren de a una (`workers: 1`), así que ninguna borra la sesión de otra a mitad de camino | Nada |

**`expectLinkListSettled(page)`** (nueva, en `shorten-form-checks.ts`, único lugar): espera a que se vea `link-list` **o** `link-list-empty`. Si aparece `link-list-error-alert` o se queda en `link-list-loading`, **falla** con un mensaje que lo dice. Es buena señal porque ese estado solo existe después de la respuesta, y todas las peticiones de apertura salen antes de la primera respuesta.

**Que no se debilite la prueba 1:** sigue prohibiendo todo `GET` o `POST` a `/api/links`, cualquier otro `POST` y toda navegación desde que el listado respondió hasta la centinela; Enter se pulsa dentro de esa ventana. El tester lo demuestra con dos controles contra una referencia: (a) Enter pide el listado → la prueba ajustada **falla**; (b) la petición de apertura sale 1 s después de montar → la versión anterior **falla** y la ajustada **pasa**.

---

## 6. Textos exactos

> Viven en `web/src/ui/texts.ts`, copiados **letra por letra**. **"…"** es **un solo carácter** (U+2026). No hay espacios duros: todos los espacios son normales. `<descripción>` es la guardada, sin cambios. Los iconos son `aria-hidden`.

| Dónde | Texto exacto |
|---|---|
| Título del listado (h2) | `Mis enlaces` |
| Posición | `Página 1 de 3` (cambian los números; sin separador de miles) |
| Fecha de una fila | `Creado el 14/12/2026` |
| Botones de una fila | `Abrir` · `Copiar` |
| Nombre accesible de **Abrir** | `Abrir: <descripción> (pestaña nueva)` |
| Nombre accesible de **Copiar** | `Copiar: <descripción>` |
| Confirmación de copiado (CA-53) | `Dirección corta copiada.` (se **reutiliza** el de F-001, no se copia) |
| Pager | `Anterior` · `Siguiente` |
| Nombres accesibles del Pager | `Página anterior` · `Página siguiente` |
| Nombre accesible del `<nav>` | `Páginas de Mis enlaces` |
| Control pulsado mientras carga; y cargando al abrir (QP-1) | `Cargando…` (U+2026) |
| Vacío (CA-48) | `No hay enlaces para mostrar. Los que acorte aparecerán aquí.` |
| No se pudieron cargar (CA-57) | `No se pudieron cargar los enlaces. Recargue la página para volver a intentarlo.` |
| Cerrar sesión | `Cerrar sesión` |
| Mientras cierra | `Cerrando…` (U+2026) |
| No se pudo cerrar (CA-63) | `No se pudo cerrar la sesión. Revise su conexión e inténtelo de nuevo.` |

El título de la pestaña no cambia: `Acortar un enlace · ShortApp` ("·" es U+00B7).

---

## 7. Trazabilidad

### 7.1 Casos de prueba → pasos
| TC | Paso | TC | Paso | TC | Paso |
|---|---|---|---|---|---|
| TC-109 | P-7 (base P-3, P-6) | TC-122 | P-7 | TC-135 | P-8 |
| TC-110 | P-1 | TC-123 | P-7 | TC-136 | P-8 |
| TC-111 | P-1 | TC-124 | P-5 | TC-137 | P-9 |
| TC-112 | P-1 | TC-125 | P-5 | TC-138 | P-8 |
| TC-113 | P-4 | TC-126 | P-5 | TC-139 | P-9 |
| TC-114 | P-3 | TC-127 | P-5 | TC-140 | P-9 |
| TC-115 | P-1 | TC-128 | P-1 | TC-141 | P-9 |
| TC-116 | P-2 | TC-129 | P-4 | TC-142 | P-8 |
| TC-117 | P-3 | TC-130 | P-1 | TC-143 | P-8 |
| TC-118 | P-1 | TC-131 | P-3, P-4 | TC-144 | P-8 |
| TC-119 | P-1 | TC-132 | P-5 | TC-145 | P-8 |
| TC-120 | P-4 | TC-133 | P-7 | TC-146 | P-8 |
| TC-121 | P-6 | TC-134 | P-9 | | |

Los 25 casos de F-005 (TC-109 a TC-133) y los 13 de F-006 (TC-134 a TC-146) están cubiertos. Pruebas sin TC, cada una con su criterio: `LIST-1` (CA-45), `LIST-2` (estado 11, D-029), `LIST-3` (CA-62), `LIST-4` (CA-56), `LIST-5` (CA-55, F-005 §5.2), `EXIT-1` (CA-62) y `JOURNEY-3` (P-10).

### 7.2 Archivos → pasos
| Archivo | Paso |
|---|---|
| `web/src/server/links/list-links.ts`, `list-links-handler.ts`, `web/src/app/api/links/route.ts` | P-1 |
| `web/src/ui/format-date.ts` | P-2 |
| `web/src/ui/AdminPanel.tsx` | P-3 (crece en P-4, P-5 y P-6) |
| `web/src/ui/LinkList.tsx` | P-3 (crece en P-4, P-6 y P-7) |
| `web/src/app/admin/page.tsx` | P-3, P-9 |
| `web/src/ui/ShortenForm.tsx` | P-5 |
| `web/src/ui/CopyStatus.tsx`, `web/src/ui/ShortUrlResult.tsx` | P-6 |
| `web/src/server/auth/session.ts`, `session-cookie.ts`, `sign-out-handler.ts`, `web/src/app/api/sign-out/route.ts` | P-8 |
| `web/src/server/auth/secret-hash.ts`, `request-access-code-handler.ts`, `verify-access-code-handler.ts` | P-8 (DT-027) |
| `web/src/ui/AdminShell.tsx`, `web/src/ui/AppHeader.tsx` | P-9 |
| `web/src/ui/texts.ts` | P-3, P-4, P-6, P-7, P-9 |
| `web/public/styles.css` | P-3, P-4, P-6, P-9 |
| Pruebas del tester: las de cada paso (§3), las de §5.8 y las de §5.9 | P-1 a P-10 |

---

## 8. Nivel de riesgo esperado por lote
| Lote | Nivel | Por qué (tipo de `risk-levels.md`) |
|---|---|---|
| 1 | Alto | (4) ruta que entrega datos y recibe un número; (2) fecha y paginación; (3) exige sesión |
| 2 | Normal | Pantalla sin persistencia. Si el Manager considera `force-dynamic` un cambio de configuración del servidor, sube a Alto |
| 3 | Normal | Pantalla con lógica y navegación |
| 4 | Normal | Pantalla |
| 5 | Alto | (1) borra filas de `sessions`; (3) sesión; (4) ruta nueva |
| 6 | Alto | (3) quién deja de ver el panel |

Manda el diff real antes de cada revisión.

---

## 9. Riesgos y supuestos técnicos
| # | Riesgo o supuesto | Cómo se detecta | Qué se hace |
|---|---|---|---|
| R-1 | **"Atrás" después de recargar en la página 2** podría volver a montar el panel y borrar lo escrito: la documentación no lo garantiza | **Prueba de humo H-1 (Manager, antes del lote 2)**, con un archivo temporal, contra la app de hoy **compilada** y con `export const dynamic = "force-dynamic"` agregado por un momento a `admin/page.tsx`. (a) Escribir en el formulario, `history.pushState(null, "", "/admin?page=2")`, "Atrás": el texto sigue y no sale ninguna petición del documento. (b) Igual, pero recargando en `?page=2` y escribiendo después. **Control:** con `location.assign("/admin?page=2")` y "Atrás", el texto se pierde. Lo temporal se retira | Si (a) o (b) falla, `AdminPanel` se pinta desde un `web/src/app/admin/layout.tsx` nuevo (Next.js conserva los layouts al navegar) y se repite H-1. Es un cambio de ubicación, no de alcance; el Manager lo anota en el plan antes del lote 2 |
| R-2 | **"Atrás" tras cerrar sesión**: Chrome o Edge podrían mostrar un instante el panel guardado en memoria | TC-139 y `EXIT-1` cubren lo automático; el resto, solo el dispositivo (F-006 §5.7) | Tres defensas: página con `no-store`, recarga con `pageshow` y 401 en el listado. Si el usuario ve enlaces, es un defecto de CA-62 y vuelve al coder |
| R-3 | **Una E2E vacía los enlaces de la base real** (riesgo de la slice) | Búsqueda del Manager en cada cierre (§2.4) | §5.6: cantidades exactas solo en memoria |
| R-4 | La base `dev` **gana enlaces inventados** con cada corrida (unos 30 por corrida completa, además de los que ya agregan las pruebas de hoy) | A la vista en el panel local | Aceptado: no se borran enlaces de `dev` |
| R-5 | **Capturas con enlaces reales en un repositorio público** | El Manager las mira antes del commit | Todas con enlaces inventados; ninguna contra la previsualización |
| R-6 | La respuesta simulada en memoria podría **diferir del servidor real** | `list-links-access.spec.ts`, TC-122, 123, 129, 132, 133 y 137 usan el servidor real | El apoyo usa los manejadores reales, no respuestas escritas a mano |
| R-7 | **Servidor que nunca responde:** "Cargando…" o "Cerrando…" se quedan hasta que el navegador o Vercel cortan | — | Igual que al acortar desde VS-001. "No responde" se prueba con la petición cortada |
| R-8 | Al abrir el panel hay **una consulta más**, y la base de Neon se suspende tras 5 minutos | Primera apertura lenta | El formulario sirve desde el primer momento; el listado llega después |
| R-9 | Cada petición del listado cuenta los enlaces sin un índice propio | — | Con cientos de enlaces no se nota. Un índice sería otra decisión |
| R-10 | Primera petición lenta en `next dev` (DT-021) | Un rojo aislado al arrancar | Repetir con el servidor caliente antes de reportarlo |
| R-11 | **La petición del listado al abrir se cruza con pruebas que cuentan o interceptan peticiones** y las vuelve intermitentes | Controles (a) y (b) de §5.9; `LIST-1` y TC-124 comprueban el `?page=1` | `expectLinkListSettled` antes de contar `GET`, y el listado siempre con `?` (§5.9) |
