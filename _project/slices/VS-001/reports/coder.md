# Lote 1 — VS-001
**Fecha:** 2026-12-07 · **Rama:** feature/VS-001-acortar-y-abrir

## Pasos construidos
| Paso | Commits (test → feat → refactor) | Casos de prueba cubiertos | Razón del rojo |
|---|---|---|---|
| P-1 | `7bd6ebb` test(acceptance) del tester → `3424d1d` feat(P-1) · sin refactor (no había nada que limpiar) | SMOKE-1 (1366 px y 320 px) | Las 2 pruebas fallaron en `home-checks.ts:25`: `expect(page.title()).toBe("ShortApp")` → `Expected: "ShortApp"` · `Received: "Create Next App"` (la página de la plantilla). Es la razón que anuncia el plan §3 P-1 |
| P-2 | Sin código del coder (plan §3 P-2: `ci.yml` y su rojo los hace el Manager) | — | — |

No escribí ninguna E2E propia: el rojo de P-1 es la prueba de aceptación del tester (convención del plan §3).

## Explicación para el usuario
### P-1 — Página de ShortApp publicada
- **`web/src/app/layout.tsx`** es el "marco" que envuelve todas las páginas. Ahora dice que la página está en español de Colombia (`lang="es-CO"`), que el título de la pestaña es `ShortApp` y carga nuestra única hoja de estilos, `/styles.css`. Se quitaron las letras de Google que traía la plantilla: usamos la letra del sistema (Segoe UI en Windows).
- **`web/src/ui/AppHeader.tsx`** es la barra superior con la marca "ShortApp". Puede mostrar al lado una sección (por ejemplo "Panel"), pero solo si se la pasan; en el inicio no se pasa, así que solo se ve la marca. Lleva las marcas `data-testid="app-brand"` y `app-section` para que las pruebas la encuentren.
- **`web/src/app/page.tsx`** es la página de inicio: solo muestra esa barra superior (plan §5.4: el inicio no tiene más contenido).
- **`web/public/styles.css`** guarda todos los "tokens" de Grafito (colores, letras, espacios) como variables de CSS, definidas una sola vez: las de modo claro, y debajo las de modo oscuro, que se activan solas si el sistema está en oscuro. Después vienen la base de la página y los estilos de la barra superior, que solo usan esas variables.
- **`web/eslint.config.mjs`**: el revisor de código de Next.js avisa si uno enlaza una hoja de estilos "a mano". Aquí es a propósito (la misma hoja la usarán las páginas que arma el servidor), así que se apagó esa regla con un comentario que explica por qué.

## Estado de las pruebas
- Cierre del lote (en `web/`): revisión estática ok (`npm run lint` y `npm run typecheck`, sin avisos) · unitarias e integración 0/0 (`npm test`: aún no hay archivos de Vitest; el script lleva `--passWithNoTests` hasta P-5) · E2E del lote 2/2 (`npx playwright test tests/acceptance/e2e/home.spec.ts`) · E2E afectadas: no hay más archivos (paquete del Manager).
- Capturas: `npx playwright test tests/acceptance/e2e/home.captures.spec.ts` 4/4 → `_project/slices/VS-001/evidence/capturas/lote-1/` (`inicio-1366-claro.png`, `inicio-1366-oscuro.png`, `inicio-320-claro.png`, `inicio-320-oscuro.png`). Revisé dos: los tokens se aplican (fondo, texto y borde de la cabecera en claro y oscuro). **Las capturas no están en un commit** (quedan para el Manager, fuera de `web/`).
- Las capturas se tomaron con `npm run dev`: en las de 320 px aparece abajo a la izquierda el botón redondo "N" de las herramientas de desarrollo de Next.js. No es parte de la app ni sale en producción (`npm run start`).
- Servidores: cada corrida de Playwright arrancó su propio `npm run dev` (no había ninguno en el puerto 3000) y Playwright lo detiene al terminar. No dejé servidores arrancados a mano.

## Variables de entorno nuevas
- Ninguna.

## Desviaciones del plan
- Ninguna. Detalle técnico (sin cambio de comportamiento): el `<link rel="stylesheet" href="/styles.css">` lleva `precedence="default"`; en React 19 eso hace que React lo coloque en el `<head>` aunque se escriba dentro de `<body>` (documentación de React verificada con Context7). Los textos van escritos en `AppHeader` y en `metadata` porque `texts.ts` nace en P-3 (plan §3 P-3); allí se podrán mover si el plan lo pide.
- Lo que no hice por indicación del paquete: borrar `page.module.css`, `globals.css` y los `*.svg` (ya no los importa nadie; siguen en disco), fijar `engines`, escribir `ci.yml`, subir la rama.

## Fallo sin explicar
Ninguno.

## Lecciones propuestas
- En Next.js 16 con React 19, una hoja de estilos de `public/` se enlaza desde el layout con `<link rel="stylesheet" href="/styles.css" precedence="default" />`: sin `precedence`, React no la sube al `<head>`. — Servirá para las páginas que vengan y evita buscarlo otra vez.

## Autorrevisión
**Rondas:** 2 · **Ronda 1:** 0 ❌ → sin commits de corrección · **Ronda 2:** 0 ❌ · **Líneas en la carpeta del código:** 77 agregadas, 83 quitadas (`git diff --shortstat 7bd6ebb..HEAD -- src public/styles.css`: 4 archivos) (estimación del plan: ~95)

| # | Punto | Resultado | Evidencia |
|---|---|---|---|
| 1 | TDD visible | ✅ | `git log --oneline main..HEAD`: `7bd6ebb test(acceptance)` → `3424d1d feat(P-1)`. Paso de pantalla: rojo = `test(acceptance)` del tester |
| 2 | Rojo leído | ✅ | Corrí `home.spec.ts` antes de editar: 2/2 fallan con `Expected: "ShortApp"` · `Received: "Create Next App"` |
| 3 | Verde fresco | ✅ | Cada corrida de Playwright arrancó un `next dev` nuevo con el código actual (no había servidor previo en el 3000) |
| 4 | Ninguna prueba ablandada | ✅ | `git diff --stat 7bd6ebb..3424d1d`: solo `eslint.config.mjs`, `styles.css`, `layout.tsx`, `page.tsx`, `AppHeader.tsx`; ningún archivo de prueba |
| 5 | Sin "solo esta"/"saltar" | ✅ | Búsqueda de `.only(` y `.skip(` en `web/src`: 0. (El `test.skip(!!process.env.CI…)` de `home.captures.spec.ts` es del tester y está a propósito) |
| 6 | Alcance | ✅ | Los 5 archivos cambiados están en el mapa de P-1 (plan §3 P-1 y §7.3) |
| 7 | Configuración | ✅ | Solo `eslint.config.mjs`, que el plan pide (regla `@next/next/no-css-tags` apagada con comentario). `package.json`, `vitest.config.mts` y `playwright.config.ts` sin cambios |
| 8 | Interfaces exactas | ✅ | `data-testid="app-brand"` = `ShortApp`, `data-testid="app-section"` (solo con sección), título `ShortApp`, `lang="es-CO"` (plan §5.4, §5.5, §6.3) |
| 9 | Escapes y opciones | ✅ | Sin caracteres especiales ni expresiones regulares en el lote |
| 10 | Pantalla (design-system §9, filas 1–7) | ✅ | 1 estructura: cabecera con marca y borde inferior, como la maqueta · 2 textos: `ShortApp` · 3 estados: el inicio tiene uno solo (plan §5.4) · 4 valores del dominio: no aplica · 5 tokens: los colores hex solo aparecen en la definición de tokens de `:root`; los estilos usan `var(--…)` · 6 accesibilidad: `lang="es-CO"`, título propio, contraste `text` sobre `bg` 17,7/19,0; no hay controles · 7 anchos: SMOKE-1 a 320 px sin desplazamiento horizontal y capturas en 1366 y 320, claro y oscuro |
| 11 | Refactor acotado | ✅ | No hubo commit de refactor |
| 12 | Sin depuración ni código muerto | ✅ | Búsqueda de `console.`, `TODO`, `debugger` en `web/src`: 0. La opción `section` de `AppHeader` la pide el plan (§3 P-1, "sección opcional") y la usará P-3 |
| 13 | Tamaño | ✅ | 77 líneas agregadas en `web/src` + `styles.css` contra ~95 estimadas |
| 14 | Prueba del saboteador | ✅ | P-1: si se borra `title: "ShortApp"` de `layout.tsx`, falla `SMOKE-1 — la página de inicio muestra ShortApp` (aserción del título); si se borra `data-testid="app-brand"`, falla la aserción `marca de AppHeader` de las dos pruebas SMOKE-1 |
| 15 | Prueba del usuario | ✅ | Sección "Explicación para el usuario" |

STATUS: DONE

# Lote 2 — VS-001
**Fecha:** 2026-12-07 · **Rama:** feature/VS-001-acortar-y-abrir

## Pasos construidos
| Paso | Commits (test → feat → refactor) | Casos de prueba cubiertos | Razón del rojo |
|---|---|---|---|
| P-3 (lógica: `isAuthorized`) | `9968147` test(P-3) → `4c8e87c` feat(P-3) · sin refactor | TC-005 y TC-006 a nivel unitario (25 casos: aceptar, esquema sin distinguir mayúsculas, partir en el primer `:`, 7 claves o usuarios equivocados, encabezado ausente, esquema `Bearer`, 7 encabezados mal formados, 4 combinaciones de variables sin definir o vacías) | Dos tiempos, como pide el plan: (1) sin el módulo, `Error: Cannot find module './admin-auth'`; (2) con el esqueleto que devuelve `true`, 20 de 25 fallan con `AssertionError: expected true to be false` (clave equivocada, encabezado ausente, esquema distinto de `Basic`, variables sin definir). Los 5 que pasaban eran los de "aceptar", lo esperado con un esqueleto que siempre dice sí |
| P-3 (servidor y pantalla) | `5baa824` test(acceptance) del tester → `862e1d4` feat(P-3) · sin refactor | TC-005, TC-006 (E2E `admin-access.spec.ts`, 20 pruebas) | Antes de editar, las 20 fallaban en `admin-access-checks.ts:61` (o en la de 200): `Expected: 401 · Received: 404` — `/admin` no existía. Es la razón que anuncia el plan §3 P-3 |

No escribí ninguna E2E propia: el rojo de la parte de pantalla es la prueba de aceptación del tester.

## Explicación para el usuario
### P-3 — Panel protegido con la clave temporal
- **`web/src/server/admin-auth.ts` → `isAuthorized`**: es el "portero". Cuando el navegador pide el panel, puede mandar un encabezado `Authorization` con la forma `Basic <usuario:clave en base64>` (base64 es solo una forma de escribir texto con letras seguras, no lo cifra). La función revisa que empiece por `Basic `, lo traduce, lo parte en el **primer** `:` y compara usuario y clave con los de las variables `ADMIN_USER` y `ADMIN_KEY`. Si falta algo o algo está mal escrito, dice que no (nunca se cae). La comparación es de "tiempo constante": tarda lo mismo acierte una letra o todas, para que nadie pueda adivinar la clave midiendo cuánto tarda la respuesta.
- **`web/src/proxy.ts`**: en Next.js 16, el `proxy` es un archivo que se mete **antes** de que se abra una página. Aquí solo vigila `/admin` y lo que cuelga de `/admin/` (si vigilara todo, también frenaría la hoja de estilos). Si el portero dice que sí, deja pasar al panel. Si dice que no, responde **401** con el encabezado `WWW-Authenticate`, que es lo que hace que el navegador muestre la ventanita de usuario y clave; si se pulsa **Cancelar**, se ve la página "Acceso restringido".
- **`web/src/ui/message-page-html.ts` → `renderMessagePageHtml`**: arma, como un texto HTML completo, una página de un solo mensaje (marca ShortApp, título y texto). Se usa para respuestas que da el servidor sin pasar por React; la volverá a usar P-9 para "Enlace no encontrado".
- **`web/src/ui/texts.ts`**: el único lugar donde viven los textos de la app. Por ahora, los del panel y los de "Acceso restringido".
- **`web/src/app/admin/page.tsx`**: el panel, por ahora solo con la barra superior (marca y "Panel"), el título "Acortar un enlace" y el texto de apoyo. El formulario llega en P-4.
- **`web/public/styles.css`**: se agregaron la columna del panel, la de las páginas de mensaje y el estilo del título con su texto de apoyo, copiados de la maqueta y usando solo los tokens.
- **`web/.env.example`**: lista los nombres `ADMIN_USER` y `ADMIN_KEY` **sin valores**, para que se sepa qué variables hay que configurar.

