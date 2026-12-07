# Lote 1 — trabajo A — VS-001
**Fecha:** 2026-12-07

## Resumen
Escribí `SMOKE-1` (P-1, y la CI de P-2 lo corre) en `web/tests/acceptance/e2e/home.spec.ts`, con dos pruebas: el portátil a 1366 × 768 y el ancho mínimo de 320 px. Las comprobaciones viven en `home-checks.ts`, para poder probarlas contra una página de referencia sin copiarlas. El archivo de capturas `home.captures.spec.ts` toma el único estado del inicio en claro y oscuro, a 1366 y 320. Las dos SMOKE-1 fallan **por el título** (`"Create Next App"` en lugar de `"ShortApp"`), no por compilación ni por el servidor: la respuesta 200 sí pasa. Queda un archivo temporal que el Manager debe borrar (ver Preguntas).

## Cobertura
| Caso | Prueba (archivo) | Tipo | Restricción | Resultado (y razón del rojo en el trabajo A) |
|---|---|---|---|---|
| SMOKE-1 (P-1, P-2) | `SMOKE-1 — la página de inicio muestra ShortApp` (`e2e/home.spec.ts`) | E2E, Chromium 1366 × 768 | — | 🔴 `expect.poll(page.title()).toBe("ShortApp")` → recibido `"Create Next App"`. `status()` = 200 pasó antes |
| SMOKE-1 (P-1 "Terminado", design-system principio 1) | `SMOKE-1 — a 320 px de ancho la marca ShortApp se ve completa y sin desplazamiento horizontal` (`e2e/home.spec.ts`) | E2E, 320 × 568 | — | 🔴 la misma aserción de título → `"Create Next App"`. La parte de desbordes se comprobó con daños (punto 9) |
| Capturas (designer) | `captura inicio — {1366,320} — {claro,oscuro}` (`e2e/home.captures.spec.ts`) | Capturas, no aceptación | — | Corre: 4 en rojo por `getByTestId('app-brand')` no encontrado. Se detiene **antes** de capturar, así que no escribió nada en `evidence/`. Se salta en la CI (`process.env.CI`) |

Lo que comprueba cada aserción y su origen:
- `GET /` responde 200: §5.4.
- Título de la pestaña exactamente `ShortApp`: §6.3.
- `<html lang="es-CO">`: §3 P-1.
- `data-testid="app-brand"` con el texto `ShortApp`, comparado con los espacios normalizados como pide §6, y visible: §5.5 y §6.3.
- `data-testid="app-section"` ausente, porque el inicio lleva `AppHeader` sin sección: §5.4 y §5.5.
- A 320 px, `scrollWidth` ≤ `clientWidth`, la marca entera dentro de la ventana y sin recortarse: design-system principio 1 y P-1 "Terminado".

## Resultados de la ejecución
- Pruebas del coder: no aplica (trabajo A).
- Pruebas del tester: 0 en verde / 2 en rojo (`home.spec.ts`), las dos por la razón correcta. Capturas: 4 en rojo por la guarda de la marca, como se espera antes del código.
- Regresión: la CI (la verifica el Manager).
- Evidencia: ninguna guardada (no hay verde todavía). Ruta prevista de las capturas: `_project/slices/VS-001/evidence/capturas/lote-1/inicio-{1366,320}-{claro,oscuro}.png`.

## Fallos
| # | Caso | Clasificación | Cómo reproducirlo | Evidencia |
|---|---|---|---|---|
| — | Ninguno (los rojos son los esperados antes del código) | — | — | — |

