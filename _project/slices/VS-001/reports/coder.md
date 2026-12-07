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