## Estado de las pruebas
- Cierre del lote (en `web/`): revisión estática ok (`npm run lint` sin avisos, `npm run typecheck` ok) · unitarias e integración 25/25 (`npm test`) · E2E del lote 20/20 (`admin-access.spec.ts`) · E2E afectadas 2/2 (`home.spec.ts`, porque `styles.css` es compartido). Comando: `npx playwright test tests/acceptance/e2e/admin-access.spec.ts tests/acceptance/e2e/home.spec.ts` → 22 passed.
- Capturas (`admin-access.captures.spec.ts`): **no las corrí**, por indicación del paquete (necesitan variables que mi guarda no permite); quedan para el Manager.
- Servidor: cada corrida de Playwright arrancó su propio `npm run dev` con el código actual y lo detuvo al terminar. No dejé servidores arrancados a mano.
- Usuario y clave: las E2E los leyeron de `web/.env.local` a través de `playwright.config.ts`; no abrí ni mostré ese archivo.

## Variables de entorno nuevas
- `ADMIN_USER` — usuario temporal del panel (`adminUser`, D-005) (agregada sin valor a `web/.env.example`).
- `ADMIN_KEY` — clave temporal del panel (`adminKey`, D-005) (agregada sin valor a `web/.env.example`).

## Desviaciones del plan
- Ninguna de comportamiento. Detalles para que el Manager decida:
  1. **Clase `.app-main` (columna del panel)** agregada en `styles.css` junto a `MessagePage` y `PageTitle`: el plan de P-3 nombra solo estos dos, pero el panel de P-3 necesita su columna y P-4 no la incluye en su lista. Son 2 líneas + 1 de celular, copiadas de la maqueta.
  2. **`PageTitle` no es un componente de React aparte**: es el marcado `div.intro > h1.title + p.lead` dentro de `admin/page.tsx`, porque el plan no lista un archivo `PageTitle.tsx` en P-3 (§3 P-3 y §7.3). Si se quiere un componente, es otro paso del plan.
  3. **`AppHeader` sigue con "ShortApp" escrito dentro** y no lee `texts.brand`: tocar `AppHeader.tsx` no está en el mapa de archivos de P-3. `renderMessagePageHtml` sí usa `texts.brand`.
  4. **Título de la pestaña del panel** (`Acortar un enlace · ShortApp`) no se puso: el plan lo asigna a P-4. En P-3 el panel hereda `ShortApp` del layout.
  5. **Sin escapado de HTML** en `renderMessagePageHtml`: hoy solo recibe textos fijos de `texts.ts`, nunca nada de la petición (plan §5.1), y ninguna prueba lo pide. Se lo señalo a la revisión de seguridad por si P-9 lo necesitara.
- **Tamaño:** 144 líneas de código de la app contra ~120 estimadas (+24, dentro del límite de ~200). La diferencia está en `message-page-html.ts` (HTML escrito en varias líneas para que se lea) y `.app-main`.

## Fallo sin explicar
Ninguno.

## Lecciones propuestas
- En Next.js 16, el `proxy.ts` puede devolver un `new Response(...)` propio (con su estado y encabezados) y Next.js lo respeta tal cual: los encabezados `WWW-Authenticate`, `Content-Type` y `Cache-Control: no-store` llegan exactos al navegador (lo comprobó la E2E). — Útil para cualquier respuesta del servidor fuera de React.

## Autorrevisión
**Rondas:** 2 · **Ronda 1:** 0 ❌ → sin commits de corrección · **Ronda 2:** 0 ❌ · **Líneas en la carpeta del código:** 144 agregadas (`git diff --shortstat ce0baae..HEAD -- src public/styles.css ':!src/**/*.test.ts'`: 6 archivos) (estimación del plan: ~120)

| # | Punto | Resultado | Evidencia |
|---|---|---|---|
| 1 | TDD visible | ✅ | `git log --oneline main..HEAD`: `5baa824 test(acceptance)` → `9968147 test(P-3)` → `4c8e87c feat(P-3)` (isAuthorized) → `862e1d4 feat(P-3)` (proxy, páginas, textos, estilos). La parte de pantalla usa el `test(acceptance)` del tester |
| 2 | Rojo leído | ✅ | Unitaria: `Cannot find module './admin-auth'` y luego 20/25 `expected true to be false`. E2E: corrida antes de editar, `Expected: 401 · Received: 404` |
| 3 | Verde fresco | ✅ | Cada corrida de Playwright levantó un `next dev` nuevo (no había servidor previo); Vitest corre siempre contra el código en disco |
| 4 | Ninguna prueba ablandada | ✅ | `git diff --stat 9968147..4c8e87c`: solo `admin-auth.ts`. `862e1d4`: `.env.example`, `styles.css`, `admin/page.tsx`, `proxy.ts`, `message-page-html.ts`, `texts.ts`; ningún archivo de prueba. No toqué `web/tests/acceptance/` |
| 5 | Sin "solo esta"/"saltar" | ✅ | Búsqueda de `.only(`, `.skip(` y pruebas comentadas en `web/src`: 0 |
| 6 | Alcance | ✅ | `git diff --stat ce0baae..HEAD`: los 8 archivos están en el mapa de P-3 (§3 P-3 y §7.3). `.app-main` dentro de `styles.css`: ver Desviaciones, punto 1 |
| 7 | Configuración | ✅ | No toqué `package.json`, `vitest.config.mts`, `playwright.config.ts`, `eslint.config.mjs`, `next.config.ts` ni `ci.yml` |
| 8 | Interfaces exactas | ✅ | `isAuthorized(authorizationHeader, adminUser, adminKey)` con los tipos de §5.1; `renderMessagePageHtml(page)` con `{ title, heading, text }`; `matcher: ["/admin", "/admin/:path*"]`; `WWW-Authenticate: Basic realm="ShortApp", charset="UTF-8"`, `Content-Type: text/html; charset=utf-8`, `Cache-Control: no-store`; `data-testid` `app-brand`, `app-section`, `page-lead`, `message-text`; textos de §6.1 (las E2E comparan cada uno) |
| 9 | Escapes y opciones | ✅ | El punto medio va como `·` en `texts.ts`; sin expresiones regulares en el lote |
| 10 | Pantalla (design-system §9, filas 1–7) | ✅ | 1 estructura: igual a `messagePage()` y a la cabecera + `intro` de la maqueta F-001 · 2 textos: §6.1, verificados por la E2E · 3 estados: estado 2 "Acceso restringido" y el panel de P-3 (el formulario y sus estados son de P-4) · 4 valores del dominio: no aplica · 5 tokens: las reglas nuevas solo usan `var(--…)` · 6 accesibilidad: `lang="es-CO"`, un solo `h1`, `text-muted` sobre `bg` (contraste de la tabla de tokens), sin controles · 7 anchos: E2E a 1366 y 320 px sin desplazamiento horizontal (las dos páginas) |
| 11 | Refactor acotado | ✅ | No hubo commit de refactor |
| 12 | Sin depuración ni código muerto | ✅ | Búsqueda de `console.`, `TODO`, `debugger` en `web/src`: 0. El tipo exportado `MessagePage` es el parámetro de `renderMessagePageHtml` (lo reutiliza P-9) |
| 13 | Tamaño | ✅ | 144 líneas contra ~120 estimadas (ver Desviaciones) |
| 14 | Prueba del saboteador | ✅ | `isAuthorized`: si `return userMatches && keyMatches` pasa a `return true`, fallan los 20 casos de rechazo de `admin-auth.test.ts` (p. ej. `TC-006: rejects a key with one extra character`). `proxy.ts`: si se borra el `return new Response(…401…)`, fallan las pruebas TC-005 de `admin-access.spec.ts` (`Expected: 401`). `renderMessagePageHtml`: si se borra el `<h1>`, falla la aserción "h1 = Acceso restringido" de `expectAccessDenied`. `admin/page.tsx`: si se borra `page-lead`, falla "texto de apoyo" de `expectPanel` |
| 15 | Prueba del usuario | ✅ | Sección "Explicación para el usuario" |

STATUS: DONE

# Lote 3 - VS-001
**Fecha:** 2026-12-07 · **Rama:** feature/VS-001-acortar-y-abrir

## Pasos construidos
| Paso | Commits (test → feat → refactor) | Casos de prueba cubiertos | Razón del rojo |
|---|---|---|---|
| P-4 | `608c13f` test(acceptance) del tester → `d630c10` feat(P-4) · sin refactor (no había nada que limpiar) | TC-040, estado 3 (al entrar y al recargar), textos exactos de §6.1 y título de la pestaña, atributos de §5.5, Enter en "Dirección larga" (4 variantes), anchos 1366/1024/640/639/320 px, y TC-006 con formulario (`admin-access-form.spec.ts`) | Corrí los dos archivos antes de editar: 15 de 16 fallaban con `expect(locator).toBeVisible() failed` · `Locator: getByTestId('shorten-form')` (o `long-url-input`) · `Error: element(s) not found`. Es la razón que anuncia el plan §3 P-4 (el panel de P-3 solo tenía título y texto de apoyo). La que pasaba era "con una clave distinta no aparece el formulario": vigila que el 401 se mantenga, así que pasar antes del código es lo correcto |

No escribí ninguna E2E propia: el rojo es la prueba de aceptación del tester (convención del plan §3).

## Explicación para el usuario
### P-4 — Formulario para acortar
- **`web/src/ui/ShortenForm.tsx`** es el formulario del panel. Lleva `"use client"` porque necesita correr en el navegador: tiene que reaccionar a las teclas. Tiene dos campos, "Dirección larga" y "Descripción", y el botón **Acortar**. No hay ningún campo para el código corto: ese lo inventa siempre la app (TC-040).
- Cada campo se arma con una pieza pequeña llamada `TextField` (dentro del mismo archivo): etiqueta arriba, campo en medio y ayuda abajo. La etiqueta está "amarrada" al campo (`htmlFor`), así un lector de pantalla dice "Dirección larga" al llegar al campo, y la ayuda queda enlazada con `aria-describedby`.
- Al abrir el panel, el cursor ya está en "Dirección larga" (`autoFocus`). Si pulsa **Enter** ahí, no se envía nada: el cursor salta a "Descripción". Esto se logra "frenando" la acción normal de Enter (`preventDefault`) y moviendo el foco con una referencia (`useRef`) al segundo campo.
- Los atributos del primer campo preparan el teclado del celular: teclado de dirección web, sin mayúscula al inicio, sin corrector y con la tecla "Siguiente". El segundo muestra "Ir". El formulario lleva `noValidate` para que el navegador no muestre sus propios globos de error: los mensajes serán los nuestros (P-7).
- **Por ahora pulsar Acortar no hace nada** (el envío llega en P-7): la función del envío solo frena la recarga de la página.
- **`web/src/app/admin/page.tsx`** muestra el formulario debajo del título y pone el título de la pestaña "Acortar un enlace · ShortApp".
- **`web/src/ui/texts.ts`** suma los textos del formulario y del título de la pestaña (siguen todos en un solo archivo).
- **`web/public/styles.css`** suma la tarjeta (`Card`), los campos (`TextField`), el botón (`Button`) y la rueda de carga (`Spinner`), copiados de la maqueta y usando solo los tokens. En celular (menos de 640 px) la tarjeta tiene menos relleno y **Acortar** ocupa todo el ancho.

## Estado de las pruebas
- Cierre del lote (en `web/`): revisión estática ok (`npm run lint` sin avisos, `npm run typecheck` ok) · unitarias e integración 25/25 (`npm test`) · E2E del lote 16/16 (`shorten-form.spec.ts` 14 + `admin-access-form.spec.ts` 2) · E2E afectadas 22/22 (`admin-access.spec.ts` 20 + `home.spec.ts` 2). Comando único: `npx playwright test tests/acceptance/e2e/shorten-form.spec.ts tests/acceptance/e2e/admin-access-form.spec.ts tests/acceptance/e2e/admin-access.spec.ts tests/acceptance/e2e/home.spec.ts` → **38 passed**.
- Capturas (`shorten-form.captures.spec.ts`): no las corrí, por indicación del paquete (las corre el Manager).
- Servidor: cada corrida de Playwright arrancó su propio `npm run dev` con el código actual y lo detuvo al terminar. No dejé servidores arrancados a mano. Árbol limpio al terminar (`git status` sin cambios).

## Variables de entorno nuevas
- Ninguna.

## Desviaciones del plan
- Ninguna de comportamiento. Detalles para que el Manager decida:
  1. **`TextField` es una función dentro de `ShortenForm.tsx`**, no un archivo propio en `web/src/ui/`: el mapa de archivos de P-4 (§3 P-4 y §7.3) solo lista `ShortenForm.tsx`. Si se quiere en su propio archivo, es un cambio de plan.
  2. **Estilos de error del `TextField` no incluidos** (`.input[aria-invalid="true"]`, `.field-error`, `.icon`): en P-4 no hay errores en pantalla; llegan con los mensajes de P-7. Sí incluí `Spinner` y `.btn[aria-busy="true"]`, porque el plan de P-4 nombra `Spinner` y `Button` en los estilos, aunque no se usen hasta P-7.
  3. **Foco con `autoFocus`** de React (y no con un efecto): las pruebas del estado 3 confirman el foco al entrar y al recargar.
  4. Los valores `50%` (rueda redonda) y `0.8s` (velocidad del giro) no son tokens: se copiaron tal cual de la maqueta aprobada, igual que la regla de `prefers-reduced-motion`.