## Preguntas para el usuario o el Manager
- **Borrar el archivo temporal** `web/tests/acceptance/e2e/zz-reference.temp.spec.ts` antes del commit `test(acceptance)`. Mi guarda no me deja borrar. Antes de borrarlo, si quiere verificar el punto 9, córralo con `cd web` y luego `npx playwright test tests/acceptance/e2e/zz-reference.temp.spec.ts --reporter=dot`. Resultado esperado: **17 passed**, es decir, la referencia en verde y cada daño en rojo con su razón impresa. Después, confirme con una búsqueda de `zz-reference` que no queda nada.
- **Segunda prueba SMOKE-1 a 320 px:** el plan solo nombra la de 1366. La agregué porque P-1 "Terminado" y el principio 1 de design-system exigen "sin desplazamiento horizontal desde 320 px", y así no queda solo a mano. **Recomiendo dejarla.** Si prefiere solo lo literal del plan, se borra el segundo `test(...)` de `home.spec.ts`.
- **Capturas en la CI:** las salté con `test.skip(!!process.env.CI)` porque en la CI no sirven y escribirían en `_project/`. Si prefiere que la CI las suba como artefacto, se quita esa línea.
- **Para el rojo de la CI (P-2):** el fallo que se verá es `título de la pestaña = ShortApp (plan §6.3)`, con `Expected: "ShortApp"` y `Received: "Create Next App"`, en las dos pruebas SMOKE-1.

## Fallo sin explicar
Ninguno.

## Lecciones propuestas
- Poner las aserciones de una E2E en un módulo propio (p. ej. `home-checks.ts`) y probarlas contra una página de referencia servida con `page.route` + `route.fulfill`. Cada daño se envuelve en `try/catch` y se compara con su mensaje: la prueba de las pruebas se repite en una sola corrida, sin editar entre una y otra. — Categoría Herramienta. Hace el punto 9 barato y reproducible por el Manager.
- Un título con espacios al final no se puede detectar como daño: el navegador limpia `document.title`. Los daños de "título parecido" deben cambiar letras, no espacios de los bordes. — Categoría Herramienta. Evita contar como "no detectado" un daño que no existe para el usuario.

## Autorrevisión
**Trabajo A — Rondas:** 2 · **Ronda 1:** 1 ❌ → el daño "título con espacio final" pasaba en verde. Comprobé que el daño sí estaba activo y que el navegador lo neutraliza (`document.title` quita los espacios), así que lo saqué de la lista. El archivo temporal sigue en disco y lo debe borrar el Manager. · **Ronda 2:** 1 ❌ (punto 9: retirar el temporal), que depende del Manager y está en Preguntas.

