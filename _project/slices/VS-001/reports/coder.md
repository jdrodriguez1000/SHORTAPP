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