- **Tamaño:** 128 líneas de código de la app contra ~140 estimadas (dentro del límite de ~200).

## Fallo sin explicar
Ninguno.

## Lecciones propuestas
- Ninguna nueva: el ciclo salió verde al primer intento.

## Autorrevisión
**Rondas:** 2 · **Ronda 1:** 0 ❌ → sin commits de corrección · **Ronda 2:** 0 ❌ · **Líneas en la carpeta del código:** 128 agregadas (`git diff --stat 608c13f..HEAD`: `styles.css` +28, `admin/page.tsx` +7, `ShortenForm.tsx` +85, `texts.ts` +8) (estimación del plan: ~140)

| # | Punto | Resultado | Evidencia |
|---|---|---|---|
| 1 | TDD visible | ✅ | `git log --oneline main..HEAD`: `608c13f test(acceptance)` → `d630c10 feat(P-4)`. Paso de pantalla: rojo = `test(acceptance)` del tester |
| 2 | Rojo leído | ✅ | Corrida antes de editar: 15/16 con `element(s) not found` en `shorten-form` / `long-url-input`; la que pasaba es la de regresión del 401 (explicada arriba) |
| 3 | Verde fresco | ✅ | Cada corrida de Playwright levantó un `next dev` nuevo (no había servidor previo); Vitest corre contra el disco; lint y tipos corridos tras el último cambio |
| 4 | Ninguna prueba ablandada | ✅ | `git diff --stat 608c13f..d630c10`: solo `styles.css`, `admin/page.tsx`, `ShortenForm.tsx`, `texts.ts`. No toqué `web/tests/acceptance/` |
| 5 | Sin "solo esta"/"saltar" | ✅ | Búsqueda de `.only(` y `.skip(` en `web/src`: 0 |
| 6 | Alcance | ✅ | Los 4 archivos están en el mapa de P-4 (§3 P-4) |
| 7 | Configuración | ✅ | No toqué `package.json`, `vitest.config.mts`, `playwright.config.ts`, `eslint.config.mjs`, `next.config.ts` ni `ci.yml` |
| 8 | Interfaces exactas | ✅ | `shorten-form` (`<form noValidate>`), `long-url-input` (`id`/`name` `longUrl`, `inputMode="url"`, `autoComplete="off"`, `autoCapitalize="none"`, `spellCheck={false}`, `enterKeyHint="next"`, sin `maxLength`), `long-url-help` (`id="longUrl-help"`), `description-input` (`enterKeyHint="go"`), `description-help`, `shorten-button` (`type="submit"`, sin `disabled`); la E2E de atributos los compara todos |
| 9 | Escapes y opciones | ✅ | "·" (U+00B7) y las tildes van como caracteres reales en `texts.ts` (la E2E del título y de las etiquetas los compara por código); sin expresiones regulares |
| 10 | Pantalla (design-system §9, filas 1–7) | ✅ | 1 estructura: igual a `panel()` de la maqueta (intro → `form.card` → dos `field` → `actions`) · 2 textos: §6.1, verificados por la E2E · 3 estados: estado 3 (vacío); los demás son de P-7 y P-8 · 4 valores del dominio: no aplica · 5 tokens: los estilos nuevos solo usan `var(--…)` (sin hex fuera de `:root`; búsqueda de `#` hex en `web/src`: 0) · 6 accesibilidad: etiquetas visibles enlazadas, ayuda con `aria-describedby`, controles ≥ 44 px (E2E), foco visible con `focus-ring` · 7 anchos: E2E a 1366, 1024, 640, 639 y 320 px sin desplazamiento horizontal |
| 11 | Refactor acotado | ✅ | No hubo commit de refactor |
| 12 | Sin depuración ni código muerto | ✅ | Búsqueda de `console.`, `TODO`, `debugger` en `web/src`: 0. `.spinner` y `.btn[aria-busy]` aún sin uso: los pide el plan en P-4 (ver Desviaciones, punto 2) |
| 13 | Tamaño | ✅ | 128 líneas contra ~140 estimadas |
| 14 | Prueba del saboteador | ✅ | Si se borra `event.preventDefault()` del Enter, falla "Enter en Dirección larga…" (el navegador envía el formulario y el foco no pasa a `description-input`). Si se borra `descriptionRef.current?.focus()`, falla la misma prueba ("pasa el foco a Descripción"). Si se borra `autoFocus`, fallan las dos de estado 3 ("foco inicial en Dirección larga"). Si se borra `title` de `metadata`, falla "textos exactos… y título de la pestaña" y TC-006 de `admin-access-form.spec.ts`. Si se borra `<ShortenForm />`, falla TC-040 |
| 15 | Prueba del usuario | ✅ | Sección "Explicación para el usuario" |

STATUS: DONE

# Lote 4
**VS-001** · **Fecha:** 2026-12-07 · **Rama:** feature/VS-001-acortar-y-abrir

## Pasos construidos
| Paso | Commits (test → feat → refactor) | Casos de prueba cubiertos | Razón del rojo |
|---|---|---|---|
| P-5 | `91f285f` test(P-5) → `721662b` feat(P-5) · sin refactor (no había nada que limpiar) | Base de TC-034 (índice único `links_normalized_url_unique`) y de TC-035 y TC-037 (índice único `links_short_code_unique`); `isActive` por defecto `true` | Dos tiempos, como pide el plan: (1) sin los módulos, `Error: Cannot find package '@/db/schema'` (ver Desviaciones, punto 1); (2) con el esqueleto (tabla `links` con sus 8 columnas **sin** índices únicos y una migración temporal sin índices, no versionada), 2 de 3 fallan con `AssertionError: promise resolved "{ rows: [], … }" instead of rejecting` en `schema.test.ts:42` y `:53`: las dos inserciones repetidas **se guardaron**. La tercera ("sin `isActive` queda en `true`") pasaba ya en el rojo: ver Desviaciones, punto 3 |

No hay pruebas de aceptación del tester en este lote (P-5 es capa de datos).

## Explicación para el usuario
### P-5 — Lugar donde se guardan los enlaces
- **`web/src/db/schema.ts`** describe en TypeScript la tabla `links` de PostgreSQL: un número interno (`id`), el código corto, la dirección larga, la dirección normalizada, la descripción, si está activo y las dos fechas. Lleva dos **índices únicos**: son como un candado de la base de datos que no deja guardar dos enlaces con el mismo código corto, ni dos con la misma dirección normalizada. Así, aunque el código tuviera un error, la base no acepta repetidos.
- **`web/drizzle/0000_create_links.sql`** es la **migración**: las instrucciones SQL que crean esa tabla con sus índices. La escribió `drizzle-kit` a partir de `schema.ts`; es legible y se versiona. Ya está aplicada en la rama `dev` de Neon (la base del portátil); la CI y Vercel la aplicarán solos (`npm run db:migrate` y `vercel-build`).
- **`web/src/db/client.ts` → `getDb()`** abre la conexión a la base real la primera vez que se pide y la reutiliza después (un "grupo de conexiones"). Toma la dirección de la base de la variable `DATABASE_URL`; si falta, avisa con el error `DATABASE_URL_MISSING`. `attachDatabasePool` le dice a Vercel que cierre las conexiones libres antes de dormir la función. `Db` es el tipo común que aceptan tanto la base real como la de pruebas.
- **`web/src/db/test-db.ts` → `createTestDb()`** crea, para cada prueba, un PostgreSQL de verdad pero **en memoria** (PGlite), vacío, y le aplica las mismas migraciones. Así las pruebas no tocan Neon ni necesitan internet.
- **`web/drizzle.config.ts`** le dice a `drizzle-kit` dónde está el esquema, dónde guardar las migraciones y a qué base conectarse (lee `web/.env.local` en el portátil).
- **`web/package.json`**: nuevos comandos `db:generate`, `db:migrate` y `vercel-build`; `npm test` ya no acepta "cero pruebas" (se quitó `--passWithNoTests`).

## Estado de las pruebas
- Cierre del lote (en `web/`): revisión estática ok (`npm run lint` y `npm run typecheck`, sin avisos) · unitarias e integración **28/28** (`npm test`, sin `--passWithNoTests`: 25 de `admin-auth.test.ts` + 3 de `schema.test.ts`) · E2E del lote: no hay (P-5 sin pantalla) · E2E completa (`npm run test:e2e`, porque cambió `package.json`): **42 pasan, 0 fallan, 24 omitidas** (las omitidas son los archivos de capturas del tester `admin-access.captures.spec.ts` y `shorten-form.captures.spec.ts`, que se saltan a propósito fuera de su corrida).
- Migración: `npx drizzle-kit generate --name=create_links` → `drizzle/0000_create_links.sql` (1 tabla, 8 columnas, 2 índices). Comprobación: una segunda corrida de `generate` dice `No schema changes, nothing to migrate`. Aplicada a la rama `dev` con `npm run db:migrate` → `migrations applied successfully!`.
- Servidores: Playwright arrancó y detuvo su propio `npm run dev`; no dejé ninguno arrancado.

## Variables de entorno nuevas
- `DATABASE_URL` — conexión a PostgreSQL (Neon) — agregada **sin valor** a `web/.env.example`. No leí ni mostré `web/.env.local`.

## Desviaciones del plan
1. **El atajo `@/` no funciona en Vitest (necesita al Manager antes del lote 5).** Mi prueba importaba `@/db/schema` y Vitest respondió `Cannot find package '@/db/schema'`. Hasta hoy ninguna prueba de Vitest usaba `@/` (solo el código de Next.js, que resuelve el atajo con `tsconfig`). Causa probable: en `vitest.config.mts` la clave del alias es `"@/"` (con barra), y el alias de Vite con texto solo reemplaza cuando a la clave le sigue una `/` (buscaría `@//…`). **No toqué `vitest.config.mts`** (configuración del Manager, plan §5.6): en `schema.test.ts` usé rutas relativas (`./schema`, `./test-db`, `./client`). **Impacto:** el tester importa `@/db/test-db` y `@/db/schema` (plan §2.6 y §5.2), y en el lote 5 sus pruebas de integración fallarán por la importación. Arreglo posible (lo decide el Manager): clave `"@"` con `fileURLToPath(new URL("./src", import.meta.url))`, o `{ find: /^@\//, replacement: <ruta de src>/ }`.
2. **Cómo quedó una sola migración `create_links`.** Para ver el rojo "con la tabla sin índices" generé una migración temporal en `web/drizzle/` desde el esqueleto (no la versioné). En el verde, para no acumular una segunda migración (`0001_…`) ni borrar archivos (no puedo), generé la migración final con `npx drizzle-kit generate --dialect=postgresql --schema=./src/db/schema.ts --out=<carpeta de borradores> --name=create_links` (desde cero) y copié sus tres archivos (`0000_create_links.sql`, `meta/_journal.json`, `meta/0000_snapshot.json`) tal cual sobre `web/drizzle/`. Es exactamente lo que da `npx drizzle-kit generate --name=create_links` en una carpeta limpia; lo confirmé con una segunda corrida que dice "No schema changes". La migración temporal **nunca** se aplicó a Neon.
3. **"`isActive` queda en `true`" pasaba ya en el rojo.** El `default(true)` es parte de la declaración de la tabla del esqueleto (sin él, la inserción falla por "no nulo", que sería un rojo por la razón equivocada). Se queda porque vigila la regla: si se borra `.default(true)`, la prueba falla (prueba del saboteador abajo).
4. **Una captura del lote 1 cambió en disco.** La E2E completa corre `home.captures.spec.ts` (del tester, no se salta fuera de la CI) y reescribió `_project/slices/VS-001/evidence/capturas/lote-1/inicio-1366-claro.png` (las otras tres quedaron idénticas). **No la incluí en ningún commit ni la restauré** (no tengo `git restore`): queda como cambio sin confirmar para que el Manager decida (restaurarla o conservarla).

## Fallo sin explicar
Ninguno.