| # | Punto | Resultado | Evidencia |
|---|---|---|---|
| 1 | Cada caso con su prueba | ✅ | El lote no tiene `TC` (plan §7.1: SMOKE-1 es la prueba de P-1 y P-2). La búsqueda de `SMOKE-` da `home.spec.ts:7` y `:13`. No hay restricciones duras citadas por P-1 ni P-2 |
| 2 | Solo pruebas del lote | ✅ | Archivos: `home.spec.ts`, `home-checks.ts`, `home.captures.spec.ts` y el temporal `zz-reference.temp.spec.ts`. Nada de `/admin` ni de pasos posteriores, así que no hay archivo `*-later` |
| 3 | Aserciones apoyadas en el contrato | ✅ | Origen de cada una en "Cobertura". No hay estados intermedios |
| 4 | Textos exactos letra por letra, sin invisibles | ✅ | `ShortApp` y `es-CO` sin caracteres especiales. La búsqueda de U+00A0, U+200B a U+200D, U+FEFF, U+2009 y U+202F en `web/tests/acceptance` da 0 resultados |
| 5 | Rechazos con mensaje exacto y nada guardado | ✅ (no aplica) | El lote no tiene pruebas de rechazo |
| 6 | Bordes con valores límite | ✅ | Ancho: el mínimo soportado, 320 (design-system). No se prueba debajo de 320 porque no está soportado. No hay bordes de resultado indefinido ni pruebas viejas reescritas |
| 7 | Rojo por la razón correcta | ✅ | Las 2 pruebas fallan en `home-checks.ts:25`, título `"Create Next App"` ≠ `"ShortApp"`, después de pasar `status()` = 200. No hay errores de compilación ni de servidor. Las aserciones posteriores (lang, marca, sección, desbordes) se vieron en rojo con los daños del punto 9 |
| 8 | Ninguna pasa antes del código | ✅ | 2 de 2 en rojo |
| 9 | Prueba de las pruebas | ❌ (lo cierra el Manager) | La referencia, servida con `page.route` desde el plan, queda en verde a 1366 y a 320. Los 15 daños se vieron en rojo, cada uno por su razón: status 404 y 500 → "GET / responde 200"; título de la plantilla, con sección y en minúscula → "título de la pestaña"; lang `en` y `es` → "idioma"; sin `app-brand`, "Shortapp" y "ShortApp Panel" → "marca de AppHeader"; marca `display:none` → "la marca se ve"; con `app-section` → "inicio sin sección"; a 320, un elemento de 400 px → "sin desplazamiento horizontal" (scrollWidth 400 > 320); marca desplazada con `overflow-x:hidden` → "la marca termina dentro"; marca recortada a 20 px → "la marca no se corta". Corrida: 17 passed. El temporal no lo puedo borrar yo (Preguntas) |
| 10 | Medidas | ✅ | Solo se mide "nada se corta" con la letra de la máquina y sin tolerancia (enteros ≤). Margen en local con la referencia: la marca termina en 78,2 px de 320 y `scrollWidth` 62 = `clientWidth` 62. No se compara con medidas del diseño ni hay transiciones |
| 11 | Variantes y verbos | ✅ | Variantes en prosa de P-1: portátil 1366 y celular 320, cada una con su prueba. Claro y oscuro, a 1366 y 320, en las capturas (4 corridas). No hay frases con varios verbos |
| 12 | Capturas de todos los estados | ✅ | El inicio tiene un solo estado (§5.4) y hay 4 capturas. Cada una fija su tamaño, su `colorScheme`, `scrollTo(0,0)` y `blur()` dentro del propio test, sin preparación compartida |
| 13 | Tipos y lint de las pruebas | ✅ | `npx tsc --noEmit` y `npx eslint tests` (en `web/`) terminaron sin salida, es decir, en verde |
| 14 | Prueba del coder | ✅ | 1366: sí, con lo que pide §3 P-1 (layout con `es-CO`, metadata `ShortApp`, `AppHeader` con `app-brand`). 320: sí, con la cabecera de la maqueta (flex, padding 16). Ningún paso posterior cambia `/` (§5.4: "No tiene más contenido") |
| 15 | Prueba del saboteador | ✅ | Ver la lista de abajo |

Implementaciones equivocadas creíbles para SMOKE-1 y la aserción que atrapa cada una:
- El coder deja el `lang="en"` de la plantilla y solo cambia el título: lo atrapa `toHaveAttribute("lang","es-CO")`.
- Reutiliza el título del panel, `Acortar un enlace · ShortApp`: lo atrapa la igualdad exacta del título.
- Pone `AppHeader section="Panel"` también en el inicio: lo atrapa `app-section` con `toHaveCount(0)`.
- Escribe la marca sin `data-testid` o con `Shortapp`: lo atrapa `toHaveText("ShortApp")`.
- Pone en la cabecera un elemento de ancho fijo que desborda a 320: lo atrapa `scrollWidth ≤ clientWidth`.

STATUS: DONE

# Lote 2 - trabajo A - VS-001
**Fecha:** 2026-12-07

## Resumen
Escribí TC-005 y TC-006 (P-3) en `web/tests/acceptance/e2e/admin-access.spec.ts`: 20 pruebas E2E. Las comprobaciones viven en `admin-access-checks.ts`, para probarlas contra una referencia. Las 20 fallan **por el código HTTP**: `/admin` hoy responde 404, no 401 ni 200. El usuario y la clave salen siempre de `process.env.ADMIN_USER` y `process.env.ADMIN_KEY`; no hay valores escritos. El archivo de capturas `admin-access.captures.spec.ts` toma "Acceso restringido" y el panel de P-3 en 1366, 1024, 640 y 320 px, en claro y en oscuro, desde la app compilada (ajuste aprobado por el usuario). Lo que depende de P-4 (ver el formulario) quedó aparte en `admin-access-later.spec.ts`. Quedan 3 archivos temporales que el Manager debe borrar (ver Preguntas).