## Lecciones propuestas
- El alias de Vitest/Vite con texto se escribe **sin** la barra final (`"@"`, no `"@/"`): con la barra, `@/db/x` no se resuelve. Verificar un alias con una prueba que lo use antes de que el tester dependa de él. — El error solo apareció cuando la primera prueba de Vitest usó `@/`, cuatro lotes después de escribirse la configuración.
- `pg` muestra un aviso de seguridad: los modos SSL `prefer`, `require` y `verify-ca` se tratan hoy como `verify-full`, y cambiarán en `pg` 9. Proponer al usuario escribir `sslmode=verify-full` en sus cadenas de Neon (`web/.env.local` y Vercel) para fijar el comportamiento actual. — Evita que una actualización futura de `pg` debilite la conexión sin aviso. No toqué ninguna cadena.
- Para ver el rojo de "tabla sin índice" sin dejar una migración de más: generar la migración temporal, y la final con `--out` a una carpeta de borradores para copiarla. — Si el coder pudiera borrar archivos de `web/drizzle/`, bastaría con borrar la temporal y volver a generar.

## Autorrevisión
**Rondas:** 2 · **Ronda 1:** 0 ❌ → sin commits de corrección · **Ronda 2:** 0 ❌ · **Líneas en la carpeta del código:** 58 (`git diff --shortstat 91f285f~1 HEAD -- src/db/schema.ts src/db/client.ts src/db/test-db.ts`; con la prueba `schema.test.ts`, 124) (estimación del plan: ~65)

| # | Punto | Resultado | Evidencia |
|---|---|---|---|
| 1 | TDD visible | ✅ | `git log --oneline`: `91f285f test(P-5)` → `721662b feat(P-5)`; sin refactor |
| 2 | Rojo leído | ✅ | Corrí `npx vitest run src/db/schema.test.ts` antes de escribir los índices: 2/3 fallan con `promise resolved … instead of rejecting` (`schema.test.ts:42` y `:53`) |
| 3 | Verde fresco | ✅ | Cada `vitest run` compila el código actual; Playwright arrancó un `next dev` nuevo (no había servidor en el 3000) |
| 4 | Ninguna prueba ablandada | ✅ | `git diff --stat 91f285f 721662b`: `.env.example`, `drizzle/` (3), `package.json`, `client.ts`, `schema.ts`; ningún archivo de prueba |
| 5 | Sin "solo esta"/"saltar" | ✅ | Búsqueda de `.only(`, `.skip(` en `web/src/db`: 0 |
| 6 | Alcance | ✅ | Todos los archivos están en el mapa de P-5 (plan §3 P-5 y §7.3): `schema.ts`, `client.ts`, `test-db.ts`, `schema.test.ts`, `drizzle.config.ts`, migración `create_links`, `package.json`, `.env.example` |
| 7 | Configuración | ✅ | Solo `package.json` (los 3 scripts de §5.6 y sin `--passWithNoTests`) y `drizzle.config.ts` (nuevo), que pide el plan. `vitest.config.mts`, `playwright.config.ts` y `ci.yml` sin tocar (el defecto del alias va en Desviaciones, punto 1) |
| 8 | Interfaces exactas | ✅ | `links` con `id`, `shortCode`/`short_code` `varchar(6)`, `longUrl`/`long_url` y `normalizedUrl`/`normalized_url` `varchar(2048)`, `description` `varchar(150)`, `isActive`/`is_active` por defecto `true`, `createdAt`/`updatedAt` con zona; índices `links_short_code_unique` y `links_normalized_url_unique`; `type Db = PgDatabase<PgQueryResultHKT, typeof schema>`; `getDb(): Db` con `Error("DATABASE_URL_MISSING")` al llamarse; `createTestDb(): Promise<{ db; close }>` (plan §5.2 y §5.3) |
| 9 | Escapes y opciones | ✅ | Sin expresiones regulares; tildes reales en los datos de prueba |
| 10 | Pantalla | ✅ | No aplica (capa de datos) |
| 11 | Refactor acotado | ✅ | No hubo commit de refactor |
| 12 | Sin depuración ni código muerto | ✅ | Búsqueda de `console.`, `TODO`, `debugger` en `web/src/db`: 0. `getDb` aún no lo llama nadie: lo pide el plan en P-5 y lo usa P-6 (`route.ts`) |
| 13 | Tamaño | ✅ | 58 líneas contra ~65 estimadas |
| 14 | Prueba del saboteador | ✅ | Si se borra `uniqueIndex("links_short_code_unique")`, falla "two links with the same shortCode…" (fue el rojo); si se borra `uniqueIndex("links_normalized_url_unique")`, falla "two links with the same normalizedUrl…"; si se borra `.default(true)`, falla "a link inserted without isActive is active" (la inserción choca con "no nulo"). `getDb` no tiene prueba propia en el plan: lo cubrirán las E2E desde el lote 6 |
| 15 | Prueba del usuario | ✅ | Sección "Explicación para el usuario" |

STATUS: DONE

# Lote 5
**Fecha:** 2026-12-08 · **Rama:** feature/VS-001-acortar-y-abrir · **Paso:** P-6 "Acortar y guardar"

## Pasos construidos
| Paso | Commits (test → feat → refactor) | Casos de prueba cubiertos | Razón del rojo |
|---|---|---|---|
| P-6 | `93ee96d test(P-6)` → `0c3d3be feat(P-6)` (sin refactor: no hubo nada que limpiar) | Mías (40): TC-002, TC-003, TC-009 a TC-012, TC-015, TC-016, TC-018, TC-019, TC-021, TC-022, TC-035, TC-036, TC-037, TC-047, TC-048, TC-051 a TC-055, CA-3, CA-5, CA-7 y reglas de §5.1.1. Del tester (89, sin tocarlas): todos los TC del paso en `create-link.test.ts` y `short-code.test.ts` | Con esqueletos de la firma exacta (§5.1): `generateShortCode` devolvía `""` → `expected [ '', '', … ] to strictly equal []`; `generateUniqueShortCode` devolvía el primer código → `expected 'aB3xY9' to be 'Zz9Yy8'` y `promise resolved "'aaaaa1'" instead of rejecting`; `validateLinkInput` devolvía siempre `ok: true` → `expected { ok: true, … } to strictly equal { ok: false, … }` (33/33); `createLink` devolvía un enlace vacío sin guardar → `expected [] to have a length of 1 but got +0` y `expected undefined to strictly equal 2026-12-07T15:00:00.000Z`; `createLinkHandler` respondía 501 → las 89 del tester fallan con `expected 501 to be 201/400/401/500` o `se guardó un enlace: expected +0 to be 1` |

**Una prueba que pasó antes del código (corregida antes del commit `test`):** "now() is read once" comparaba `updatedAt` con `createdAt`, y con el esqueleto los dos eran `undefined` (iguales). La cambié para comparar cada uno con la hora fija; desde ahí falló por la aserción.

## Explicación para el usuario
### P-6 — Acortar y guardar
Este paso es el "motor" que hay detrás del botón **Acortar**: todavía no se ve en pantalla (eso llega en P-7), pero el servidor ya sabe recibir una dirección larga y una descripción, revisarlas y guardar el enlace. Se dividió en cuatro piezas pequeñas, cada una con una sola tarea:
- **`validate-link-input.ts` (`validateLinkInput`)** — el "revisor". Quita los espacios y saltos de línea de los bordes de la dirección larga y los espacios de los bordes de la descripción. Después revisa que la dirección empiece por `http://` o `https://`, no tenga espacios en medio, tenga un dominio con punto (como `ejemplo.com`) y no pase de 2048 caracteres; y que la descripción no quede vacía ni pase de 150 caracteres (una ñ o una tilde cuenta como 1). Si algo falla, dice **qué campo** y **por qué**, con un código (`INVALID_FORMAT`, `TOO_LONG`, `REQUIRED`).
- **`short-code.ts`** — el "inventor de códigos". `generateShortCode` arma un código de 6 caracteres al azar (letras y números) con el azar seguro de Node.js. `generateUniqueShortCode` pregunta si ese código ya lo usa otro enlace; si sí, inventa otro, hasta 5 veces. Si las 5 veces ya existía (casi imposible), avisa con el error `SHORT_CODE_EXHAUSTED`.
- **`create-link.ts` (`createLink`)** — el "archivador". Pide un código libre, mira la hora **una sola vez** y guarda el enlace en la tabla `links` como activo, con la fecha de creación igual a la de última modificación (así se sabe que nunca se ha editado).
- **`create-link-handler.ts` (`createLinkHandler`)** — el "portero" que atiende la petición, en este orden: 1) revisa el usuario y la clave (si no, 401); 2) revisa que el mensaje sea JSON (si no, 400 `INVALID_BODY`); 3) llama al revisor (si falla, 400 `VALIDATION_FAILED` con los campos); 4) llama al archivador y responde 201 con la dirección corta. Si algo se rompe por dentro (por ejemplo, la base de datos no responde), contesta 500 en lugar de caerse. Todas sus respuestas llevan `Cache-Control: no-store`, para que nadie las guarde en memoria.
- **`app/api/links/route.ts`** — conecta la dirección `POST /api/links` de la app con el portero, pasándole la base de datos real y el usuario y la clave del entorno.

## Estado de las pruebas
- Cierre del lote (dentro de `web/`): revisión estática **ok** (`npm run lint` sin avisos; `npm run typecheck` sin errores) · unitarias e integración **157/157** (`npm test`: 40 mías de P-6 + 89 del tester + 28 de lotes anteriores) · E2E del lote: no hay (P-6 no tiene pantalla) · E2E afectadas **20/20** (`npx playwright test tests/acceptance/e2e/admin-access.spec.ts`).
- Sobre el punto 3 (verde fresco): Playwright usa `reuseExistingServer` en local; si había un `next dev` vivo, este recarga el código al cambiar, así que la corrida fue contra el código actual. No comprobé si lo arrancó nuevo o lo reutilizó.

## Variables de entorno nuevas
- Ninguna (`ADMIN_USER`, `ADMIN_KEY` y `DATABASE_URL` ya estaban en `web/.env.example`).

## Desviaciones del plan
1. **Tamaño: 211 líneas de código de la app**, por encima del límite de ~200 y de la estimación de ~170 (plan §4, riesgo R-12). Por archivo: `validate-link-input.ts` 63 (estimado ~45), `create-link-handler.ts` 64 (~55), `create-link.ts` 41 (~30), `short-code.ts` 32 (~25), `route.ts` 11 (~10). La diferencia está sobre todo en comentarios de explicación (pensados para el modo tutor) y en partir la validación en funciones cortas (`readText`, `hasValidFormat`, `checkLongUrl`, `checkDescription`) para que cada una se lea sola. No la comprimí para entrar en 200 porque eso empeoraría la lectura; **decide el Manager o el usuario** si se acepta así o si se quitan comentarios en un `refactor(P-6)`.
2. **Nota (no es desviación, para que el Manager la confirme):** el tipo de resultado de `createLink` es por ahora solo `{ kind: "created"; link: Link }`. El plan §5.1 marca `{ kind: "duplicate" }` como "desde P-8", así que lo agrega P-8 cuando haya una prueba que lo pida.
3. **Nota:** el valor de `WWW-Authenticate` (`Basic realm="ShortApp", charset="UTF-8"`) quedó escrito igual en `create-link-handler.ts` y en `proxy.ts` (P-3). Unirlo en una constante exigiría tocar `proxy.ts`, que no está en el mapa de archivos de P-6; lo dejo como posible limpieza para el reviewer.

## Fallo sin explicar
Ninguno.

## Lecciones propuestas
- Una prueba que compara dos valores entre sí (`updatedAt` igual a `createdAt`) puede pasar con un esqueleto vacío porque `undefined` es igual a `undefined`. — Comparar cada valor con el dato esperado exacto hace que el rojo sea real.

## Autorrevisión
**Rondas:** 2 · **Ronda 1:** 1 ❌ (punto 13, tamaño) → sin commit de corrección: depende de una decisión del Manager o del usuario (Desviaciones, punto 1) · **Ronda 2:** 1 ❌ (el mismo punto 13) · **Líneas en la carpeta del código:** 211 (`git diff --stat 93ee96d~1..HEAD -- src`, sin los `*.test.ts`; con las pruebas, 431) (estimación del plan: ~170)

| # | Punto | Resultado | Evidencia |
|---|---|---|---|
| 1 | TDD visible | ✅ | `git log --oneline`: `93ee96d test(P-6)` → `0c3d3be feat(P-6)`; sin refactor. Las pruebas del tester están en `24f850a test(acceptance)` |
| 2 | Rojo leído | ✅ | `npx vitest run src/server/links`: 40/40 fallan por aserción (columna "Razón del rojo"); `npx vitest run tests/acceptance/integration`: 89/89 fallan por aserción (`expected 501 to be …`), no por importación |
| 3 | Verde fresco | ✅ | `vitest run` compila el código actual en cada corrida; la E2E corre contra `next dev`, que recarga el código (ver "Estado de las pruebas") |
| 4 | Ninguna prueba ablandada | ✅ | `git diff --stat 93ee96d 0c3d3be`: solo `route.ts`, `create-link-handler.ts`, `create-link.ts`, `short-code.ts`, `validate-link-input.ts`; ningún archivo de prueba |
| 5 | Sin "solo esta"/"saltar" | ✅ | Búsqueda de `.only`, `.skip`, `it.todo` en `web/src`: 0 |
| 6 | Alcance | ✅ | `git diff --stat 24f850a HEAD`: los 5 archivos de P-6 (plan §3 P-6 y §7.3) y sus 3 pruebas; nada más |
| 7 | Configuración | ✅ | Ningún archivo de configuración cambió en el lote (mismo diff del punto 6) |
| 8 | Interfaces exactas | ✅ | `generateShortCode()`, `generateUniqueShortCode({ generate, exists, maxAttempts? })` con `SHORT_CODE_EXHAUSTED`, `validateLinkInput(body)` con `INVALID_FORMAT`/`TOO_LONG`/`REQUIRED`, `createLink(db, input, { now, generateCode })`, `createLinkHandler(request, { db, adminUser, adminKey, now?, generateCode? })`; cuerpos `UNAUTHORIZED`, `INVALID_BODY`, `VALIDATION_FAILED`, `INTERNAL_ERROR`; `WWW-Authenticate` y `Cache-Control: no-store` exactos; `route.ts` con `POST` como dice el plan. Las 89 del tester (escritas solo con el contrato) pasan |
| 9 | Escapes y opciones | ✅ | Búsqueda en `validate-link-input.ts`: `/^[ \t\n\r]+\|[ \t\n\r]+$/g`, `/[^.]\.[^.]/` y `/\s/` quedaron con sus barras; ninguna expresión usa la bandera `i` (el esquema se compara con `toLowerCase()`). En las pruebas, tabulador, saltos y ñ van con `String.fromCharCode` |
| 10 | Pantalla | ✅ | No aplica (lógica y servidor) |
| 11 | Refactor acotado | ✅ | No hubo commit de refactor |
| 12 | Sin depuración ni código muerto | ✅ | Búsqueda de `console.`, `TODO`, `debugger`, `NOT_IMPLEMENTED` en `web/src`: 0. Toda función nueva se usa |
| 13 | Tamaño | ❌ | 211 líneas contra ~170 estimadas y el límite de ~200 (Desviaciones, punto 1) |
| 14 | Prueba del saboteador | ✅ | Probadas de verdad y devueltas (sin commit): quitar la regla del punto del dominio → fallan "domain without text before/after the dot"; quitar la regla de espacios en medio → falla "TC-047: a space in the middle"; leer `now()` dos veces en `createLink` → falla "now() is read once…" (`15:00:01` contra `15:00:00`); saltarse `isAuthorized` en el manejador → fallan 13 del tester (TC-007, TC-008 y el orden acceso → cuerpo). Por razonamiento (rojo ya visto): sin el bucle de reintentos falla "TC-035: returns the first code that does not exist yet"; sin el `catch` del manejador falla "§5.4 — la base falla (cerrada)…: 500"; sin el `try` de `readJsonBody` fallan los 3 `INVALID_BODY` |
| 15 | Prueba del usuario | ✅ | Sección "Explicación para el usuario" |

STATUS: DONE

# Lote 6
**VS-001 · Fecha:** 2026-12-08 · **Rama:** feature/VS-001-acortar-y-abrir

## Pasos construidos
| Paso | Commits (test → feat → refactor) | Casos de prueba cubiertos | Razón del rojo |
|---|---|---|---|
| P-7 | `a120cc2 test(acceptance)` (del tester, paso de pantalla) → `03e641b feat(P-7)` → `c368c2a refactor(P-7)` | TC-001, TC-004, TC-013, TC-017; estados 4 a 9, 11, 12 y 13 de F-001 §5.2; transiciones de §5.6; Enter en "Descripción" (§5.1); anchos de §5.5 | Corrida antes de editar: `npx playwright test tests/acceptance/e2e/shorten.spec.ts` → las 30 fallan en `expectPostSent`: "el envío hace una petición POST a /api/links (plan §5.5)", `Expected: 1 · Received: 0`, porque en P-4 el envío no hacía nada (el rojo esperado del plan §3 P-7) |

No escribí ninguna E2E propia: las 30 del tester cubren todo lo que pide P-7.

## Explicación para el usuario
### P-7 — Ver la dirección corta y copiarla
Hasta ahora el botón **Acortar** no hacía nada. Ahora el formulario (`web/src/ui/ShortenForm.tsx`) le manda al servidor la dirección larga y la descripción (`POST /api/links`), y según la respuesta muestra una de tres cosas:
- **Enlace creado (201):** vacía los dos campos y muestra la tarjeta del resultado.
- **Datos inválidos (400 `VALIDATION_FAILED`):** pone el mensaje exacto bajo cada campo que falló, con borde rojo, y lleva el foco al primer campo con error.
- **Cualquier otro problema** (sin conexión, error del servidor): muestra el aviso rojo "No se pudo crear el enlace…" y deja el foco en **Acortar**.

Mientras espera, el botón dice "Acortando…", muestra la rueda y no deja mandar el enlace dos veces. No usa el atributo `disabled`, para que el foco no se salga del botón.
- `web/src/ui/ShortUrlResult.tsx` es la tarjeta "Enlace creado": muestra la dirección corta en letra de ancho fijo, el botón **Copiar** (que recibe el foco al aparecer) y la descripción guardada. Al pulsar **Copiar**, escribe la dirección corta en el portapapeles y solo si eso funcionó muestra "Dirección corta copiada.".
- `web/src/ui/Alert.tsx` es el aviso bajo el formulario. Tiene dos tonos: rojo (`danger`), que el lector de pantalla anuncia de inmediato y es el que se usa ahora, y ámbar (`warning`), que llega con el aviso de dirección repetida en P-8.
- Todos los textos nuevos están en `web/src/ui/texts.ts`, y los estilos en `web/public/styles.css`, copiados de la maqueta aprobada y solo con tokens.

## Estado de las pruebas
- Cierre del lote: revisión estática **ok** (`npm run lint` sin avisos; `npm run typecheck` ok) · unitarias e integración **157/157** (`npm test`) · E2E del lote **30/30** (`tests/acceptance/e2e/shorten.spec.ts`) · E2E afectadas **36/36** (`shorten-form.spec.ts` 14, `admin-access.spec.ts` 20, `admin-access-form.spec.ts` 2). Las dos últimas cifras salen de una sola corrida: `npx playwright test tests/acceptance/e2e/shorten.spec.ts tests/acceptance/e2e/shorten-form.spec.ts tests/acceptance/e2e/admin-access.spec.ts tests/acceptance/e2e/admin-access-form.spec.ts` → **66 passed**.
- No corrí `shorten.captures.spec.ts` porque lo corre el Manager (D-019).

## Variables de entorno nuevas
- Ninguna.

## Desviaciones del plan
1. **Tamaño por encima del límite.** Agregué **290 líneas** al código de la app (borré 35, así que el aumento neto es de **255**), contra una estimación de ~160 y un límite de ~200. La decisión es del Manager o del usuario: no recorté líneas a costa de que el código se lea peor.
   | Archivo | Agregadas | Borradas | Estimación del plan |
   |---|---|---|---|
   | `web/src/ui/ShortenForm.tsx` | 122 | 34 | +70 |
   | `web/src/ui/ShortUrlResult.tsx` | 81 | 0 | ~40 |
   | `web/src/ui/Alert.tsx` | 40 | 0 | ~20 |
   | `web/public/styles.css` | 26 | 0 | ~25 |
   | `web/src/ui/texts.ts` | 21 | 1 | ~10 |

   Por qué se pasó:
   - Unas 34 de las 122 líneas del formulario son código que ya existía y solo cambió de sangría, porque ahora el formulario, el aviso y el resultado van juntos dentro de un fragmento `<>…</>`.
   - Los tres iconos SVG de la maqueta (error, advertencia y visto bueno) suman ~25 líneas.
   - Los botones y los campos con muchos atributos ocupan una línea por atributo.
2. **El tono `warning` de `Alert` todavía no tiene prueba.** Lo construí porque el plan dice que `Alert.tsx` trae los dos tonos (§3 P-7), pero ninguna prueba de este lote lo cubre. Lo cubrirá el estado 10 en P-8.
3. **Una línea sin prueba que la vigile:** `buttonRef.current?.focus()` en el error general. La pide F-001 §5.2, estado 11 ("foco en Acortar"), pero las 4 pruebas del estado 11 envían con clic, y con clic el foco ya está en el botón. Solo cambia algo cuando se envía con Enter en "Descripción", y ese caso con error general no tiene prueba. El Manager decide si se lo pide al tester.

## Fallo sin explicar
Ninguno.

## Lecciones propuestas
- La herramienta Edit convierte el escape `…` en el carácter real "…". El texto queda correcto, pero el escape no se conserva. Conviene comprobarlo con `Grep` y el patrón `\x{2026}`, como hice aquí, en vez de suponer que se guardó el escape. Esto confirma lo que ya había notado el tester en `shorten-checks.ts`.

## Autorrevisión
**Rondas:** 2 · **Ronda 1:** 1 ❌ (tamaño, no se corrige con un refactor) y una limpieza → `c368c2a refactor(P-7)` · **Ronda 2:** 1 ❌ (tamaño, va a Desviaciones) · **Líneas en la carpeta del código:** +290 / −35 (estimación del plan: ~160)

| # | Punto | Resultado | Evidencia |
|---|---|---|---|
| 1 | TDD visible | ✅ | `git log --oneline -4`: `a120cc2 test(acceptance)` → `03e641b feat(P-7)` → `c368c2a refactor(P-7)` |
| 2 | Rojo leído | ✅ | Corrida antes de editar: 30/30 fallan por la aserción `expectPostSent` (`Expected: 1 · Received: 0`), no por compilación ni por importación |
| 3 | Verde fresco | ✅ | Cada corrida de Playwright levantó su propio servidor (`[WebServer]` en la salida) sobre el código actual. `vitest run` compila en cada corrida |
| 4 | Ninguna prueba ablandada | ✅ | `git status` antes de `03e641b`: solo `public/styles.css` y los cuatro archivos de `src/ui/`. Ningún archivo de prueba; `tests/acceptance` sin tocar |
| 5 | Sin "solo esta" o "saltar" | ✅ | Búsqueda de `.only(` y `.skip(` en `web/src/ui`: 0 resultados |
| 6 | Alcance | ✅ | `git diff --numstat a120cc2..HEAD`: `ShortenForm.tsx`, `ShortUrlResult.tsx`, `Alert.tsx`, `texts.ts` y `styles.css`, exactamente la lista del plan §3 P-7 |
| 7 | Configuración | ✅ | Ningún archivo de configuración en el diff del punto 6 |
| 8 | Interfaces exactas | ✅ | Identificadores de §5.5: `long-url-error` con `id="longUrl-error"`, `description-error` con `id="description-error"`, `general-error-alert` (`role="alert"`), `short-url-result` (h2), `short-url`, `copy-button`, `copy-status` (`role="status"`), `saved-description`, `aria-busy` y `aria-disabled` sin `disabled`, `aria-describedby` "help error". Textos de §6.1 copiados letra por letra. Las 30 del tester, escritas solo con el contrato, pasan |
| 9 | Escapes y opciones | ✅ | "Acortando…" es U+2026: `Grep "Acortando\x{2026}"` da 1 resultado (la herramienta convirtió el escape en el carácter, que es el correcto). Sin expresiones regulares nuevas |
| 10 | Pantalla | ✅ | (1) El orden es formulario → aviso → resultado, como en la maqueta. (2) Los textos son exactos y las pruebas de texto pasan. (3) Construí los estados 4, 5 a 9, 11, 12 y 13; el 10 es de P-8. (4) No hay valores del dominio con formato aparte de la dirección corta en letra de ancho fijo (prueba de anchos). (5) Solo tokens: buscar `#hex` y `px` en `web/src/ui` da 0 resultados, y el CSS nuevo usa solo `var(--…)`. (6) Los dos botones miden 44 px (`--size-control`), los iconos son `aria-hidden`, los errores llevan texto e icono (no solo color) y el aviso usa `role="alert"`. (7) Las pruebas de 1366, 640, 639 y 320 px pasan, sin desplazamiento horizontal. **Lo que no verifiqué:** el modo oscuro y la captura visual; quedan para las capturas del Manager (D-019) |
| 11 | Refactor acotado | ✅ | `c368c2a`: solo `ShortenForm.tsx`, +4/−3. Un tipo `CreatedLink` en lugar de dos tipos escritos a mano, sin cambiar el comportamiento. Typecheck y 157/157 en verde antes del commit |
| 12 | Sin depuración ni código muerto | ✅ | Búsqueda de `console.`, `TODO` y `debugger` en `web/src/ui`: 0. Todo componente se usa, salvo el tono `warning` de `Alert` (Desviaciones, punto 2) |
| 13 | Tamaño | ❌ | +290/−35 contra ~160 estimadas y el límite de ~200 (Desviaciones, punto 1) |
| 14 | Prueba del saboteador | ✅ | **Probada de verdad y devuelta, sin commit:** al quitar `if (sending) return;` falla "estado 4 — …ni otro clic ni Enter mandan otra petición" (`Expected: 1 · Received: 2`); `git status` quedó limpio después. **Por razonamiento:** sin `fetch` fallan las 30 (el rojo ya visto); sin `autoFocus` en Copiar falla "foco en Copiar" (`expectSuccessState`, TC-001); sin `setCopied(true)` falla "confirmación exacta" (TC-004); sin `.input[aria-invalid]` falla "borde rojo de 2 px"; sin la regla de celular `.result-row` fallan las pruebas de 639 y 320 px. **Sin prueba que falle:** `buttonRef.current?.focus()` (Desviaciones, punto 3) |
| 15 | Prueba del usuario | ✅ | Sección "Explicación para el usuario" |