**Ajuste aprobado por el usuario durante el lote (capturas):** (1) además de 1366 y 320, se captura en 1024 y 640, en claro y en oscuro, cada estado; (2) las capturas salen de la app compilada (`npm run start`), no de `next dev`, porque en dev aparece el botón "N" de Next.js. No se cambió `playwright.config.ts`. El archivo exige `CAPTURES=1` y `CI=true` y además comprueba que no exista `<nextjs-portal>` (el indicador de dev). Probé esa guarda con un control: en `next dev`, `<nextjs-portal>` sí existe (1 passed).

**Comando exacto para las capturas** (PowerShell, cuando el lote esté en verde; antes, detener cualquier `npm run dev` en el puerto 3000, porque con `CI` no se reutiliza el servidor). Requiere `ADMIN_USER` y `ADMIN_KEY` en `web/.env.local`:
```
cd web
npm run build
$env:CI="true"; $env:CAPTURES="1"; npx playwright test tests/acceptance/e2e/admin-access.captures.spec.ts; Remove-Item Env:CI, Env:CAPTURES
```
Salida: `_project/slices/VS-001/evidence/capturas/lote-2/acceso-restringido-{1366,1024,640,320}-{claro,oscuro}.png` y `panel-p3-{…}-{…}.png` (16 archivos).

## Cobertura
| Caso | Prueba (archivo) | Tipo | Restricción | Resultado (razón del rojo) |
|---|---|---|---|---|
| TC-005 | `abrir /admin sin usuario ni clave: 401 que los vuelve a pedir y "Acceso restringido", sin formulario` (`admin-access.spec.ts`) | E2E 1366 | C-012, D-003 | 🔴 `status` 401 esperado → recibido 404 |
| TC-005 | `recargar /admin sin usuario ni clave los vuelve a pedir (401 con WWW-Authenticate)` | E2E | C-012 | 🔴 401 → 404 |
| TC-005 | `una dirección bajo /admin/ … también se protege y no repite la dirección pedida` (matcher `/admin/:path*`, §5.4; §5.1) | E2E | C-012 | 🔴 401 → 404 |
| TC-005 | `un encabezado Authorization mal formado se trata como sin usuario ni clave` (`Basic` sin nada, base64 inválido, sin `:`, solo `:`) | E2E | C-012 | 🔴 401 → 404 |
| TC-005 | `a 320 px "Acceso restringido" se ve completa y sin desplazamiento horizontal` | E2E 320 | — | 🔴 401 → 404 |
| TC-006 | `con la clave con un carácter de más / de menos / con mayúsculas cambiadas / vacía` (4 pruebas) | E2E | C-012, D-003 | 🔴 401 → 404 |
| TC-006 | `con el usuario con un carácter de más / con mayúsculas cambiadas / usuario y clave intercambiados` (3) | E2E | C-012, D-003 | 🔴 401 → 404 |
| TC-006 | `con la clave configurada seguida de ":" y más texto: 401` (se parte en el primer `:`, §5.1) | E2E | C-012 | 🔴 401 → 404 |
| TC-006 | `con usuario y clave correctos pero con un esquema distinto de Basic: 401` | E2E | C-012 | 🔴 401 → 404 |
| TC-006 | `tras el 401, con el usuario y la clave configurados se ve el panel` (`httpCredentials`: el navegador responde al desafío) | E2E | D-003 | 🔴 200 → 404 |
| TC-006 | `con el usuario y la clave configurados se ve el panel "Acortar un enlace"`, `recargar el panel …`, `a 320 px el panel …` (3) | E2E | D-003 | 🔴 200 → 404 |
| TC-006 | `con el esquema "basic"` y `"BASIC"` (2): esquema sin distinguir mayúsculas, §5.1 | E2E | — | 🔴 200 → 404 |
| TC-006 (parte P-4) | `admin-access-later.spec.ts`: con la clave se ven `shorten-form` y el título de la pestaña `Acortar un enlace · ShortApp`; con una clave distinta, no | E2E | C-012 | No es de este lote: lo guarda el Manager hasta el lote 3 |
| Capturas | `admin-access.captures.spec.ts`: 2 estados × 4 anchos × 2 modos = 16 | Capturas | — | Saltadas sin `CAPTURES=1` (16 skipped en la corrida del lote) |