STATUS: DONE

# Lote 7
**VS-001 · Fecha:** 2026-12-08 · **Rama:** feature/VS-001-acortar-y-abrir

## Pasos construidos
| Paso | Commits (test → feat → refactor) | Casos de prueba cubiertos | Razón del rojo |
|---|---|---|---|
| P-8 | `9e451e2 test(acceptance)` (del tester) + `b53ee39 test(P-8)` → `eda3cc0 feat(P-8)` (servidor) → `f1c9640 feat(P-8)` (aviso en pantalla) · sin refactor | TC-024 a TC-034, TC-049, TC-050; estado 10 de F-001 §5.2 | **Mía:** `npx vitest run src/server/links/normalize-long-url.test.ts` con un esqueleto que devuelve la entrada tal cual → 12 de 18 fallan por el valor, p. ej. `expected 'HTTPS://EJEMPLO.COM/a' to be 'https://ejemplo.com/a'` y `expected 'https://ejemplo.com/a/' to be 'https://ejemplo.com/a'`. Las 6 que pasan vigilan que **no** se normalice de más (`http`/`https`, ruta, parámetros y fragmento con sus mayúsculas, `/` dentro de los parámetros, dirección sin ruta). **Del tester (integración):** lo confirmó el Manager en 9e451e2 (repetida exacta 500, variantes guardadas); con el servidor listo pasaron 32/32. **Del tester (pantalla):** después de `eda3cc0` y con la línea del 409 quitada del formulario (o sea, el formulario de P-7), `npx playwright test tests/acceptance/e2e/shorten.spec.ts -g "estado 10"` → 5 fallan en `expectUi`: `duplicateAlert: 0` (esperado 1), `focus: "shorten-button"` (esperado `long-url-input`) y aparece el error general. El servidor ya respondía el 409 exacto (esa aserción pasó). El sexto, "estado 11 con Enter", ya pasaba desde P-7 |
| P-9 | `9e451e2 test(acceptance)` (del tester) + `99dcc1c test(P-9)` → `02a8e87 feat(P-9)` · sin refactor | TC-041 a TC-046, TC-056, TC-057; estado 3 de F-002 | **Mía:** `npx vitest run src/server/links/reserved-paths.test.ts` con el detector vacío → falla el caso de control: `expected [] to strictly equal [ 'signin' ]`. El caso real pasa desde el inicio, como dice el plan (vigila el futuro). **Del tester (integración):** con el esqueleto de `openShortLinkHandler` (responde 200 vacío), las 22 fallan en el código HTTP: `expected 200 to be 307`, `expected 200 to be 404` y `expected 200 to be 500`. **Del tester (E2E):** lo leí en la ronda 1 de la autorrevisión (ver punto 2): con un sustituto vacío temporal en la ruta, las 4 fallan: TC-041 y TC-056 sin ninguna redirección (`Array []` en lugar del 307) y TC-046 con `status: 200`, sin `Content-Type` ni `Cache-Control` |

No escribí ninguna E2E propia: las del tester cubren el estado 10 y los casos de navegador de P-9.

## Explicación para el usuario
### P-8 — Sin direcciones repetidas
- **`web/src/server/links/normalize-long-url.ts`** (`normalizeLongUrl`) arma la **dirección normalizada**: la misma dirección larga, pero con el esquema y el dominio en minúsculas y sin una barra al final de la ruta. Así, `HTTPS://EJEMPLO.COM/a/` y `https://ejemplo.com/a` quedan iguales y la app las reconoce como la misma. La ruta, los parámetros y el fragmento no cambian, porque en ellos las mayúsculas sí importan.
- **`create-link.ts`** guarda esa dirección normalizada en la columna `normalized_url`. La base tiene una regla que no deja repetir ese valor (el índice único de P-5). Al guardar, se le pide a la base que, si choca con esa regla, no guarde nada y no dé error (`onConflictDoNothing`). Si no se guardó ninguna fila, la respuesta es "repetida". Así también se resuelve el caso de dos pedidos al mismo tiempo: la base deja pasar solo uno.
- **`create-link-handler.ts`** convierte "repetida" en la respuesta **409** `{"error":"DUPLICATE_LONG_URL"}`.
- **`ShortenForm.tsx`**: al recibir el 409, muestra el aviso ámbar "**Esta dirección larga ya está guardada.** No se creó un enlace nuevo.", deja lo escrito en los campos y pone el foco en "Dirección larga" para que el usuario la corrija. Los textos están en `texts.ts`.

### P-9 — Abrir la dirección corta
- **`web/src/server/links/open-short-link-handler.ts`** (`openShortLinkHandler`) atiende a quien abre una dirección corta. Si el código no tiene la forma de un código (6 letras o números), responde de una vez "Enlace no encontrado". Si la tiene, lo busca en la base (con las mayúsculas exactas). Si lo encuentra, responde una **redirección temporal 307** a la dirección larga, con `Cache-Control: no-store`, que le prohíbe al navegador y a la red de Vercel guardarla. Así, cada apertura vuelve a pasar por la app. Si no lo encuentra, responde la página **"Enlace no encontrado"** (404). Si la base falla, responde la página **"No se pudo abrir el enlace"** (500). Las páginas son las mismas que "Acceso restringido" (`renderMessagePageHtml`), con los textos de §6.2.
- **`web/src/app/[shortCode]/route.ts`** es la ruta pública `/{código}`: toma el código de la dirección y llama al manejador. No pide usuario ni clave.
- **`web/src/server/links/reserved-paths.test.ts`** es un vigilante: revisa que ninguna carpeta de la app (`admin`, `api`) ni ningún archivo de `public/` tenga la forma de un código. Si un día se agrega una ruta como `/signin`, la CI queda en rojo antes de publicarla. Su caso de control demuestra que el detector sí encuentra un nombre así.

## Estado de las pruebas
- Cierre del lote: revisión estática **ok** (`npm run lint` sin avisos; `npm run typecheck` ok, ya sin los 2 TS2307) · unitarias e integración **231/231** (`npm test`; antes del lote eran 207 más el archivo de P-9 que no cargaba) · E2E del lote y afectadas **78/78** en una sola corrida: `npx playwright test tests/acceptance/e2e/open-link.spec.ts tests/acceptance/e2e/shorten.spec.ts tests/acceptance/e2e/shorten-form.spec.ts tests/acceptance/e2e/admin-access.spec.ts tests/acceptance/e2e/admin-access-form.spec.ts tests/acceptance/e2e/home.spec.ts` → **78 passed** (incluye `open-link.spec.ts` 4/4 y el grupo del estado 10 6/6). La ruta nueva `[shortCode]` convive con `/`, `/admin` y `/api`: SMOKE-1, TC-005/TC-006 y todas las del panel siguen en verde.
- No corrí `duplicate-open.captures.spec.ts` ni `shorten.captures.spec.ts`, porque los corre el Manager (D-019).

## Variables de entorno nuevas
- Ninguna.

## Desviaciones del plan
- Ninguna. Hay dos cosas que el Manager debe saber:
  1. **Toqué `create-link.test.ts` (mi prueba de P-6) en el commit `test(P-8)`.** Desde P-8, el contrato (§5.1) dice que `createLink` devuelve `created` **o** `duplicate`, así que `result.link` ya no compila sin revisar antes el `kind`. Cambié dos aserciones por `toMatchObject({ kind: "created", link: {…} })`, que exigen lo mismo y además el `kind`. No se ablandó nada, y el cambio fue en el commit de la prueba, no en el `feat`.
  2. **Una línea sin prueba que la vigile:** en `openShortLinkHandler`, la revisión de la forma del código (`SHORT_CODE_SHAPE`). Si la quito, todas las pruebas siguen pasando: un código con otra forma tampoco está en la base y da 404 igual. Solo cambia algo cuando la base está caída y se abre un código con otra forma, que hoy da 404 (fila 2 de §5.4, "no tiene la forma de un código") en lugar de 500. Construí la línea porque el contrato distingue ese caso. El Manager decide si le pide al tester un caso "base cerrada + `aB3x-9` → 404" o si la línea sobra.

## Fallo sin explicar
- **`npm test` agotó el tiempo en 2 de 6 corridas**, siempre en la **primera** prueba de algunos archivos que usan `createTestDb()`:
  - Corrida 1: 5 fallos `Test timed out in 20000ms`, en `short-code.test.ts`, `duplicates.test.ts`, `create-link.test.ts` (acceptance), `schema.test.ts` y `create-link.test.ts`.
  - Corrida 3: 2 fallos `Hook timed out in 10000ms` en el `beforeEach` de `schema.test.ts` y `src/server/links/create-link.test.ts`. Esos archivos no los tocó este lote, salvo el último.
  - Las otras 4 corridas pasaron completas en ~7 s.
  - Las dos fallidas llegaron "en frío": la primera, justo después de crear archivos nuevos; la tercera, justo después de que Playwright cerrara su servidor. Sospecho que el arranque de PGlite en varios procesos a la vez es lento en este Windows (CPU ocupada o el antivirus revisando archivos nuevos), pero no lo investigué.
  - No copié la evidencia a un archivo: solo quedó en la salida de la terminal.

## Lecciones propuestas
- **Leer el rojo E2E antes de crear el archivo de la ruta.** Si se crea el archivo antes, ya no se puede volver al estado anterior: el coder no puede borrarlo y la ruta ya existe. Me pasó en P-9 y lo corregí con un sustituto vacío temporal, que no es igual al 404 por defecto de Next.js. Hay que correr la E2E justo después del commit `test`, antes de escribir la ruta.
- **Para leer el rojo de pantalla en un paso con servidor y pantalla, conviene hacer primero el `feat` del servidor.** Luego se corre la E2E con el formulario todavía viejo: así el rojo muestra exactamente lo que falta en la pantalla (aquí, el aviso en lugar del error general).

## Autorrevisión
**Rondas:** 2 · **Ronda 1:** 1 ❌ (punto 2: no había leído el rojo E2E de P-9) → se corrigió leyéndolo con un sustituto vacío temporal, sin cambiar código ni hacer commits (`git status` limpio después) · **Ronda 2:** 0 ❌ · **Líneas en la carpeta del código:** +100 / −4 (estimación del plan: ~110)