Origen de las aserciones: 401 y los encabezados exactos `WWW-Authenticate: Basic realm="ShortApp", charset="UTF-8"`, `Content-Type: text/html; charset=utf-8` y `Cache-Control: no-store` (§5.4). El documento de `renderMessagePageHtml`: `lang="es-CO"`, meta viewport, `/styles.css`, título, `app-brand` sin `app-section`, `h1` y `message-text`, más "no repite la dirección" (§5.1). "Sin `<a>`" (§5.5). Textos de §6.1. El panel: 200 (§5.4), `app-section` = `Panel`, `h1` y `page-lead` (§3 P-3, §5.5, §6.1). "Sin formulario" (CA-1). Sin desbordes a 320 (F-001 §5.5).

## Resultados de la ejecución
- Pruebas del coder: no aplica (trabajo A).
- Pruebas del tester: 0 en verde / 20 en rojo, todas por el código HTTP (404), después de pasar `open()` (hay respuesta). Capturas: 16 saltadas.
- Regresión: la CI (la verifica el Manager).
- Evidencia: ninguna guardada (no hay verde todavía).

## Fallos
| # | Caso | Clasificación | Cómo reproducirlo | Evidencia |
|---|---|---|---|---|
| — | Ninguno (los rojos son los esperados antes del código) | — | — | — |

## Preguntas para el usuario o el Manager
- **Borrar 3 archivos temporales** antes del commit `test(acceptance)` (mi guarda no me deja borrar): `web/tests/acceptance/e2e/zz-reference.temp.ts`, `zz-reporter.temp.ts` y **`zz-devcheck.temp.spec.ts`** (este último correría en la CI si se sube). Después, una búsqueda de `zz-` y de `TEMP-TESTER` en `web/tests` debe dar 0 resultados (en los archivos que quedan ya da 0).
- **No subir todavía `admin-access-later.spec.ts`**: es del lote 3 (P-4). Si se sube ahora, la CI queda en rojo.
- **Variables locales:** para correr TC-006 en el portátil hacen falta `ADMIN_USER` y `ADMIN_KEY` en `web/.env.local`. Si faltan, las pruebas fallan con el mensaje "Faltan ADMIN_USER o ADMIN_KEY…", que no es un rojo del código. En mi última corrida ya fallaban por el 404, así que el entorno ya las tenía. No mostré los valores en ningún momento.
- **Cómo se mandan las credenciales (decisión mía; recomiendo dejarla):** el plan §5.6 dice que las E2E pasan las credenciales como `httpCredentials`. Así lo hace una prueba (`tras el 401 …`), que comprueba el desafío real del navegador. Las demás mandan el encabezado `Authorization` con `page.setExtraHTTPHeaders`, que es lo mismo que el navegador envía. El motivo: las credenciales de `httpCredentials` no son visibles para `page.route`, así que, sin esto, la referencia del punto 9 no podía verificar las variantes. Además, así se prueban encabezados exactos (esquema `basic`, `Bearer`, `:` extra) que la ventana del navegador no permite.
- **Captura "panel-p3"**: no es un estado del diseño (el estado 3 necesita el formulario de P-4). La incluí porque este lote construye la cabecera con sección, el título y el texto de apoyo, que el designer puede revisar ya. Si no la quiere, se borra ese `test(...)`.
- **Estado 1 (ventana del navegador)**: no se captura. La dibuja el navegador (F-001 §5.1 A) y Chromium sin pantalla no la muestra.

## Fallo sin explicar
Ninguno.