| # | Punto | Resultado | Evidencia |
|---|---|---|---|
| 1 | TDD visible | ✅ | `git log --oneline 9e451e2..HEAD`: `b53ee39 test(P-8)` → `eda3cc0 feat(P-8)` → `f1c9640 feat(P-8)` → `99dcc1c test(P-9)` → `02a8e87 feat(P-9)`, sobre `9e451e2 test(acceptance)` |
| 2 | Rojo leído | ✅ | Columna "Razón del rojo". Después de la corrección de la ronda 1, cada rojo es una aserción exacta (valor, código HTTP o estado de la pantalla) y ninguno es un fallo de importación |
| 3 | Verde fresco | ✅ | Cada corrida de Playwright levantó su propio `next dev` sobre el código actual (líneas `[WebServer]` en cada salida). El puerto 3000 estaba libre. `vitest run` compila en cada corrida |
| 4 | Ninguna prueba ablandada | ✅ | `git diff --stat b53ee39..eda3cc0` y `eda3cc0..f1c9640`: solo código de la app. `git diff --stat 99dcc1c..02a8e87`: `reserved-paths.test.ts` +1/−1 = el detector, que **el plan pide definir dentro del archivo de prueba** (§3 P-9). `tests/acceptance` sin tocar en todo el lote |
| 5 | Sin "solo esta" o "saltar" | ✅ | Búsqueda de `.only(`, `.skip(`, `fit(` y `xit(` en `web/src`: 0 resultados |
| 6 | Alcance | ✅ | `git diff --stat 9e451e2..HEAD`: `normalize-long-url.ts` y su prueba, `create-link.ts`, `create-link-handler.ts`, `ShortenForm.tsx` (P-8) · `open-short-link-handler.ts`, `[shortCode]/route.ts`, `reserved-paths.test.ts`, `texts.ts` (P-9; `texts.ts` también en P-8 para el aviso). Además, `create-link.test.ts` (Desviaciones, punto 1) |
| 7 | Configuración | ✅ | Ningún archivo de configuración en el diff del punto 6 |
| 8 | Interfaces exactas | ✅ | `normalizeLongUrl(longUrl)`, `createLink` → `{ kind: "duplicate" }`, `openShortLinkHandler(shortCode, { db })`, `GET` con `await params`, `duplicate-alert` con `role="status"` y `<strong>`, 409 `{"error":"DUPLICATE_LONG_URL"}`, 307 + `Location` + `no-store`, 404 y 500 en HTML. Las pruebas del tester, escritas solo con el contrato, pasan: 32 + 22 de integración y 10 E2E |
| 9 | Escapes y opciones | ✅ | L-020: búsqueda en `web/src` de U+00A0, U+200B–U+200D, U+FEFF, U+2009 y U+202F: 0 resultados. Búsqueda de `\u` en `web/src`: 0 (no quedó ningún escape roto). Los "·" nuevos de `texts.ts` son U+00B7: los títulos de pestaña pasan contra `String.fromCharCode(0x00b7)` del tester (TC-046 E2E y estado 3 en integración). Las expresiones regulares nuevas (`URL_PARTS`, `SHORT_CODE_SHAPE`, la del detector) no llevan la bandera `i`, y `[A-Za-z0-9]` es exactamente el alfabeto de A-002 |
| 10 | Pantalla | ✅ | (1) Orden formulario → aviso → resultado, igual que la maqueta (`mockup.html`, línea 212: `<p><strong>…</strong> …</p>`). (2) Textos exactos de §6.1 y §6.2, comprobados por las pruebas. (3) El estado 10 de F-001 y los estados 2 y 3 de F-002 están construidos. (4) No hay valores con formato nuevo. (5) No agregué CSS: el aviso usa las clases `.alert` y `.alert-warning`, que ya existían con tokens, y su prueba de estilo pasa. (6) El icono es `aria-hidden` y el aviso lleva texto (no solo color), con `role="status"`. (7) "Enlace no encontrado" a 1366 y 320 px sin desplazamiento horizontal (TC-046 E2E). **Lo que no verifiqué:** el modo oscuro y el aviso a 640 y 320 px; quedan para las capturas del Manager (D-019) |
| 11 | Refactor acotado | ✅ | No hubo refactor: nada que limpiar en los dos pasos |
| 12 | Sin depuración ni código muerto | ✅ | Búsqueda de `console.`, `TODO`, `FIXME` y `debugger` en `web/src`: 0. Todo lo nuevo se usa, y ahora también el tono `warning` de `Alert`, que quedó pendiente en el lote 6 |
| 13 | Tamaño | ✅ | `git diff --shortstat 9e451e2..HEAD -- src public/styles.css :!src/**/*.test.ts` → 7 archivos, **+100 / −4** (estimación ~110, límite ~200). Por archivo: `open-short-link-handler.ts` 41, `normalize-long-url.ts` 14, `ShortenForm.tsx` 13, `texts.ts` 13, `[shortCode]/route.ts` 8, `create-link.ts` 7, `create-link-handler.ts` 4 |
| 14 | Prueba del saboteador | ✅ | **P-8:** sin `.toLowerCase()` fallan TC-025 (unitaria y de integración); sin quitar la barra fallan TC-026, TC-028 y TC-050; sin `onConflictDoNothing` falla TC-024 (500 en lugar de 409); sin `if (!link) return duplicate`, `link` llega vacío y TC-024 da 500; sin el 409 del manejador también falla TC-024; sin la línea del 409 en el formulario fallan las 5 del estado 10 (lo vi en el rojo). **P-9:** sin el 307 fallan TC-042 y TC-057; sin `new URL(…).href` falla "Location en su forma estándar" (`/Forma`, sin ruta, con ñ); sin `no-store` fallan TC-057 y TC-056; sin `if (!link) return 404` falla TC-043 (daría 500); sin el `catch` falla el estado 3 ("nunca lanza"); sin el filtro del detector falla el caso de control. **Sin prueba que falle:** `SHORT_CODE_SHAPE` (Desviaciones, punto 2) |
| 15 | Prueba del usuario | ✅ | Sección "Explicación para el usuario" |

STATUS: DONE

# Ronda 1
**Fecha:** 2026-12-09 · **Rama:** feature/VS-001-acortar-y-abrir · Corrección de la revisión de cierre (D-025)

## Pasos construidos
| Paso | Commits (test → feat → refactor) | Casos de prueba cubiertos | Razón del rojo |
|---|---|---|---|
| R1-1 | `928a174` test → `5ce2f2e` feat · sin refactor | `normalize-long-url.test.ts` (5 casos nuevos: `https:///ejemplo.com/a`, `https:///EJEMPLO.COM/a`, `https://ejemplo.com\a`, `https://ejemplo%2Ecom/a`, puerto 443) y `create-link.test.ts` (4 formas dan `duplicate` frente a `https://ejemplo.com/a` y queda 1 enlace). Los ejemplos viejos siguen en verde | 9 fallos de aserción: `expected 'https:///ejemplo.com/a' to be 'https://ejemplo.com/a'`, igual con `\a`, `%2ecom` y `:443`; y `expected { kind: 'created' } to strictly equal { kind: 'duplicate' }` en las 4 formas |
| R1-2 | `2d2b693` test → `0506057` feat · sin refactor | `create-link-handler.test.ts` (nuevo): `text/plain`, `x-www-form-urlencoded`, `multipart/form-data` y sin encabezado → 400, cuerpo exacto `{"error":"INVALID_BODY"}`, `Cache-Control: no-store`, tabla vacía; `application/json; charset=utf-8`, `Application/JSON` y ` application/json ;charset=utf-8` → 201; sin clave → 401 antes que el 400 | 4 fallos: `expected 201 to be 400`. Los 3 casos de 201 y el de 401 pasaban antes (son controles: el JSON ya se aceptaba y el orden acceso → cuerpo ya existía) |
| R1-3 | rojo = `1d7c3a8` (`test(acceptance)` del tester) → `ef3d3df` feat · sin refactor | `review-round-1.spec.ts`: BRK-U-1 a 320 y 1366 px, BRK-U-2 | Antes de editar: `ancho de la página 498 px en una ventana de 320 px` y `1539 px en una ventana de 1366 px`. BRK-U-2 ya pasaba tras R1-2 (su rojo era el 201 del manejador) |

Nota: `new Request(url, { body: "texto" })` sin `Content-Type` recibe `text/plain;charset=UTF-8` solo, así que mi caso "sin Content-Type" prueba en la práctica `text/plain`. La rama sin encabezado (`?? ""`) usa la misma línea de código y no tiene prueba propia.

## Explicación para el usuario
### R1-1 — Reconocer direcciones repetidas escritas de forma rara
Antes la app comparaba las direcciones cortando el texto a mano, pero el navegador las lee distinto: `https:///ejemplo.com/a`, `https://ejemplo.com\a` y `https://ejemplo%2Ecom/a` llevan al mismo sitio que `https://ejemplo.com/a`, y la app las guardaba como enlaces nuevos. Ahora `normalizeLongUrl` le pide a la herramienta del navegador (`new URL`) que lea la dirección y arma la versión normalizada con esas partes. Así las cuatro formas dan el aviso de "repetida" y solo queda un enlace. Archivo: `web/src/server/links/normalize-long-url.ts`.

### R1-2 — Rechazar envíos que no declaran ser JSON
Otro sitio web podía hacer que tu navegador (ya con tu clave) mandara el formulario como texto plano y creara un enlace sin que lo notaras. Ahora `createLinkHandler` mira el tipo del contenido y solo acepta `application/json` (con o sin `; charset=utf-8`). Si no, responde 400 `INVALID_BODY` y no guarda nada. Primero se revisa la clave (401) y después esto. Archivo: `web/src/server/links/create-link-handler.ts`.

### R1-3 — Que la descripción larga no ensanche la página
Una descripción de una sola palabra muy larga empujaba la tarjeta fuera de la pantalla. Cambié una regla de `styles.css` (`.result-desc`) de `break-word` a `anywhere`, que permite partir la palabra en cualquier punto también al calcular el ancho mínimo de la tarjeta. El texto se parte dentro de la tarjeta, sin desplazamiento horizontal a 320 ni a 1366 px.

## Estado de las pruebas
- Revisión estática: `npm run lint` y `npm run typecheck` ok.
- Unitarias e integración: **248/248** con `npx vitest run --maxWorkers=2` (231 antes del lote, +9 de R1-1, +8 de R1-2). Con `npm test` pasó 240/240 tras R1-1 y 248/248 tras R1-2, pero **al cierre falló 3 veces seguidas por tiempos de espera** (ver "Fallo sin explicar").
- E2E del lote: **3/3** (`review-round-1.spec.ts`). E2E afectadas: **57/57** (`review-round-1`, `shorten`, `shorten-form` y `open-link` juntos).

## Variables de entorno nuevas
- Ninguna.

## Desviaciones del plan
- Ninguna. Las pruebas nuevas (`create-link.test.ts`, `normalize-long-url.test.ts` y el archivo nuevo `create-link-handler.test.ts`) van junto al código, como pide el plan.

## Fallo sin explicar
Después de las E2E, `npm test` (7 archivos en paralelo) falló 3 veces con 7, 11 y 10 pruebas, **todas** por `Hook timed out in 10000ms` o `Test timed out in 20000ms` al arrancar PGlite (`createTestDb`), nunca por una aserción. Un archivo suelto (`src/db/schema.test.ts`) tardó 11,6 s, y `npx vitest run --maxWorkers=2` dio 248/248 en 90 s. Sospecha: la máquina quedó con carga (procesos de Playwright o Chromium que no puedo ver ni detener con mi guarda) y varios arranques de PGlite a la vez pasan el límite. No toqué la configuración. Evidencia: las salidas de esas corridas en esta sesión. El Manager decide si lo revisa (verificar procesos vivos y repetir `npm test`).

## Lecciones propuestas
- `overflow-wrap: break-word` no reduce el ancho mínimo de un elemento dentro de una cuadrícula (`display: grid`) o de `flex`; `anywhere` sí — por qué: la prueba medía la página entera y `break-word` dejaba la tarjeta en 498 px.
- Un `Request` de prueba con cuerpo de texto y sin `Content-Type` recibe `text/plain` solo — por qué: evita creer que se cubrió una rama distinta.

## Autorrevisión
**Rondas:** 2 · **Ronda 1:** 1 ❌ (el cierre con `npm test`, de entorno; no es corregible con un commit `refactor`) · **Ronda 2:** 1 ❌ (el mismo; depende del Manager) · **Líneas en la carpeta del código:** +11 / −11 (estimación del plan: ~20)