## Lecciones propuestas
- `page.route` no ve las credenciales de `httpCredentials`, y un 401 servido con `route.fulfill` no dispara la respuesta al desafío (lo comprobé con `send: "always"` y sin él). Para probar la autenticación básica contra una referencia, el encabezado `Authorization` se manda con `setExtraHTTPHeaders`, y se deja una sola prueba con `httpCredentials` para el desafío real. — Categoría Herramienta.
- Para elegir entre la referencia y los daños sin editar entre corridas, sirve `--timeout=<base+n>` leído con `testInfo.timeout`. La base debe ser distinta del valor por defecto (30000); si no, la referencia se activa sola. — Categoría Herramienta.
- Para que las capturas salgan de la app compilada, una aserción de que `<nextjs-portal>` no existe, con su control positivo en dev. — Categoría Herramienta.

## Autorrevisión
**Trabajo A — Rondas:** 2 · **Ronda 1:** 3 ❌ → (a) con `httpCredentials`, la referencia no veía las credenciales: las variantes "clave equivocada" pasaban sin probar la lógica; las cambié a `setExtraHTTPHeaders` y dejé una prueba con `httpCredentials`. (b) Faltaban daños para "sin formulario", "sin el título del panel" y el `lang` del panel: agregué los daños 39 a 41. (c) El lint marcaba `use` como hook de React en el fixture: lo renombré a `provide`. · **Ronda 2:** 1 ❌ (punto 9: borrar los temporales), que depende del Manager y está en Preguntas.