| # | Punto | Resultado | Evidencia |
|---|---|---|---|
| 1 | TDD visible | ✅ | `git log --oneline 142eb75..HEAD`: `928a174` test(R1-1) → `5ce2f2e` feat(R1-1) → `2d2b693` test(R1-2) → `0506057` feat(R1-2) → `ef3d3df` feat(R1-3); R1-3 usa el `test(acceptance)` `1d7c3a8` |
| 2 | Rojo leído | ✅ | Columna "Razón del rojo": aserciones exactas de los 3 pasos, corridas antes de editar el código |
| 3 | Verde fresco | ✅ | Cada verde fue una corrida nueva; Playwright levanta su propio servidor con el código actual; BRK-U-1 pasó de 498/1539 px a verde tras editar el CSS |
| 4 | Ninguna prueba ablandada | ✅ | Los commits `feat` `5ce2f2e`, `0506057` y `ef3d3df` solo tocan `normalize-long-url.ts`, `create-link-handler.ts` y `styles.css` |
| 5 | Sin "solo esta" ni "saltar" | ✅ | Búsqueda de `.only`, `.skip`, `xit(`, `fdescribe` en `web/src`: 0 |
| 6 | Alcance | ✅ | Los 3 archivos del plan §4 más 3 de prueba junto al código; nada más |
| 7 | Configuración intacta | ✅ | `git status` limpio; ningún `*.config.*`, `package.json` ni `.github` en los commits del lote |
| 8 | Interfaces exactas | ✅ | Firmas sin cambio; cuerpo exacto `{"error":"INVALID_BODY"}` con `no-store` (probado); el tipo se compara antes del primer `;`, sin espacios y en minúsculas (§5.4) |
| 9 | Escapes y opciones | ✅ | Sin regex nuevas ni banderas `i`; la barra invertida de las pruebas va como `\\` dentro de cadenas |
| 10 | Pantalla | ✅ | (1)-(4) sin cambios: solo cambió una propiedad; (5) ningún color ni tamaño nuevo; (6) sin cambios de contraste ni zonas táctiles; (7) 320 y 1366 px sin desplazamiento (BRK-U-1) y los anchos 640/639/1024 de `shorten.spec.ts` y `shorten-form.spec.ts` en verde |
| 11 | Refactor acotado | ✅ | No hubo commits `refactor` |
| 12 | Sin depuración ni código muerto | ✅ | Búsqueda de `console.log` y `TODO` en `web/src`: 0; la regex vieja `URL_PARTS` se eliminó con su único uso |
| 13 | Tamaño | ✅ | `git diff --shortstat 928a174~1..HEAD -- src public/styles.css :!src/**/*.test.ts` → 3 archivos, **+11 / −11** (estimación ~20) |
| 14 | Prueba del saboteador | ✅ | **R1-1:** si se vuelve a cortar el texto a mano, fallan los 5 casos nuevos de `normalize-long-url.test.ts` y los 4 de `create-link.test.ts`. **R1-2:** si se borra `if (mediaType !== "application/json") return null`, fallan los 4 casos 400 de `create-link-handler.test.ts`. **R1-3:** si `.result-desc` vuelve a `break-word`, fallan BRK-U-1 a 320 y a 1366 px |
| 15 | Prueba del usuario | ✅ | Sección "Explicación para el usuario" |
| — | Cierre del lote en verde | ❌ (entorno) | Lint, tipos, E2E 57/57 y `vitest --maxWorkers=2` 248/248 en verde; `npm test` a secas falló 3 veces por tiempos de espera de PGlite (ver "Fallo sin explicar"). Depende de una decisión del Manager |

**Procesos vivos:** no dejé servidores ni navegadores a propósito (Playwright levanta y cierra el suyo en cada corrida), pero no puedo listar procesos con mi guarda; si `npm test` sigue lento, conviene revisarlos.

STATUS: DONE

# Ronda 2
**Fecha:** 2026-12-09 · **Rama:** feature/VS-001-acortar-y-abrir (corrección de la revisión de cierre, D-026)

## Pasos construidos
| Paso | Commits (test → feat → refactor) | Casos de prueba cubiertos | Razón del rojo |
|---|---|---|---|
| R2-1 (REV-1) | `4c94692` test(R2-1) → `82e34d6` feat(R2-1) | Mis unitarias en `normalize-long-url.test.ts` (ñ, `%C3%B1`, ruta+parámetros+fragmento, `a%2Fb`, `%` mal formado, `%2541`, 400 ñ) y las del tester `integration/review-round-2.test.ts` | Unitarias: 5 de 30 fallan con `expected 'https://ejemplo.com/%C3%B1?q=%C3%B1#%…' to be 'https://ejemplo.com/ñ?q=ñ#ñ'` (y igual en `%2541` y en las 400 ñ). Tester: 6 de 11 fallan, con `expected 500 to be 201` (la dirección de 420 ñ da 500). Los 5 controles pasaban antes, como dice el tester |
| R2-2 (SEC-1) | rojo = `test(acceptance)` `90d1db3` del tester → `6a34b23` feat(R2-2) | `e2e/review-round-2.spec.ts`: 7 respuestas (`/`, `/admin` 401 y 200, POST 201 y 400, código existente 307, inexistente 404) | 7 de 7 fallan: `"x-frame-options": undefined`, `"content-security-policy": undefined`, `"x-content-type-options": undefined`, `"referrer-policy": undefined` (esperados `DENY`, `frame-ancestors 'none'`, `nosniff`, `strict-origin-when-cross-origin`) |
| R2-3 (REV-2 y mutantes) | `c3127c4` test(R2-3) (solo pruebas) | Sin `Content-Type` (bytes, control `null`) → 400 `{"error":"INVALID_BODY"}`, `no-store`, 0 enlaces · `ana@` y `ana:y@` junto a su par guardada → 201 y 2 enlaces · `normalizeLongUrl("https://ana:x@Ejemplo.com/a")` · `isAuthorized("Basic "+base64("anax"),"ana","anax")` = `false` | **Sin rojo, como se esperaba:** el código actual es correcto y las 5 pruebas pasaron al escribirlas. Para que no sean pruebas que no prueban nada, las saboteé una a una (ver autorrevisión, punto 14) y cada una falló por la razón correcta |
| R2-4 (REV-3) | `648c869` feat(R2-4) | SMOKE-1 y las E2E de páginas de mensaje, sin cambios | **Sin rojo:** el plan dice que la marca "se ve igual"; es mover un texto, no cambia comportamiento y no hay prueba nueva en el plan. Lo vigilan SMOKE-1 (`home.spec.ts`) y `admin-access*.spec.ts`, que siguen en verde |

Nota: en R2-3 cambié el ayudante `postLink` de `create-link-handler.test.ts` para aceptar un cuerpo opcional (por omisión es el mismo `BODY`), así los casos viejos no cambian. Dejé el caso `[undefined]` de la ronda 1 como estaba (no se borra nada; el caso nuevo de bytes es el que de verdad vigila el borde).

## Explicación para el usuario
### R2-1 — Las tildes se guardan como tildes
Para saber si una dirección ya existe, la app la "normaliza" (la pone en una forma estándar). Esa forma convertía cada `ñ` en `%C3%B1` (6 caracteres), y una dirección con muchas tildes podía pasar el límite de 2048 y fallar con un error. Ahora, después de normalizar, se le devuelven las tildes a la parte de la dirección que va después del dominio. Si hay un `%` mal formado, se deja como estaba. Archivo: `web/src/server/links/normalize-long-url.ts`.

### R2-2 — Que ningún otro sitio pueda mostrar ShortApp dentro de su página
Cada respuesta de la app ahora lleva 4 "etiquetas" de seguridad que le piden al navegador no mostrar la página dentro de un marco de otro sitio (así nadie puede engañar al dueño para que haga clic en algo escondido), no adivinar el tipo de archivo y no enviar la dirección completa al salir. Se declaran una sola vez en `web/next.config.ts` y valen para todas las rutas.

### R2-3 — Pruebas que faltaban (sin cambiar código)
El reviewer encontró 5 situaciones que el código maneja bien pero que ninguna prueba vigilaba: una petición sin tipo de contenido, direcciones con usuario o clave (`ana@…`) que no deben confundirse con la misma sin usuario, y una clave de acceso sin `:`. Ahora hay una prueba por cada una, para que si alguien rompe esa línea un día, la suite lo avise.

### R2-4 — El nombre "ShortApp" escrito una sola vez
La cabecera y el título de la pestaña del inicio tenían "ShortApp" escrito a mano. Ahora lo toman de `texts.brand`, el único archivo de textos. Se ve igual; si un día cambia el nombre, cambia en todos lados a la vez. Archivos: `web/src/ui/AppHeader.tsx` y `web/src/app/layout.tsx`.

## Estado de las pruebas
- Cierre del lote: revisión estática ok (`npm run lint` y `npm run typecheck`) · unitarias e integración **271/271** (`npx vitest run --maxWorkers=2`; sin "timed out", no hizo falta `--maxWorkers=1`) · E2E del lote **74/74** (`review-round-2`, `review-round-1`, `home`, `admin-access`, `admin-access-form`, `shorten`, `open-link`, con `npx playwright test <archivos>`); el verde de R2-2 y el cierre corrieron con el servidor que Playwright levanta y cierra en cada corrida.

## Variables de entorno nuevas
- Ninguna.

## Desviaciones del plan
- Ninguna.

## Fallo sin explicar
Ninguno.

## Lecciones propuestas
- Una prueba que se escribe para un mutante que el código ya mata pasa a la primera: hay que sabotear la línea a propósito y ver el fallo antes de confiar en ella — el caso `[undefined]` de la ronda 1 parecía cubrir el borde y no lo cubría; solo el saboteo lo mostró.

## Autorrevisión
**Rondas:** 2 · **Ronda 1:** 0 ❌ · **Ronda 2:** 0 ❌ · **Líneas en la carpeta del código:** +16 / −3 (estimación del plan: ~10 de la app más ~15 de configuración que no cuenta)

| # | Punto | Resultado | Evidencia |
|---|---|---|---|
| 1 | TDD visible | ✅ | `git log --oneline main..HEAD`: `4c94692` test(R2-1) → `82e34d6` feat(R2-1); R2-2 usa el `test(acceptance)` `90d1db3` → `6a34b23` feat(R2-2); `c3127c4` test(R2-3); `648c869` feat(R2-4) (sin rojo: movimiento de texto, ver tabla) |
| 2 | Rojo leído | ✅ | Columna "Razón del rojo": aserciones exactas de R2-1 y R2-2, corridas antes de editar; R2-3 y R2-4 sin rojo, explicado |
| 3 | Verde fresco | ✅ | Cada verde fue una corrida nueva; Playwright levanta su servidor (`npm run dev`) en cada corrida y lo cierra; la config de `next.config.ts` se leyó al arrancar |
| 4 | Ninguna prueba ablandada | ✅ | `git diff --stat 4c94692 82e34d6` y el de `feat(R2-2)`/`feat(R2-4)`: solo `normalize-long-url.ts`, `next.config.ts`, `AppHeader.tsx` y `layout.tsx`; ningún archivo de prueba |
| 5 | Sin "solo esta" ni "saltar" | ✅ | Búsqueda de `.only`, `.skip`, `xit(`, `xdescribe` en `web/src`: 0 |
| 6 | Alcance | ✅ | Archivos tocados: los 4 del plan §4 (fila Ronda 2) más 3 de prueba junto al código (`normalize-long-url.test.ts`, `create-link-handler.test.ts`, `admin-auth.test.ts`) |
| 7 | Configuración intacta | ✅ | Solo `web/next.config.ts`, que el plan nombra en R2-2; `git status` limpio; nada de `package.json`, `.github`, `playwright`/`vitest` config ni `eslint` |
| 8 | Interfaces exactas | ✅ | `normalizeLongUrl(longUrl: string): string` sin cambio; los 4 encabezados con nombre y valor exactos del plan §5.4; `source: "/:path*"`; `texts.brand`; `{"error":"INVALID_BODY"}` |
| 9 | Escapes y opciones | ✅ | Sin regex ni banderas nuevas; `ñ` escrita literal en mis pruebas (UTF-8, comprobado: las pruebas fallan y pasan con el valor esperado); sin `\\u` |
| 10 | Pantalla | ✅ | Filas 1 a 7: sin cambios visuales (la marca y el título se ven igual); sin colores ni tamaños nuevos; SMOKE-1 y E2E de acceso, formulario y abrir en verde |
| 11 | Refactor acotado | ✅ | No hubo commits `refactor` |
| 12 | Sin depuración ni código muerto | ✅ | Búsqueda de `console.`, `TODO`, `FIXME` en `web/src`: 0; `withAccents` tiene un solo uso real |
| 13 | Tamaño | ✅ | `git diff --shortstat 4c94692~1..HEAD -- src public/styles.css` suma 80 líneas con las pruebas; de la app (sin `*.test.ts`): `normalize-long-url.ts` +11/−1, `AppHeader.tsx` y `layout.tsx` +5/−2 = **+16 / −3**; `next.config.ts` +11 (configuración, no cuenta) |
| 14 | Prueba del saboteador | ✅ | **R2-1:** si `withAccents` devuelve el texto sin `decodeURI`, fallan los 5 casos de `normalize-long-url.test.ts` y 6 del tester. **R2-2:** si se quita `headers()`, fallan 7 de 7 de `review-round-2.spec.ts`. **R2-3 (saboteos reales, ya revertidos):** quitar `?? ""` → falla solo "R2-3: a request with no Content-Type at all" (500 en vez de 400; el caso viejo `[undefined]` seguía pasando); `credentials = ""` → fallan las 2 de `create-link-handler.test.ts` (409 en vez de 201) y la de `normalize-long-url.test.ts`; borrar `if (separator === -1) return false` → falla la de `admin-auth.test.ts` (`true` en vez de `false`). **R2-4:** si `AppHeader` vuelve a escribir "ShortApp" a mano, nada falla (se ve igual): el valor es de mantenimiento, no de comportamiento |
| 15 | Prueba del usuario | ✅ | Sección "Explicación para el usuario" |
| — | Cierre del lote en verde | ✅ | Lint, tipos, 271/271 y E2E 74/74 |

**Procesos vivos:** no dejé servidores ni navegadores a propósito (Playwright levanta y cierra el suyo en cada corrida), pero no puedo listar procesos con mi guarda; si ves lentitud, conviene revisarlos.

STATUS: DONE