| # | Punto | Resultado | Evidencia |
|---|---|---|---|
| 1 | TC con su prueba | ✅ | La búsqueda de `TC-005` da 5 pruebas y la de `TC-006`, 15 en `admin-access.spec.ts`. C-012 y D-003 (CA-1) están cubiertas por las de 401 y por las de 200 |
| 2 | Solo pruebas del lote | ✅ | `admin-access.spec.ts`, `admin-access-checks.ts`, `admin-access.captures.spec.ts`. Lo de P-4 (formulario y título de la pestaña del panel) está en `admin-access-later.spec.ts`, aparte |
| 3 | Aserciones apoyadas en el contrato | ✅ | Origen en "Cobertura". El título de la pestaña del panel no se afirma en este lote: lo fija P-4 |
| 4 | Textos exactos sin invisibles | ✅ | "·" y las tildes van como escapes `·`, `á`, `ó`. La búsqueda de U+00A0, U+200B a U+200D, U+FEFF, U+2009 y U+202F en `web/tests/acceptance` (sin los temporales) da 0 resultados |
| 5 | Rechazos con mensaje exacto y nada guardado | ✅ | Cada rechazo exige 401, los 3 encabezados exactos y los textos exactos de §6.1. "No se guardó nada" no aplica: `GET /admin` no guarda datos |
| 6 | Bordes con valores límite | ✅ | Clave +1 y −1 carácter, vacía, mayúsculas cambiadas; usuario +1 y con mayúsculas cambiadas; usuario y clave intercambiados; `:` extra (primer `:`); esquema `basic`/`BASIC`/`Bearer`; encabezado mal formado (4 formas); subruta `/admin/x`; 320 px. Sin probar, por no estar definido en el plan: subruta con acceso válido (`/admin/x` con clave da 404 de Next u otra cosa) y variables sin definir en el servidor (no se puede desde E2E; lo cubre la unitaria del coder). No hay pruebas viejas reescritas |
| 7 | Rojo por la razón correcta | ✅ | 20 de 20 fallan en `admin-access-checks.ts` por el `status` (401 o 200 esperado, 404 recibido), y `open()` pasó antes (salida del reporter propio, que se borra). Las aserciones posteriores se vieron en rojo con los daños del punto 9 |
| 8 | Ninguna pasa antes del código | ✅ | 0 en verde de 20 |
| 9 | Prueba de las pruebas | ❌ (lo cierra el Manager) | Referencia escrita solo con el plan (`zz-reference.temp.ts`, con `page.route`), elegida con `--timeout=40000`: **19 passed, 1 skipped**. La saltada es `tras el 401`, porque `route.fulfill` no dispara el desafío; usa el mismo `expectPanel` ya verificado. 41 daños, cada uno visto en rojo con su razón: status 404/403 → "401"; sin `WWW-Authenticate` y realm `Shortapp` → "WWW-Authenticate exacto"; `text/html` → Content-Type; `no-cache` → Cache-Control; lang `en` → idioma; sin viewport → meta viewport; sin `/styles.css` → enlace; título con "-" → título; con `app-section` → sin sección; h1 "Acceso denegado" y dos h1 → h1; "pagina" → texto; marca "Shortapp" → marca; texto oculto → "el texto se ve"; `<a>` → sin enlaces; `page-lead` → texto de apoyo; `shorten-form` → sin formulario; "Acortar un enlace" → sin título del panel; repite la dirección → cuerpo; ancho 400 a 320 → desbordes; aceptar todo → las 14 de rechazo; clave sin mayúsculas → mayúsculas cambiadas; clave por prefijo → +1, −1, vacía y `:`; partir en todos los `:` → `:` extra; esquema sensible → `basic`/`BASIC`; ignorar el esquema → Bearer; solo la clave → usuario +1 y con mayúsculas; usuario sin mayúsculas → usuario con mayúsculas; vacía aceptada → clave vacía; mal formado lanza 500 → mal formado; panel sin sección y "Panel Inicio" → sección; h1 "Acortar enlace" → h1; texto de apoyo distinto → texto de apoyo; panel con "Acceso restringido" → "sin Acceso restringido"; panel desborda → desbordes; recargar el panel da 401 → recargar panel; recargar sin clave da el panel → recargar 401 y mal formado; panel lang `en` → idioma. Los temporales del spec y de los checks se retiraron (búsqueda de `TEMP-TESTER` = 0). Los 3 archivos `zz-` los borra el Manager |
| 10 | Medidas | ✅ | Solo "nada se corta" con la letra de la máquina, sin tolerancia (enteros ≤). No se compara con medidas del diseño ni hay transiciones con tiempo |
| 11 | Variantes y verbos | ✅ | "Sin usuario y clave, o con un usuario o una clave distintos" (CA-1): una corrida por variante (sin nada, 4 de clave, 3 de usuario). "Se vuelven a pedir": `WWW-Authenticate` en cada 401, y además recargar. "Ve el formulario": en el archivo later. Capturas: 2 estados × 4 anchos × 2 modos, cada una en su propia prueba |
| 12 | Capturas de todos los estados | ✅ | Estado 2 a 1366, 1024, 640 y 320, claro y oscuro (estado 1 no capturable, estado 3 es de P-4), más el panel de P-3. Cada prueba fija su tamaño, su `colorScheme`, sus credenciales, `scrollTo(0,0)` y `blur()` dentro de sí misma |
| 13 | Tipos y lint de las pruebas | ✅ | `npx tsc --noEmit` y `npx eslint tests` (en `web/`), sin salida tras las correcciones |
| 14 | Prueba del coder | ✅ | Sí, siguiendo §3 P-3, §5.1, §5.4 y §6.1, también la del desafío con `httpCredentials` (`WWW-Authenticate` + 200 al reintentar). Nada de lo afirmado lo cambia un paso posterior: P-4 agrega el formulario y el título de la pestaña, que no se afirman aquí; `expectPanel` solo exige un h1, que P-4 mantiene |
| 15 | Prueba del saboteador | ✅ | Ver la lista de abajo |

Implementaciones equivocadas creíbles y la aserción que atrapa cada una:
- TC-005: el proxy devuelve 401 sin `WWW-Authenticate` (el navegador no vuelve a pedir): lo atrapa "WWW-Authenticate exacto". Si responde 403 o redirige a otra página: lo atrapa "401". Si el `matcher` es solo `/admin`: lo atrapa la prueba de `/admin/zqmarcador123`. Si la página negada pinta `AppHeader` con "Panel": "sin sección". Si el mensaje queda sin tilde: el texto exacto.
- TC-006: comparar con `toLowerCase`, con `startsWith`, con `split(":")[1]`, revisar solo la clave o lanzar con un base64 inválido: cada uno con la prueba nombrada en el punto 9. El esquema comparado con `startsWith("Basic ")` exacto: lo atrapan las pruebas `basic`/`BASIC`. Un panel sin sección o con otro texto de apoyo: `expectPanel`.

STATUS: DONE
