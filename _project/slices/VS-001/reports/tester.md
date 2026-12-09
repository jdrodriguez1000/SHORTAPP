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

# Lote 3 - trabajo A - VS-001
**Fecha:** 2026-12-07

## Resumen
Escribí las pruebas de P-4 en `web/tests/acceptance/e2e/shorten-form.spec.ts`: 14 pruebas E2E. Cubren TC-040, el estado 3, los textos exactos de §6.1, los atributos de §5.5, Enter en "Dirección larga" (4 variantes) y las medidas en 5 anchos. Las comprobaciones viven en `shorten-form-checks.ts`, para probarlas contra una referencia. También dejé listo `admin-access-later.spec.ts` (TC-006 con formulario) sin cambiar lo que prueba, y escribí el archivo de capturas del estado 3 (`shorten-form.captures.spec.ts`).

Resultado de la corrida: 15 de 16 pruebas están en rojo por la razón correcta. No existe `shorten-form`, ni `long-url-input`, ni el título de la pestaña del panel. La prueba que pasa está justificada: TC-006 con clave distinta, que vigila algo que ya existe desde P-3. Ninguna prueba depende de P-5 o de pasos posteriores, así que este lote no tiene archivo `*-later` nuevo. Quedan 2 archivos temporales que debe borrar el Manager (ver Preguntas).

## Cobertura
| Caso | Prueba (archivo) | Tipo | Restricción | Resultado (razón del rojo) |
|---|---|---|---|---|
| TC-040 | `TC-040 — el formulario no tiene campo para el código corto: exactamente dos campos de texto, long-url-input y description-input` (`shorten-form.spec.ts`) | E2E 1366 | C-003 (CA-14) | 🔴 `formulario visible (plan §5.5)`: no existe `shorten-form` |
| TC-040 (en cada ancho) | Las 5 pruebas de `anchos` repiten `expectOnlyTwoTextFields` | E2E 1366/1024/640/639/320 | C-003 | 🔴 `formulario visible`: no existe `shorten-form` |
| Estado 3 | `estado 3 — al entrar al panel los dos campos están vacíos, sin errores, sin aviso ni resultado, y el foco está en Dirección larga` | E2E | — | 🔴 `foco inicial en Dirección larga`: no existe `long-url-input` |
| Estado 3 | `estado 3 — al recargar el panel vuelve al estado vacío con el foco en Dirección larga` | E2E | — | 🔴 la misma razón |
| Textos §6.1 | `textos exactos del formulario y título de la pestaña (plan §6.1)` | E2E | — | 🔴 `título de la pestaña = Acortar un enlace · ShortApp`: el título de P-3 es otro |
| Atributos §5.5 | `atributos del formulario, de los campos y del botón (plan §5.5) …` | E2E | — | 🔴 `atributos de §5.5`: todos `null`, porque no hay formulario |
| Transición F-001 §5.6 | `Enter en Dirección larga {con los dos campos vacíos · con una dirección válida y la descripción vacía · con los dos campos llenos y válidos · con una dirección inválida}: no sale ninguna petición a /api/links y el foco pasa a description-input` (4) | E2E | — | 🔴 `existe Dirección larga (plan §5.5)`: no existe `long-url-input` |
| Anchos F-001 §5.5 y design-system §1 | `a {1366,1024,640,639,320} px el formulario cabe sin desplazamiento horizontal, con la tarjeta, los campos y Acortar según su tramo` (5) | E2E | — | 🔴 `formulario visible`: no existe |
| TC-006 (parte P-4) | `admin-access-later.spec.ts` → `con el usuario y la clave configurados se ve el formulario …` | E2E | C-012, D-003 | 🔴 `formulario visible (CA-1)`: no existe `shorten-form` |
| TC-006 (parte P-4) | `admin-access-later.spec.ts` → `con una clave distinta no aparece el formulario aunque ya exista en el panel` | E2E | C-012 | 🟢 Pasa, y es lo correcto: el 401 existe desde P-3. Vigila que el formulario de P-4 no se muestre sin la clave |
| Capturas | `shorten-form.captures.spec.ts`: estado 3 × 4 anchos × 2 modos = 8 | Capturas | — | 8 saltadas (sin `CAPTURES=1`) |

Origen de cada aserción:
- Identificadores, `id`, `name` y atributos (`type="text"`, `inputmode="url"`, `autocomplete="off"`, `autocapitalize="none"`, `spellcheck="false"`, `enterkeyhint` next/go, sin `maxlength`, `novalidate`, botón `type="submit"` sin `disabled`): plan §5.5 y F-001 §5.1.
- Estado 3: F-001 §5.2. Sin `aria-invalid` y con `aria-describedby` solo con la ayuda: plan §5.5. Sin `long-url-error`, `description-error`, `duplicate-alert`, `general-error-alert`, `short-url-result` ni `role="alert"`, y el botón sin `aria-busy`: plan §5.5.
- Textos: plan §6.1. Etiqueta asociada a su campo (nombre accesible exacto): F-001 §5.1 ("etiqueta → campo").
- Enter: plan §5.5 y F-001 §5.6. Se comprueba que no sale ninguna petición a `/api/links`, ningún POST ni ninguna navegación, que la dirección de la página no cambia y que los campos conservan lo escrito. Los dos últimos puntos vienen de "no envía" y de F-001 §5.2 ("los campos conservan lo escrito").
- Medidas, con los valores de design-system y de la maqueta aprobada (`.card`, `.input`, `.btn`, `.actions`, `@container (max-width: 639px)`, que el plan traduce a `@media (max-width: 639px)`):
  - Card con relleno de 24 px, o de 16 px por debajo de 640, y esquinas de 8 px.
  - Campos y botón de 44 px de alto como mínimo; letra de los campos de 16 px.
  - Columna centrada de 640 px como máximo.
  - **Acortar** con su ancho natural y a la izquierda desde 640; a todo el ancho por debajo de 640.
  - Sin desplazamiento horizontal.

## Resultados de la ejecución
- Pruebas del coder: no aplica (trabajo A).
- Pruebas del tester: 1 en verde (justificada) / 15 en rojo, todas por la razón correcta. Capturas: 8 saltadas.
- Regresión: la CI (la verifica el Manager).
- Evidencia: ninguna guardada, porque todavía no hay verde.

**Comando de las capturas** (PowerShell, cuando el lote esté en verde; antes, detener `npm run dev` en el puerto 3000):
```
cd web
npm run build
$env:CI="true"; $env:CAPTURES="1"; npx playwright test tests/acceptance/e2e/shorten-form.captures.spec.ts; Remove-Item Env:CI, Env:CAPTURES
```
Salida: `_project/slices/VS-001/evidence/capturas/lote-3/estado-3-vacio-{1366,1024,640,320}-{claro,oscuro}.png` (8 archivos).

## Fallos
| # | Caso | Clasificación | Cómo reproducirlo | Evidencia |
|---|---|---|---|---|
| — | Ninguno (los rojos son los esperados antes del código) | — | — | — |

## Preguntas para el usuario o el Manager
- **Borrar 2 archivos temporales** antes del commit `test(acceptance)` (mi guarda no me deja borrar): `web/tests/acceptance/e2e/zz-reference.temp.spec.ts` y `zz-reporter.temp.ts`. Si se colaran en un commit, el primero no rompe la CI, porque se salta sin `--timeout=41000` (comprobado: 80 skipped). Para repetir el punto 9 antes de borrarlos: `cd web` y luego `npx playwright test tests/acceptance/e2e/zz-reference.temp.spec.ts --timeout=41000 --reporter=./tests/acceptance/e2e/zz-reporter.temp.ts` → 80 passed. Después, la búsqueda de `zz-` y de `TEMPORAL DEL TESTER` en `web/tests` debe dar 0.
- **D-019 no está en `_persistence/decisions.md` de esta rama** (el último ID es D-015). Tomé los anchos de las capturas (1366, 1024, 640 y 320, en claro y oscuro) del paquete del Manager. Hay que registrarla, si todavía no se hizo.
- **`admin-access-later.spec.ts`:** ya está activo en este lote. Solo cambié el comentario de cabecera y tomé el título de la pestaña de la constante compartida `PANEL_TAB_TITLE`. El valor es el mismo, `Acortar un enlace · ShortApp`, armado con U+00B7. **Recomiendo** renombrarlo a `admin-access-form.spec.ts` con `git mv` en el commit en rojo, porque "later" ya no describe lo que es. Mi guarda no puede mover archivos.
- **Dos grupos que van más allá de la lista literal de P-4:**
  - Los **atributos** (§5.5): P-4 los pide en "Archivos", pero no en "Prueba que va primero".
  - Las **medidas en 5 anchos**: vienen de F-001 §5.5, design-system §1 y la maqueta aprobada. Incluyen el borde 639 / 640 del corte `@media (max-width: 639px)` del plan.

  **Recomiendo dejarlos.** Los atributos son el contrato del teclado del celular, y las medidas son las reglas de estilo que pide el punto 9 de mi lista. Si no se quieren, se borran la prueba `atributos …` y el bloque `anchos`.
- **Riesgo de la hidratación en Enter:** antes de pulsar Enter, la prueba espera `networkidle`, para que React ya tenga su manejador. Si en la CI apareciera un rojo esporádico con la navegación a `/admin?longUrl=…`, sería este caso y no un defecto (lo reporto en el trabajo B).
- **Para el lote 6 (P-7):** "Enter en Descripción envía igual que Acortar" (F-001 §5.1) es un verbo propio que el plan agrupa en el estado 4. Propongo darle su propia prueba en `shorten.spec.ts`.

## Fallo sin explicar
Ninguno.

## Lecciones propuestas
- Las herramientas Write y Edit convierten los escapes `"·"` de TypeScript en el carácter real. Para que un carácter especial quede visible como código en la prueba, se usa `String.fromCharCode(0x00b7)`, y se comprueba con una búsqueda de `fromCharCode` y de `\\u`. — Categoría Herramienta. Las autorrevisiones de los lotes 1 y 2 decían "escapes" y el archivo tenía el carácter real (correcto, pero no era lo que se afirmaba).
- Los locators CSS de Playwright entran en el shadow DOM, donde viven las herramientas de desarrollo de Next.js y `next-route-announcer` (con `role="alert"`). Para contar elementos de la página ("exactamente dos campos", "sin `role=alert`"), se usa `document.querySelectorAll` dentro de `page.evaluate`. — Categoría Herramienta.
- Para probar que una tecla "no envía nada", se registran las peticiones y se cierra la ventana con una petición centinela (`fetch("/styles.css?enter-sentinel=1")`): toda petición previa llega antes que la centinela. No hace falta esperar un tiempo fijo. — Categoría Herramienta.
- Antes de contar un daño, hay que comprobar que de verdad actúa: un daño "sin manejador de keydown" que pasaba el manejador a `keyup` seguía moviendo el foco, y la prueba quedaba en verde. — Categoría Herramienta.

## Autorrevisión
**Trabajo A — Rondas:** 2 · **Ronda 1:** 3 ❌ →
- (a) El daño "Enter sin manejador" no actuaba (keyup hacía lo mismo). Lo cambié por un evento inexistente y lo vi en rojo.
- (b) El conteo de campos usaba locators que entran en el shadow DOM (riesgo con las herramientas de desarrollo de Next). Lo pasé a `document.querySelectorAll` y agregué el daño "campos en otro orden".
- (c) Los escapes `\u` se habían convertido en el carácter real. Los pasé a `String.fromCharCode`.

**Ronda 2:** 1 ❌ (punto 9: borrar los temporales), que depende del Manager y está en Preguntas.

| # | Punto | Resultado | Evidencia |
|---|---|---|---|
| 1 | TC con su prueba | ✅ | La búsqueda de `TC-040` da la prueba propia y las 5 de anchos. TC-006 (parte P-4) está en `admin-access-later.spec.ts`. La restricción dura C-003 tiene su prueba (TC-040); C-012 está en el archivo later |
| 2 | Solo pruebas del lote | ✅ | `shorten-form.spec.ts`, `shorten-form-checks.ts`, `shorten-form.captures.spec.ts`, `admin-access-later.spec.ts` y 2 temporales. Ninguna prueba envía el formulario, ni usa `/api/links` salvo para afirmar que no se llama, ni depende de P-5 o pasos posteriores. No hay archivo `*-later` nuevo |
| 3 | Aserciones apoyadas en el contrato | ✅ | Origen de cada una en "Cobertura". No afirmo lo que hace el envío en P-4 ("no hace nada"), porque P-7 lo cambia |
| 4 | Textos exactos sin invisibles | ✅ | Las etiquetas y el título se arman con `String.fromCharCode(0x00b7)` y `(0x00f3)`; la búsqueda de `fromCharCode` da las líneas 12 y 13 de `shorten-form-checks.ts`. La búsqueda de U+00A0, U+200B a U+200D, U+FEFF, U+2009 y U+202F en `web/tests/acceptance` da 0 resultados |
| 5 | Rechazos con mensaje exacto y nada guardado | ✅ (no aplica) | El lote no tiene pruebas de rechazo nuevas; el rechazo de TC-006 usa `expectAccessDenied` del lote 2, con los textos y encabezados exactos. P-4 no guarda datos |
| 6 | Bordes con valores límite | ✅ | Anchos: 320 (mínimo), 639 (último de celular), 640 (primero de intermedio), 1024 y 1366. Enter con los dos campos vacíos, con la descripción vacía, con los dos llenos y con una dirección inválida. Recarga del estado 3. Lo indefinido no se prueba: Shift+Enter y Enter durante la hidratación. No hay pruebas viejas reescritas (el archivo later solo cambió su comentario y el origen de la constante, que tiene el mismo valor) |
| 7 | Rojo por la razón correcta | ✅ | Reporter propio (temporal), en la ronda 2: TC-040 y los anchos fallan en `formulario visible`; el estado 3 en `foco inicial en Dirección larga` (no existe el campo); los textos en `título de la pestaña`; los atributos en `atributos de §5.5`; Enter en `existe Dirección larga`; el archivo later en `formulario visible (CA-1)`. `expectPanel` pasó antes en todas, así que no es un error de servidor ni de acceso. Las aserciones posteriores se vieron en rojo con los daños del punto 9 |
| 8 | Ninguna pasa antes del código | ✅ | 15 de 16 en rojo. La que pasa (TC-006 con clave distinta) está justificada: protege el 401 de P-3 |
| 9 | Prueba de las pruebas | ❌ (lo cierra el Manager) | La referencia se escribió solo con §5.5, §6.1, design-system y la maqueta, se sirvió con `page.route` y se eligió con `--timeout=41000`: 12 de 12 en verde (TC-040, estado 3, textos, atributos, 3 Enter y 5 anchos). Los 68 daños se vieron en rojo, cada uno con su razón comprobada por regex, y cada uno verificó antes que cambia la página. La lista: campo `shortCode`, textarea, contenteditable, `shortCode` oculto, campo fuera del form, sin testid, otro orden; valor en cada campo, error visible, `aria-invalid` true y false, `describedby` con error y ausente, aviso, error general, resultado, `role=alert`, `aria-busy`; foco en Descripción y sin foco; título con guion, etiquetas sin tilde, etiqueta no asociada o asociada a otro, ayuda 1 distinta, otro id u oculta, ayuda 2 con punto o con otro id, botón "Acortar enlace", dos botones; `maxlength` en cada campo, `type=url`, sin `inputmode`, `autocomplete` on, `autocapitalize` off, `spellcheck` true, `enterkeyhint` cambiados, `name` distinto, sin `novalidate`, botón `disabled`, `type=button`; Enter sin manejador, POST a `/api/links`, POST a `/admin`, cambio de hash, vacía un campo o el otro, foco al botón, envío nativo, sin `preventDefault` con el envío de P-7; relleno 24 en celular y 16 en portátil, esquinas 6, letra 14, campos y botón de 40, botón a todo el ancho en portátil y natural en celular, corte en 600 y en 640, botón centrado, columna de 748, columna a la izquierda, desborde a 320. Corrida: **80 passed**. Los 2 temporales los borra el Manager |
| 10 | Medidas | ✅ | No comparan con medidas que dependan de la letra, salvo "Acortar más angosto que la tarjeta" (en la referencia, unos 100 px frente a 542: margen amplio). Los valores fijos (relleno, esquinas, letra) se leen en un solo `evaluate` y se comparan una vez. Tolerancia de 0,5 px (subpíxeles) para la alineación, el ancho completo y el centrado; en la referencia, las diferencias medidas fueron 0. Los mínimos de 44 px y "sin desborde" son enteros ≤. No hay transiciones con tiempo |
| 11 | Variantes y verbos | ✅ | Enter "no envía" y "pasa el foco": cada uno con su aserción, y 4 variantes de contenido. "Sin errores, sin aviso y sin resultado" (estado 3): cada uno con su conteo. Tramos portátil, intermedio y celular, con sus dos bordes 639 y 640. Capturas: 4 anchos × 2 modos, cada una en su propia prueba |
| 12 | Capturas de todos los estados | ✅ | P-4 construye un solo estado del diseño, el 3. Hay 8 capturas. Cada prueba fija su tamaño, su `colorScheme`, sus credenciales, `scrollTo(0,0)` y el foco explícito en "Dirección larga" (el estado 3 lo pide), comprobado con `toBeFocused`, sin preparación compartida. Además, exige la app compilada (`nextjs-portal` = 0) |
| 13 | Tipos y lint | ✅ | `npx tsc --noEmit` y `npx eslint tests` (en `web/`), sin salida en la ronda 2 |
| 14 | Prueba del coder | ✅ | Sí, siguiendo §3 P-4, §5.5 y §6.1. Las medidas coinciden con la maqueta aprobada (`.card` 24/16, `.input` y `.btn` con `min-height` de 44, `.actions` flex a la izquierda, `.btn-block-mobile` al 100 % por debajo de 640, `.app-main` de 640 centrada). Nada de lo afirmado lo cambia un paso posterior: P-7 agrega envío, errores y resultado, pero no cambia el estado 3, los atributos, Enter en "Dirección larga" ni los dos campos. Las aserciones de "sin X" solo se hacen en el estado 3 |
| 15 | Prueba del saboteador | ✅ | Ver la lista de abajo |

Implementaciones equivocadas creíbles y la aserción que atrapa cada una:
- **TC-040:** el coder deja un `<input name="shortCode">` "para el futuro" o uno oculto con ese nombre: lo atrapan "exactamente dos campos" y "sin control de código corto".
- **Estado 3:** pone `autoFocus` en "Descripción", no pone ninguno o deja `aria-invalid="false"` o un `role="alert"` vacío reservado para errores: lo atrapan `foco inicial` y `estado 3: sin errores`.
- **Textos:** el título de la pestaña con "-" o "|", las etiquetas sin tilde o un `<label>` sin `htmlFor`: lo atrapan `título de la pestaña`, `etiqueta del campo` y `se llama por su etiqueta`.
- **Atributos:** `maxLength={2048}` "por seguridad", `type="url"` (la validación del navegador) o `disabled` en el botón: lo atrapa `atributos de §5.5`.
- **Enter:** `onKeyDown` que mueve el foco sin `preventDefault`, de modo que en P-7 el envío implícito sale: lo atrapa `no envía nada` (daño "sin preventDefault con el envío de P-7"). Un `onKeyUp`, o no hacer nada: lo atrapa `pasa el foco a Descripción`.
- **Medidas:** el corte en `max-width: 640px` o en 600, el botón `width: 100%` siempre o la tarjeta con relleno fijo: lo atrapan las pruebas de 640, 639, 1366 y 320.

STATUS: DONE

# Lote 5 - trabajo A - VS-001
**Fecha:** 2026-12-07

## Resumen
Escribí las pruebas de integración de P-6 ("Acortar y guardar"): **89 pruebas** en dos archivos. `create-link.test.ts` tiene 76 contra `createLinkHandler` + `createTestDb()`, y `short-code.test.ts` tiene 13 (TC-035 y TC-036). Cubren los 28 TC del paso. Los casos viven en módulos aparte (`create-link-cases.ts`, `short-code-cases.ts` y `create-link-support.ts`) para poder correrlos contra una referencia y contra daños sin repetirlos. Después de cada rechazo, cada prueba revisa que la tabla `links` siga vacía.

**Rojo actual:** los dos archivos fallan al cargar, porque no existen `@/server/links/create-link-handler` ni `@/server/links/short-code` (es el rojo que pide el plan). Con una versión vacía del mismo tipo inyectada, **las 89 fallan** en su aserción de contrato (código HTTP, código devuelto o forma del código). Una referencia escrita solo con el plan las pone **89 de 89 en verde**, y 68 daños a propósito se ven en rojo por su razón. No hay pantallas en este lote, así que no hay archivo de capturas. Tampoco hay archivo `*-later`: nada de lo escrito depende de P-7 o de pasos posteriores. `vitest.config.mts` ya incluye `tests/acceptance/integration/**/*.test.ts`, así que no hay que cambiar nada.

## Cobertura
Archivos: `web/tests/acceptance/integration/create-link.test.ts` (CL), `short-code.test.ts` (SC). Todas son de integración (Vitest + PGlite). En el trabajo A, la razón del rojo es la de la corrida con la versión vacía (`createLinkHandler` → `Response` 404 vacía; `generateShortCode` → `""`; `generateUniqueShortCode` → `""`).

| Caso | Prueba (archivo) | Tipo | Restricción | Resultado (razón del rojo) |
|---|---|---|---|---|
| TC-002 | `TC-002 — http://ejemplo.com/viejo …` (CL) | Integración | C-001 | 🔴 `código HTTP 201 (plan §5.4)`: 404 |
| TC-003 | `TC-003 — '  https://ejemplo.com/espacios  ' …` (CL) | Integración | C-015 (recorte) | 🔴 `código HTTP 201` |
| TC-007 | `TC-007 — sin usuario ni clave` + 3 variantes: orden acceso → cuerpo, orden acceso → validación, Basic vacío (CL) | Integración | C-012, D-003 | 🔴 `código HTTP (plan §5.4)`: 404 en lugar de 401 |
| TC-008 | `TC-008 — usuario configurado y clave distinta` + 7 variantes: usuario distinto, mayúsculas, un carácter de más, uno de menos, Bearer, entorno sin definir, entorno vacío (CL) | Integración | C-012, D-003 | 🔴 `código HTTP`: 404 en lugar de 401 |
| TC-009 · TC-010 · TC-011 · TC-012 | Una prueba cada uno (CL) | Integración | C-001 | 🔴 `código HTTP`: 404 en lugar de 400 |
| TC-047 | Espacio en medio + 2 variantes: dos espacios, espacio tras `https://` (CL) | Integración | C-001 | 🔴 `código HTTP`: 404 en lugar de 400 |
| TC-014 · TC-015 | 2047 y 2048 se aceptan (CL) | Integración | C-001, A-009 | 🔴 `código HTTP 201` |
| TC-016 | 2049: `TOO_LONG` (CL) | Integración | A-009 | 🔴 `código HTTP`: 404 en lugar de 400 |
| TC-051 | 2048 con espacios + variante con tabulador y salto de línea (CL) | Integración | A-009 | 🔴 `código HTTP 201` |
| TC-052 | 2049 con espacios + variante con tabulador y salto de línea (CL) | Integración | A-009 | 🔴 `código HTTP`: 404 en lugar de 400 |
| TC-018 | Tres espacios: `REQUIRED` (CL) | Integración | C-004 | 🔴 `código HTTP`: 404 en lugar de 400 |
| TC-019 · TC-020 · TC-021 | 1, 149 y 150 se aceptan; TC-021 también con 150 `ñ` (CL) | Integración | C-004, A-003 | 🔴 `código HTTP 201` |
| TC-022 | 151: `TOO_LONG` + variante con 151 `ñ` (CL) | Integración | A-003 | 🔴 `código HTTP`: 404 en lugar de 400 |
| TC-023 | Se guarda idéntica + comprobación de los puntos de código (sin NFD) (CL) | Integración | C-004 | 🔴 `código HTTP 201` / `se guardó un enlace: 0` |
| TC-037 | Trae `ABCdef` → código propio + variante con `generateCode` fijo en `Zz9Yy8` (CL) | Integración | C-003 | 🔴 `código HTTP 201` |
| TC-038 | `now` = `2027-01-01T04:30:00.000Z` → `createdAt` igual, en UTC (CL) | Integración | C-014 | 🔴 `código HTTP 201` |
| TC-048 | Tabulador y salto de línea + variante con espacio, tabulador, CR y LF (CL) | Integración | C-015 (recorte) | 🔴 `código HTTP 201` |
| TC-053 · TC-054 | Descripción recortada; 150 con espacios se acepta (CL) | Integración | C-004, A-003 | 🔴 `código HTTP 201` |
| TC-055 | 151 con espacios: `TOO_LONG` (CL) | Integración | A-003 | 🔴 `código HTTP`: 404 en lugar de 400 |
| TC-036 | 1000 códigos con forma válida; los 62 caracteres aparecen y casi todos los códigos son distintos; 20 enlaces del manejador con código válido y distinto (SC) | Integración (unidad) | C-003, A-001, A-002 | 🔴 `códigos que no tienen 6 caracteres` / `caracteres usados = el alfabeto` / `los 20 responden 201` |
| TC-035 | 7 de unidad (`generateUniqueShortCode`: primero libre, forzado a repetir, límites 4/5 y 1/2 con `maxAttempts`, `exists` asíncrono) + 3 del manejador (forzado a repetir, `ab3xy9` ≠ `aB3xY9`, agotado → 500) (SC) | Integración (unidad) | C-003 | 🔴 `código devuelto: ''` / `lanza un Error` / `primer enlace: 404` |
| Contrato §5.1 / §5.1.1 / §5.4, sin TC propio | Esquema `HTTPS://` aceptado; `bAsIc`; clave con `:`; `now` por defecto; origen de la petición en `shortUrl`; `generateCode` de `deps`; dos enlaces distintos; campos extra ignorados; dirección vacía y de solo espacios; formato y largo a la vez (manda `INVALID_FORMAT`, 2 casos); los dos campos fallan (3 casos); `INVALID_BODY` (3 casos); JSON que no es objeto (5 casos); campos que no son texto (4 casos); base cerrada → 500; base cerrada + sin clave → 401; base cerrada + inválido → 400 (CL) | Integración | C-001, C-003, C-004, C-012 | 🔴 `código HTTP` en todas |

Origen de cada aserción:
- Código HTTP, cuerpo exacto (`toStrictEqual`, sin campos de más), `Content-Type: application/json`, `Cache-Control: no-store` y `WWW-Authenticate` exacto: plan §5.4.
- "No se guardó nada": la tabla `links` es `[]` después del rechazo (§5.4).
- Valores guardados:
  - `longUrl` recortada y `description` recortada: §5.1.1.
  - `isActive = true`: CA-3.
  - `shortCode` con `/^[A-Za-z0-9]{6}$/`: A-001, A-002.
  - `createdAt = now`: CA-12, §5.3.
  - `updatedAt = createdAt`: §5.3.
  - `normalizedUrl = longUrl`: solo en direcciones que ya están normalizadas (minúsculas, sin barra final), donde vale igual en P-6 y en P-8. En `HTTPS://…` no se afirma.
- Orden acceso → cuerpo → validación → creación: §5.4.
- Nunca lanza (base cerrada → 500): §5.1 y §5.4.
- `SHORT_CODE_EXHAUSTED` y `maxAttempts = 5` por defecto: §5.1.
- "Distingue mayúsculas": §5.3.
- "Elegidos con `crypto.randomInt`": §5.1. De ahí viene la prueba de que aparecen los 62 caracteres. La probabilidad de un falso rojo es de unos 62·e^-97, despreciable.

## Resultados de la ejecución
- Pruebas del coder: no aplica (trabajo A).
- Pruebas del tester (`npx vitest run` sobre los 2 archivos, en `web/`): **2 archivos en rojo**, `Cannot find package '@/server/links/create-link-handler'` y `'@/server/links/short-code'`. Con la versión vacía inyectada: 0 de 89 en verde, cada una en la aserción de la tabla.
- Referencia (solo con el plan): 89 de 89 en verde. Daños: 68, con 92 comprobaciones caso por caso, todas en rojo por la razón esperada (comprobada con expresión regular).
- Duración: la base compartida por archivo deja cada corrida completa en unos 17 s. La primera versión creaba un PGlite por caso y tardaba 325 s.
- Regresión: la CI (la verifica el Manager).
- Evidencia: ninguna guardada, porque todavía no hay verde.

## Fallos
| # | Caso | Clasificación | Cómo reproducirlo | Evidencia |
|---|---|---|---|---|
| — | Ninguno (los rojos son los esperados antes del código) | — | — | — |

## Preguntas para el usuario o el Manager
- **Borrar 1 archivo temporal antes del commit `test(acceptance)`** (mi guarda no me deja borrar): `web/tests/acceptance/integration/zz-reference.temp.test.ts`.
  - Tiene la referencia, la versión vacía y los 68 daños.
  - Si se colara en un commit, la CI **no** se rompe: pasa en verde (4 pruebas, unos 40 s), pero sobra.
  - Para repetir el punto 9 antes de borrarlo: `cd web` y luego `npx vitest run tests/acceptance/integration/zz-reference.temp.test.ts` → 4 passed (usar `--reporter=verbose` para ver la razón de cada rojo).
  - Después, la búsqueda de `zz-` y de `TEMPORAL DEL TESTER` en `web/tests` debe dar 0.
- **Typecheck en rojo hasta que exista el código:** `npx tsc --noEmit` da solo 3 errores TS2307 ("Cannot find module") en los imports de `create-link-handler` y `short-code`, que es lo esperado. Si el commit en rojo corre `npm run typecheck`, fallará por eso. Con P-6 hecho, desaparecen. `npx eslint tests` sale limpio.
- **Las pruebas vacían la tabla `links` de su base PGlite** (`db.delete(links)`) antes de cada caso, para compartir una base por archivo y no tardar 5 minutos. Solo toca la base en memoria de la prueba, nunca datos reales, y no contradice C-005 (que es de la app). Lo digo para que el reviewer no lo confunda con un borrado de la app.
- **Pruebas más allá de los TC literales, todas del contrato §5.1, §5.1.1 y §5.4:**
  - `INVALID_BODY`, JSON que no es objeto y campos que no son texto: son la condición defensiva (a) de P-6.
  - Base cerrada → 500.
  - Orden de las revisiones.
  - `bAsIc` y clave con `:` (reglas de `isAuthorized`).
  - Esquema en mayúsculas.
  - Origen de la petición en `shortUrl`.
  - `now` por defecto.

  **Recomiendo dejarlas**, porque cada una atrapa un daño creíble (ver el punto 15). Si no se quieren, se quitan de `create-link-cases.ts` sin tocar las demás.
- **Sin probar, por diseño** (R-10 y "Bordes que esperan", resultado sin definir): tabulador o salto de línea **en medio** de la dirección, dominio sin punto (`https://ejemplo`), `localhost`, IP, tabuladores al borde de la descripción, emojis en la descripción, `/a//`, y la misma dirección repetida (P-8).

## Fallo sin explicar
Ninguno.

## Lecciones propuestas
- En Vitest, crear un PGlite con sus migraciones tarda unos 4 s. Si cada caso crea el suyo, 89 casos tardan 325 s. Con una base por archivo y la tabla vaciada antes de cada caso, tardan 17 s. Los casos que necesitan cerrar la base usan una propia. — Categoría Herramienta.
- Escribir las pruebas de lógica como una **lista de casos que reciben las funciones** (en lugar de llamar a `it` directamente) permite correr los mismos casos con la función real, con una versión vacía (razón del rojo de cada uno, sin tocar los imports) y con daños, desde un solo archivo temporal, sin reporter propio. — Categoría Herramienta.
- En un generador falso, lanzar un error claro cuando se le piden más valores de los que tiene ("se llamó N veces, solo tenía M") deja ver de inmediato un daño que genera de más. Al contar razones de rojo con expresión regular, hay que incluir ese mensaje. — Categoría Herramienta.

## Autorrevisión
**Trabajo A — Rondas:** 2

**Ronda 1:** 2 ❌ →
- (a) Punto 3: tres pruebas de TC-035 (unidad) exigían que `exists` se llamara **exactamente una vez por código y en ese orden**, y el contrato no dice eso. Las relajé a "los códigos consultados, sin repetidos y en orden de generación". Siguen atrapando el daño "no consulta `exists`" (agregué ese daño: `unique-ignore-exists`).
- (b) Punto 9: 3 daños caían en rojo por una razón correcta que mi expresión regular no esperaba (el generador falso se llamó de más). Amplié la expresión regular.
- Además, la base pasó a ser compartida por archivo, porque las corridas tardaban 325 s.

**Ronda 2:** 0 ❌ (lo único que queda es borrar el temporal, y eso lo hace el Manager).

| # | Punto | Resultado | Evidencia |
|---|---|---|---|
| 1 | TC con su prueba | ✅ | La búsqueda de `"TC-0` en `*-cases.ts` da los 28 TC del paso (002, 003, 007 a 012, 014 a 016, 018 a 023, 035 a 038, 047, 048, 051 a 055). Cada restricción dura del paso tiene su prueba: C-001 (TC-009), C-003 (TC-037, TC-035), C-004 (TC-018), C-012 (TC-007), C-014 (TC-038) y el recorte de C-015 (TC-003, TC-048). C-002 es de P-8 y C-013 la corre el Manager (TC-039) |
| 2 | Solo pruebas del lote | ✅ | `create-link.test.ts`, `short-code.test.ts`, `create-link-cases.ts`, `short-code-cases.ts`, `create-link-support.ts` y 1 temporal. Ninguna prueba crea dos veces la misma dirección en una base (eso es P-8) ni toca pantallas o la redirección. Sin archivo `*-later` |
| 3 | Aserciones apoyadas en el contrato | ✅ | Origen por grupo en "Cobertura". `normalizedUrl` solo se afirma en direcciones ya normalizadas. No se afirma nada que diga "500 por repetida" (P-6 lo deja sin prueba) |
| 4 | Textos exactos sin invisibles | ✅ | Los códigos de error y los encabezados son ASCII copiados de §5.4. Tabulador, LF, CR, `ó` y `ñ` van con `String.fromCharCode`. La búsqueda de U+00A0, U+200B a U+200D, U+FEFF, U+2009, U+202F, tabulador real y `\u` en `integration/` solo da el comentario que lo explica |
| 5 | Rechazos con código exacto y nada guardado | ✅ | Cada rechazo (`unauthorized`, `rejected` y los de `INVALID_BODY`) comprueba el código HTTP, el cuerpo exacto con `toStrictEqual`, el JSON y `no-store`, y `expectNoLinks`. El 401 comprueba además `WWW-Authenticate` exacto. En los de base cerrada no se revisa la tabla (no se puede leer), y en el agotado se comprueba que sigue solo el enlace previo |
| 6 | Bordes con valores límite | ✅ | Dirección: 2047, 2048 y 2049; con espacios y con tabulador o salto de línea alrededor; vacía y de solo espacios. Descripción: vacía, 3 espacios, 1, 149, 150 y 151; con espacios; 150 y 151 `ñ`. `maxAttempts`: 4/5 libres frente a 5/5 existentes por defecto, y 1/2 frente a 2/2. Clave con un carácter de más y de menos. 1000 códigos. Los resultados sin definir no se prueban (ver Preguntas). No reescribí pruebas viejas |
| 7 | Rojo por la razón correcta | ✅ | Con el import real, el rojo es "Cannot find package" (el esperado). Con la versión vacía inyectada desde el temporal (sin tocar los imports reales), las 89 fallan en una aserción de contrato: `código HTTP` en 74, y las otras 15 en `se guardó un enlace`, `los dos responden 201`, `los 20 responden 201`, `códigos que no tienen 6 caracteres`, `caracteres usados`, `código devuelto`, `lanza un Error` y `primer enlace` (404). Tabla completa en la salida verbose del temporal |
| 8 | Ninguna pasa antes del código | ✅ | 0 de 89 en verde con la versión vacía; los 2 archivos reales no cargan |
| 9 | Prueba de las pruebas | ✅ | Referencia escrita solo con §5.1 a §5.4: 89 de 89 en verde. 68 daños, 92 comprobaciones, todas en rojo por su razón, que la expresión regular verifica. **Acceso:** abierto, solo usuario, clave sin mayúsculas, prefijo y sufijo, `undefined` como texto, vacío aceptado, esquema estricto, partir en el último `:`, cualquier esquema, sin `WWW-Authenticate`, otro realm, otro cuerpo. **Orden:** cuerpo antes que acceso, validación antes que acceso, base antes que validación. **Encabezados:** sin `no-store` en el 201 o en los 400, `text/plain`. **Cuerpo:** no-JSON como `{}`, `null` como `INVALID_BODY`, `String()` de campos que no son texto. **Formato:** esquema sensible a mayúsculas, cualquier esquema, sin `new URL`, espacios en medio. **Recorte:** sin recorte, recorte solo de espacios, guardar sin recortar, responder sin recortar. **Largo:** antes del recorte, 2047, 2049, largo antes que formato. **Descripción:** sin recorte, 149, 151, bytes, largo antes del recorte, NFD. **Código:** el del cuerpo, campos del cuerpo esparcidos, ignorar `generateCode`. **Reloj:** hora de Bogotá, reloj de la máquina, `updatedAt` aparte, inactivo. **Respuesta:** origen fijo, `shortUrl` sin `/`, 200, campo `id` de más. **Códigos únicos:** sin revisar si existe, revisión sin mayúsculas, sin try/catch, otro cuerpo del 500. **Generador:** minúsculas, 61 caracteres, constante, 5, 7, con `-_`. **`generateUniqueShortCode`:** 6 o 4 intentos, otro mensaje, sin `await`, ignora `maxAttempts`, genera de más, ignora `exists` |
| 10 | Medidas | ✅ (no aplica) | No hay pantallas ni medidas. Lo único con tiempo, el `now` por defecto, se comprueba entre un antes y un después tomados en la misma prueba |
| 11 | Variantes y verbos | ✅ | CA-2: "sin usuario y clave, o alguno distinto" → sin encabezado, usuario distinto y clave distinta. CA-5: vacía, sin esquema, ftp, `javascript:`, solo esquema y espacios en medio. A-009: "espacios, tabuladores y saltos de línea" → una variante con espacios y otra con tabulador y LF (y CR en TC-048). El orden "acceso → cuerpo → validación → creación" tiene un caso por cada par |
| 12 | Capturas | ✅ (no aplica) | P-6 no tiene pantallas |
| 13 | Tipos y lint | ✅ | `npx eslint tests`: sin salida. `npx tsc --noEmit`: solo 3 TS2307 por los módulos de P-6 que todavía no existen (esperado; ver Preguntas) |
| 14 | Prueba del coder | ✅ | Sí, siguiendo §3 P-6, §5.1, §5.1.1, §5.3 y §5.4. Para que pasen, `createLink` debe usar `generateUniqueShortCode` (agotado → 500): §5.4 lo pide ("códigos agotados" → 500). Nada lo cambia un paso posterior: P-8 cambia `normalizedUrl` (solo se afirma en direcciones ya normalizadas, donde no cambia) y agrega el 409 (ninguna prueba repite una dirección) |
| 15 | Prueba del saboteador | ✅ | Ver la lista de abajo |

Implementaciones equivocadas creíbles y la aserción que atrapa cada una:
- **TC-002:** `shortUrl` con un dominio fijo o sin `/`, o la respuesta con `id` de más: lo atrapa `cuerpo exacto del 201` (más el caso del origen `localhost`).
- **TC-003 y TC-048:** se valida lo recortado pero se guarda lo escrito, o se recortan solo los espacios: lo atrapan `longUrl guardada` y `código HTTP 201`.
- **TC-007:** el manejador lee el cuerpo antes del acceso: lo atrapa `código HTTP` en "orden acceso → cuerpo".
- **TC-008:** se compara solo el usuario, o la clave sin mayúsculas: lo atrapa `código HTTP` (401).
- **TC-009 a TC-012:** `/^https?:\/\//` sin la `i`, o cualquier `xxx://`: lo atrapan el caso `HTTPS://` y TC-010. Sin `new URL`: lo atrapa TC-012.
- **TC-014 a TC-016:** `>= 2048` en lugar de `> 2048`: lo atrapa TC-015.
- **TC-051 y TC-052:** el largo medido antes del recorte: lo atrapa TC-051.
- **TC-047:** solo `new URL`, que acepta `a b`: lo atrapa `código HTTP` (400).
- **TC-018 a TC-022:** `Buffer.byteLength`: lo atrapa TC-021 con `ñ`. `.trim()` ausente: lo atrapan TC-018 y TC-053.
- **TC-023:** se guarda con `normalize("NFD")`: lo atrapa `puntos de código`.
- **TC-053 a TC-055:** el máximo contado antes de recortar: lo atrapa TC-054.
- **TC-037:** `insert({...body})` o usar `body.shortCode`: lo atrapan `código enviado se ignora` y `campos que no son longUrl … se ignoran`.
- **TC-038:** `createdAt` en hora de Bogotá guardada como UTC, o `new Date()` en lugar de `deps.now`: lo atrapa `createdAt = now() en UTC`.
- **TC-035:** no revisar si el código existe (choca con el índice → 500), revisar sin distinguir mayúsculas, o reintentar 6 veces: lo atrapan `código HTTP del segundo`, `shortCode del segundo` y `lanza un Error`.
- **TC-036:** `randomInt(61)` (le falta el último carácter), un alfabeto solo de minúsculas o un código fijo: lo atrapa `caracteres usados = el alfabeto completo`.

STATUS: DONE

# Lote 6 - trabajo A - VS-001
**Fecha:** 2026-12-08

## Resumen
Escribí las pruebas de aceptación de P-7 ("Ver la dirección corta y copiarla"): **30 pruebas E2E** en `web/tests/acceptance/e2e/shorten.spec.ts`. Los escenarios viven en `shorten-checks.ts`, para poder correrlos contra una referencia y contra daños. Cubren:
- TC-001, TC-004, TC-013 y TC-017.
- Los estados 4 a 9, 11, 12 y 13.
- Las transiciones de F-001 §5.6.
- Enter en "Descripción" (la prueba propia aprobada por el usuario).
- La regla "los mensajes siguen visibles mientras se escribe".
- Las reglas de estilo de la maqueta para el error de campo, el error general y el resultado.

También escribí el archivo de capturas `shorten.captures.spec.ts`: 10 estados × 4 anchos × 2 modos = 80 capturas.

**Rojo actual:** las 30 fallan en la misma aserción, «el envío hace una petición POST a /api/links (plan §5.5)». Es el rojo que pide el plan: el envío no hace nada. Una referencia escrita solo con el plan, que usa la API real de P-6, las pone **30 de 30 en verde**, y **70 daños** a propósito se ven en rojo, cada uno por su razón. Ninguna prueba depende de P-8 o de pasos posteriores, así que no hay archivo `*-later`. Quedan 2 archivos temporales que debe borrar el Manager (ver Preguntas).

## Cobertura
Archivos: `shorten.spec.ts` (las pruebas), `shorten-checks.ts` (los escenarios y las comprobaciones; reutiliza `openPanel`, los textos y los campos de `shorten-form-checks.ts` sin cambiarlo) y `shorten.captures.spec.ts`. Todas son E2E en Chromium. El ancho es 1366 × 768, salvo las 4 pruebas de anchos.

| Caso | Prueba (`shorten.spec.ts`) | Tipo | Restricción | Resultado (razón del rojo) |
|---|---|---|---|---|
| TC-001 (CA-3) | `TC-001 — acortar https://ejemplo.com/articulo con «Artículo de prueba»: …` | E2E | C-001, C-003 | 🔴 `el envío hace una petición POST a /api/links (plan §5.5)`: Expected 1, Received 0 |
| TC-004 (CA-4) | `TC-004 — pulsar Copiar deja en el portapapeles exactamente la shortUrl mostrada …` | E2E con permiso de portapapeles | — | 🔴 la misma. Antes, `prepareClipboard` pasó: el portapapeles de la prueba funciona (R-4) |
| TC-004 · estado 13 | `TC-004 — pulsar Copiar otra vez …` · `estado 13 — si el portapapeles rechaza la escritura, no aparece la confirmación` | E2E | — | 🔴 la misma |
| TC-013 (CA-5) | `TC-013 — Dirección vacía: 400 VALIDATION_FAILED exacto, …` | E2E | C-001 | 🔴 la misma |
| TC-017 (CA-7) | `TC-017 — Descripción vacía: 400 VALIDATION_FAILED exacto, …` | E2E | C-004 | 🔴 la misma |
| Estados 5 a 9 | `estado 5 — Dirección sin esquema` · `estado 6 — Dirección de 2049 caracteres` · `estado 7 — Descripción de solo espacios` · `estado 8 — Descripción de 151 caracteres` · `estado 9 — los dos campos vacíos` · `estado 9 — con Enter en Descripción …` | E2E | C-001, C-004, A-003, A-009 | 🔴 la misma |
| Estados 5 a 9 (estilo) | `estados 5 a 9 — el campo con error lleva borde rojo de 2 px …` | E2E | — | 🔴 la misma |
| Plan §5.5 punto 6 | `los mensajes de campo siguen visibles mientras se escribe y se borra, sin enviar nada` · `el error general sigue visible mientras se escribe y se borra, …` | E2E | — | 🔴 la misma |
| Estado 4 | `estado 4 — con la respuesta retenida: «Acortando…», aria-busy y aria-disabled, foco en el botón, y ni otro clic ni Enter mandan otra petición` | E2E | edge-cases §7 (doble envío) | 🔴 la misma |
| F-001 §5.1 | `Enter en Descripción envía igual que Acortar: pasa por «Acortando…», crea el enlace y muestra la descripción guardada` | E2E | — | 🔴 la misma |
| Estado 11 | `estado 11 — {sin respuesta (la petición se corta) · 500 INTERNAL_ERROR · 401 UNAUTHORIZED · 400 INVALID_BODY}: …` (4) y `estado 11 — el error general es un Alert danger …` | E2E | — | 🔴 la misma |
| F-001 §5.6 "Nuevo envío" | `nuevo envío tras {un resultado · copiar · el error general · errores de campo}: … desaparece al pulsar Acortar, antes de la respuesta` (4) | E2E | — | 🔴 la misma |
| F-001 §5.5 (anchos) | `a {1366, 640, 639, 320} px la dirección corta va en letra monoespaciada de su tamaño, no se corta, y Copiar va según su tramo` (4) | E2E | — | 🔴 la misma |
| Capturas | `shorten.captures.spec.ts`: estados 3, 4, 5, 6, 7, 8, 9, 11, 12 y 13 × 1366/1024/640/320 × claro/oscuro = 80 | Capturas | — | 80 saltadas (sin `CAPTURES=1` y `CI=true`) |

Origen de cada aserción:
- **Petición (TC-001):** `POST /api/links` con `Content-Type: application/json` y cuerpo exacto `{ longUrl, description }` = lo escrito (§5.4).
- **Respuestas de rechazo:** 400 con cuerpo exacto `{"error":"VALIDATION_FAILED","fields":{…}}`, con solo los campos que fallan (§5.4). Los mensajes se copiaron letra por letra de §6.1.
- **Error de campo:** `aria-invalid="true"`, el error con `id` `longUrl-error` / `description-error`, y `aria-describedby` = "ayuda error". Sin error: sin `aria-invalid` y con `aria-describedby` = ayuda (§5.5). El foco va al primer campo con error (§5.5 punto 3; F-001 §5.2).
- **Lo escrito se conserva** en los errores y mientras envía (§5.5 punto 1; F-001 §5.2).
- **Estado 4:** texto `Acortando…` (U+2026), `aria-busy="true"`, `aria-disabled="true"`, **sin** el atributo `disabled`, rueda `aria-hidden="true"` y el foco en el botón. Ni otro clic ni Enter mandan otra petición (§5.5; F-001 §5.2 y §5.6). La respuesta se retiene con `page.route` y se libera después de comprobar, sin esperas fijas (§3 P-7).
- **Estado 11:** las 4 variantes de §5.5 punto 5 (401, 400 `INVALID_BODY`, 500 y fallo de red), con los cuerpos exactos de §5.4. Se comprueban el texto exacto, `role="alert"`, el foco en Acortar y los campos con lo escrito.
- **Estado 12:**
  - `short-url` es igual, carácter por carácter, a la `shortUrl` de la respuesta 201, que es el origen + `/` + `[A-Za-z0-9]{6}` (CA-3, §5.4 y §5.5).
  - `saved-description` es la `description` de la respuesta (§5.5). En la prueba de Enter se escribe con espacios alrededor y se exige la versión sin ellos (§5.1.1).
  - El h2 es `Enlace creado`, y se ven las etiquetas `Dirección corta` y `Descripción` (§6.1).
  - Los dos campos quedan vacíos, el foco va a Copiar y no queda texto seleccionado (§3 P-7 "Reescribe campos").
  - No hay confirmación antes de copiar (§5.5).
- **Estado 13:** el portapapeles contiene exactamente la `shortUrl` mostrada (CA-4). Antes del clic se deja un texto centinela, así que no copiar también se ve en rojo. Aparece `Dirección corta copiada.` con `role="status"`, el foco se queda en Copiar y el botón sigue diciendo "Copiar". Si se pulsa otra vez, la confirmación sigue visible. Si el portapapeles rechaza la escritura, no aparece nada (§5.5; F-001 §5.2).
- **Estilos** (maqueta aprobada, tokens de "Grafito" en modo claro):
  - El campo con error tiene un borde de 2 px sólido `#B91C1C`; el otro campo conserva 1 px `#71717A`; el mensaje va en `#B91C1C`.
  - El Alert danger tiene un borde de 1 px `#FCA5A5` con el izquierdo de 4 px, fondo `#FEF2F2` y texto `#B91C1C`.
  - La dirección corta va en `Cascadia Mono` (la primera de la lista), con peso 600: 22 px desde 640 y 18 px por debajo.
  - Por debajo de 640, Copiar va debajo de la dirección, a todo el ancho (igual que Acortar). Desde 640, tiene su ancho natural ("unos 100 px", F-001 §5.5).
  - No hay desplazamiento horizontal y la dirección corta no se corta.
- **Datos:** cada dirección que se crea de verdad es única por corrida (`?run=<marca>`, §5.6). La de TC-001 queda como `https://ejemplo.com/articulo?run=…`. Los bordes: 2049 caracteres (A-009 + 1) y 151 (A-003 + 1, contados como puntos de código). El módulo lanza un error si se arman con otro largo.

## Resultados de la ejecución
- Pruebas del coder: no aplica (trabajo A).
- Pruebas del tester (`cd web` y luego `npx playwright test tests/acceptance/e2e/shorten.spec.ts`): **0 en verde / 30 en rojo**, todas en `el envío hace una petición POST a /api/links (plan §5.5)`. Capturas: 80 saltadas.
- Referencia y daños (temporal): 30 de 30 en verde con la referencia; 70 de 70 daños en rojo por su razón (100 passed en el temporal).
- Regresión: la CI (la verifica el Manager).
- Evidencia: ninguna guardada, porque todavía no hay verde.

**Comando de las capturas** (PowerShell, cuando el lote esté en verde; antes, detener `npm run dev` en el puerto 3000):
```
cd web
npm run build
$env:CI="true"; $env:CAPTURES="1"; npx playwright test tests/acceptance/e2e/shorten.captures.spec.ts; Remove-Item Env:CI, Env:CAPTURES
```
Salida: `_project/slices/VS-001/evidence/capturas/lote-6/estado-{3-vacio, 4-enviando, 5-direccion-invalida, 6-direccion-demasiado-larga, 7-descripcion-vacia, 8-descripcion-demasiado-larga, 9-dos-campos, 11-error-general, 12-exito, 13-copiada}-{1366,1024,640,320}-{claro,oscuro}.png` (80 archivos). Los estados 12 y 13 crean enlaces de verdad en la base que use la app compilada; todos tienen direcciones únicas.

## Fallos
| # | Caso | Clasificación | Cómo reproducirlo | Evidencia |
|---|---|---|---|---|
| — | Ninguno (los rojos son los esperados antes del código) | — | — | — |

## Preguntas para el usuario o el Manager
- **Borrar 2 archivos temporales** antes del commit `test(acceptance)` (mi guarda no me deja borrar): `web/tests/acceptance/e2e/zz-reference.temp.spec.ts` y `zz-reporter.temp.ts`.
  - Si se colaran en un commit, la CI no se rompe: el primero se salta sin `--timeout=41000` (comprobado: 180 skipped, junto con las capturas).
  - Para repetir el punto 9 antes de borrarlos: `cd web` y luego `npx playwright test tests/acceptance/e2e/zz-reference.temp.spec.ts --timeout=41000 --reporter=./tests/acceptance/e2e/zz-reporter.temp.ts` → 100 passed.
  - Después, la búsqueda de `zz-` y de `TEMPORAL DEL TESTER` en `web/tests` debe dar 0.
- **"0 enlaces guardados" en TC-013 y TC-017:** una E2E no puede contar la tabla, porque la base de desarrollo se reutiliza y ninguna E2E la supone vacía (§5.6). Lo que sí comprueba es la respuesta 400 con el cuerpo exacto del contrato y que no aparece ningún resultado. El "no se guardó nada" del servidor ya lo vigilan las pruebas de integración de P-6 (TC-009 a TC-012, TC-018 y la dirección vacía, que cuentan la tabla después de cada rechazo). **Recomiendo aceptarlo así.**
- **Pruebas más allá de la lista literal de P-7, todas del contrato:**
  - Estados 5 a 8 por separado.
  - Las 4 variantes del error general (§5.5 punto 5).
  - "Siguen visibles mientras se escribe" (§5.5 punto 6).
  - Copiar dos veces y Copiar que falla (F-001 §5.2 y §5.5).
  - Las reglas de estilo de la maqueta.
  - Los anchos 1366, 640, 639 y 320 del resultado.

  **Recomiendo dejarlas:** cada una atrapa un daño creíble (ver el punto 15). Si no se quieren, se quitan de `shorten.spec.ts` sin tocar las demás.
- **Colores solo en modo claro:** las pruebas de estilo leen los tokens del modo claro. El modo oscuro lo revisa el designer con las capturas (F-001 §5.6 lo asigna a captura).
- **Para el lote 7 (P-8):** propongo agregar en `shorten.spec.ts` "nuevo envío tras el aviso de repetida: el aviso desaparece al enviar" (F-001 §5.6), junto con el estado 10. Hoy no se puede escribir: hasta P-8, un 409 es "error general" (§5.5 punto 5).
- **Sin probar, por diseño** (resultado sin definir o fuera del alcance): un mensaje cuando copiar falla (VS-003), Shift+Enter, y lo que hace el teclado del celular (F-001 §5.7, lo confirma el dispositivo).

## Fallo sin explicar
Ninguno.

## Lecciones propuestas
- En Playwright, un botón con `aria-disabled="true"` no se puede pulsar con `click()` normal: la comprobación de "habilitado" lo trata como deshabilitado y espera. Para probar que "otro clic no envía", se usa `click({ force: true })`, que manda los mismos eventos de ratón. — Categoría Herramienta.
- Para que una prueba de pantalla falle por "el envío no hace nada" y no por un tiempo de espera sin mensaje, se registran las peticiones con `page.on("request")` y se exige el conteo con `expect.poll(…, { message })`. No se usa `waitForResponse`. — Categoría Herramienta.
- Una referencia de la pantalla servida con `page.route` en `/admin`, que llama a la API real de un paso anterior, permite probar las pruebas de un paso de pantalla sin leer ni tocar el código de la app. — Categoría Herramienta.
- Los datos de borde con largo fijo (151 caracteres, 2049) se arman con el largo calculado (`151 - prefijo.length`) y una guarda que lanza un error si no cuadran. Escrito a mano, el prefijo se contó mal (18 en lugar de 20) y la prueba pasaba igual, porque 153 también es "demasiado larga". — Categoría Herramienta.

## Autorrevisión
**Trabajo A — Rondas:** 2

**Ronda 1:** 1 ❌ →
- Punto 6: `DESCRIPTION_151` tenía 153 caracteres (prefijo contado a mano). Ahora el largo se calcula y una guarda lanza un error si no es 151 (y 2049 en la dirección).
- Además, en las capturas, el desplazamiento arriba va después del foco explícito, con una aserción de `scrollY = 0`.

**Ronda 2:** 0 ❌ (lo único que queda es borrar los temporales, y eso lo hace el Manager).

| # | Punto | Resultado | Evidencia |
|---|---|---|---|
| 1 | TC con su prueba | ✅ | La búsqueda de `TC-0` en `shorten.spec.ts` da TC-001, TC-004 (2), TC-013 y TC-017. Cada restricción dura citada tiene la suya: C-001 (TC-013), C-003 (TC-001: código de 6 de a-z, A-Z, 0-9 generado por la app) y C-004 (TC-017) |
| 2 | Solo pruebas del lote | ✅ | `shorten.spec.ts`, `shorten-checks.ts`, `shorten.captures.spec.ts` y 2 temporales. Nada usa el 409, el aviso de repetida ni la redirección (P-8 y P-9). `duplicate-alert` solo se afirma en 0. Sin archivo `*-later` |
| 3 | Aserciones apoyadas en el contrato | ✅ | Origen por grupo en "Cobertura". El estado intermedio (enviando) se comprueba con lo que se ve en ese momento (texto, atributos, campos con lo escrito, sin resultados anteriores), no solo con "no cambió". Lo que el contrato no fija no se exige: el valor de `aria-busy` fuera del envío (ausente o `false`), dónde va Copiar desde 640 (misma línea o debajo, F-001 §5.5) y un `role="alert"` en los errores de campo |
| 4 | Textos exactos sin invisibles | ✅ | Los mensajes, `Acortando…`, `Dirección corta copiada.` y `Artículo de prueba` se arman con `String.fromCharCode` (líneas 14 a 18 de `shorten-checks.ts`: U+00E1, U+00E9, U+00ED, U+00F3, U+2026). La búsqueda de U+00A0, U+200B a U+200D, U+FEFF, U+2009, U+202F, tabulador y `\u` en `e2e/` solo da la expresión regular del reporter temporal |
| 5 | Rechazos con mensaje exacto y nada guardado | ✅ | `expectValidationRejected` exige el 400 con el cuerpo exacto (`toStrictEqual`), los mensajes exactos de §6.1 y un solo POST. "No se guardó nada": sin resultado en pantalla, y el contrato del 400 (§5.4) que la integración de P-6 cuenta en la base. Ver Preguntas |
| 6 | Bordes con valores límite | ✅ | Dirección: vacía, sin esquema y de 2049 (A-009 + 1). Descripción: vacía, solo espacios y 151 (A-003 + 1, ahora calculado). Los dos vacíos, por clic y por Enter. Anchos 639 y 640 (corte de celular) y 320. Doble envío por clic y por Enter mientras envía. Portapapeles que falla. Los límites que se aceptan (2048, 150) ya están en la integración de P-6. Lo indefinido no se prueba (ver Preguntas). No reescribí pruebas viejas |
| 7 | Rojo por la razón correcta | ✅ | Reporter propio (temporal), ronda 2: **las 30** fallan en `el envío hace una petición POST a /api/links (plan §5.5)`, Expected 1, Received 0. No es un error de importación: el panel abre (`expectPanel` pasa) y, en TC-004, el permiso de portapapeles funciona antes de fallar. Las aserciones posteriores se vieron en rojo con los daños del punto 9 |
| 8 | Ninguna pasa antes del código | ✅ | 0 de 30 en verde |
| 9 | Prueba de las pruebas | ✅ | Referencia escrita solo con §5.5, §6.1 y la maqueta, servida con `page.route` en `/admin` y conectada a la API real de P-6: **30 de 30 en verde**. **70 daños**, cada uno en rojo y con su razón comprobada con una expresión regular (si un daño no actuara, el escenario pasaría y el daño saldría en rojo en el temporal). Los daños, por grupo: **envío** — no envía, cuerpo con `shortCode` de más, `text/plain`. **Éxito** — no vacía los campos, no enfoca Copiar, muestra solo el código, `shortUrl` con espacio, h2 distinto, sin etiqueta, texto seleccionado, descripción escrita en lugar de la guardada. **Copiar** — con salto de línea, sin punto, sin confirmación, pierde el foco, la confirmación se apaga con el segundo clic, confirma antes de escribir. **Errores de campo** — mensajes de dirección cruzados, sin `aria-invalid`, `describedby` solo con el error, foco siempre en un campo o en el otro, solo el primer error, vacía los campos, mensaje equivocado para solo espacios y para 151. **Enter** — bloqueado en Descripción (2 escenarios). **Enviando** — sin guarda de doble envío, guarda solo para clic, `...` en lugar de `…`, sin `aria-busy`, con `disabled`, rueda sin `aria-hidden`, foco a Descripción, vacía los campos al enviar. **Nuevo envío** — conserva el resultado, la confirmación, el error general o los errores. **Error general** — fallo de red en silencio, foco en Dirección larga, 500 como error de campo, `role=status`, 401 en silencio, otro texto, `INVALID_BODY` en silencio. **Mientras escribe** — borra los errores o el aviso al escribir o al borrar (4). **Estilo** — borde de 1 px, otro color, guiones, todos los bordes rojos, mensaje en otro color. **Alert** — borde izquierdo de 1 px, fondo, borde o texto de otro color. **Resultado** — sin letra monoespaciada, 18 px en portátil, peso 400, Copiar a todo el ancho en portátil, corte en 640 y en 600, 22 px en celular, Copiar natural o a la derecha en celular, dirección sin partir. Lo temporal: la impresión de medidas `ZZ-TEMP` ya se retiró (la búsqueda da 0); los 2 archivos los borra el Manager |
| 10 | Medidas | ✅ | La letra no se compara con el diseño, salvo "Copiar < 200 px" desde 640 (F-001 §5.5: "unos 100 px"; medido en local: 95,6 px, margen de 104 px). "No se corta" y "sin desplazamiento" se miden con la letra de la máquina (a 320: `scrollWidth` 254 = `clientWidth` 254). La tolerancia es de 0,5 px (subpíxeles) para el ancho y la posición de Copiar frente a Acortar; en local, las diferencias medidas fueron 0. Cada transición de F-001 §5.6 tiene su prueba (Vacío → Enviando; Enviando → error de campo, error general o éxito; Éxito → Copiada; nuevo envío). Modo claro u oscuro: en las capturas. Sin tiempos fijos |
| 11 | Variantes y verbos | ✅ | §5.5 punto 5: 401, 400 `INVALID_BODY`, 500 y fallo de red, cada uno con su corrida. "Otro clic o Enter no manda otra petición": un caso por verbo. "Siguen visibles mientras escribe": escribir y borrar, para los errores de campo y para el error general. "Pulsar Acortar (o Enter en Descripción)": las dos formas, en el estado 9 y en el éxito. "Nuevo envío tras un resultado o aviso": resultado, copiado, error general y errores de campo. Copiar una vez, dos veces y cuando falla |
| 12 | Capturas de todos los estados | ✅ | Los estados del paso según F-001 §5.2: 3, 4, 5, 6, 7, 8, 9, 11, 12 y 13 (el 10 es de P-8), en 4 anchos × 2 modos = 80. Cada prueba fija su tamaño, su `colorScheme`, su acceso y su estado. Pone el foco de la tabla de forma explícita (Dirección larga, Acortar, Descripción o Copiar) y lo comprueba con `toBeFocused`. Desplaza arriba y lo comprueba con `scrollY = 0`. Exige la app compilada (`nextjs-portal` = 0). No las corrí: las corre el coder en su cierre (comando arriba) |
| 13 | Tipos y lint | ✅ | `npx tsc --noEmit` y `npx eslint tests` (en `web/`), sin salida en la ronda 2 |
| 14 | Prueba del coder | ✅ | Sí, siguiendo §3 P-7, §5.4, §5.5, §6.1 y la maqueta aprobada, que P-7 cita en sus archivos ("estilos de `Alert`, `ShortUrlResult`, rueda de carga y reglas de celular"). Hay un solo supuesto de forma: que la tarjeta del resultado tenga el mismo ancho y el mismo relleno que la del formulario (las dos son `.card` en la maqueta), porque "Copiar a todo el ancho" se mide contra Acortar. Ninguna aserción la cambia un paso posterior: P-8 solo agrega el 409 y el aviso de repetida, y aquí no hay ninguna respuesta 409 |
| 15 | Prueba del saboteador | ✅ | Ver la lista de abajo |

Implementaciones equivocadas creíbles y la aserción que atrapa cada una:
- **TC-001:** el coder arma la `shortUrl` en el cliente con un dominio fijo, o muestra solo el código: lo atrapan `short-url = shortUrl de la respuesta 201` y la expresión regular del origen. Si olvida vaciar los campos o enfocar Copiar: lo atrapan `estado 12` y `foco en Copiar`.
- **TC-004:** copia el texto del elemento con `innerText` y le agrega un salto de línea, o muestra la confirmación sin esperar a `writeText`: lo atrapan `el portapapeles contiene exactamente la shortUrl` y `si copiar falla no aparece la confirmación`.
- **TC-013:** valida en el cliente y no llama al servidor, o trata "vacía" con el mensaje de "demasiado larga": lo atrapan `el envío hace una petición POST` y `mensajes exactos bajo cada campo`.
- **TC-017:** pone el foco siempre en "Dirección larga" tras cualquier 400: lo atrapa `foco en el primer campo con error` (dentro de `mensajes exactos …`).
- **Estado 4:** usa `disabled` en el botón (el foco se pierde) o no protege el Enter mientras envía: lo atrapan `botón enviando: … sin el atributo disabled` y `Enter en Descripción no manda otra petición`.
- **Estado 11:** no tiene `catch` para el fallo de red, o trata el 401 y el `INVALID_BODY` como errores de campo: lo atrapa `error general exacto …` en sus 4 variantes.
- **Nuevo envío:** borra los mensajes anteriores solo cuando llega la respuesta: lo atrapa `enviando: sin errores, aviso, error general ni resultado anteriores`, con la respuesta retenida.
- **Mientras escribe:** limpia el error en `onChange` ("validación al escribir"): lo atrapan `al escribir …` y `al borrar …`.
- **Estilos:** el borde de error a 1 px, el corte de celular en `max-width: 640px`, o Copiar sin `width: 100%` en celular: lo atrapan las pruebas de estilo y las de 640, 639 y 320 px.

STATUS: DONE

# Lote 7 - trabajo A - VS-001
**Fecha:** 2026-12-08

## Resumen
Pruebas de aceptación de **P-8 "Sin direcciones repetidas"** y **P-9 "Abrir la dirección corta"**, escritas solo con el plan (§3 P-8/P-9, §5.1.2, §5.4, §5.5, §6.1, §6.2), F-001, F-002 y las maquetas. Son:
- 32 casos de integración de repetidas;
- 22 casos de integración de abrir;
- 4 E2E de abrir;
- 6 E2E del estado 10 y sus vecinos en `shorten.spec.ts`;
- un archivo de capturas nuevo (24 capturas).

Todas las pruebas nuevas fallan por la razón del plan:
- en P-8, hoy una repetida exacta da 500 y las variantes normalizadas se guardan;
- en P-9, `openShortLinkHandler` no existe y `/aB3x-9` da el 404 por defecto de Next.

Las que pasan antes del código están justificadas: TC-029 a TC-033, los 3 casos de orden y la (a). La referencia las pone todas en verde, y los **81 daños** (45 de integración y 36 de pantalla) salen en rojo por su razón. No hay archivo `*-later`: nada depende de P-10.

## Cobertura
**Integración — `web/tests/acceptance/integration/duplicates.test.ts`** (casos en `duplicates-cases.ts`, contra `createLinkHandler` con `generateCode: () => "aB3xY9"` y su base PGlite de pruebas)

| Caso | Tipo | Restricción | Resultado hoy (razón del rojo) |
|---|---|---|---|
| TC-024 — repetida exacta | integración | C-015 | 🔴 `código HTTP (plan §5.4): expected 500 to be 409` |
| TC-025 + 3 variantes (solo esquema, solo dominio, todo en mayúsculas) | integración | C-015 | 🔴 `expected 201 to be 409` |
| TC-025 orden inverso (se guarda la forma con mayúsculas primero) | integración | C-015 | 🔴 `normalizedUrl = normalizeLongUrl(longUrl) (plan §3 P-8, §5.1.2): expected 'HTTPS://EJEMPLO.COM/a' to be 'https://ejemplo.com/a'` |
| TC-026 barra final | integración | C-015 | 🔴 `expected 201 to be 409` |
| TC-026 orden inverso | integración | C-015 | 🔴 `normalizedUrl …: expected 'https://ejemplo.com/a/' to be 'https://ejemplo.com/a'` |
| TC-027 espacios al borde, en los dos órdenes | integración | C-015 | 🔴 `expected 500 to be 409` |
| TC-028 raíz con barra | integración | C-015 | 🔴 `expected 201 to be 409` |
| TC-028 orden inverso | integración | C-015 | 🔴 `normalizedUrl …: expected 'https://ejemplo.com/' to be 'https://ejemplo.com'` |
| TC-049 tabulador y salto de línea, más una variante con espacio, tabulador, CR y LF | integración | C-015 | 🔴 `expected 500 to be 409` |
| TC-050 barra antes de `?`, más las variantes de §5.1.2 (barra antes de `#` y raíz con parámetros) | integración | C-015 | 🔴 `expected 201 to be 409` |
| TC-050 orden inverso | integración | C-015 | 🔴 `normalizedUrl …: expected 'https://ejemplo.com/a/?x=1' to be 'https://ejemplo.com/a?x=1'` |
| "Todo junto" (`' HTTPS://EJEMPLO.COM/a/ '`) | integración | C-015 | 🔴 `expected 201 to be 409` |
| TC-029 (http frente a https), TC-030 (`www.`), TC-031 (mayúscula en la ruta), TC-032 (`?x=2` y `?X=1`), TC-033 (fragmentos) | integración | C-015 | 🟢 **pasan antes del código, justificadas:** protegen que P-8 no normalice de más. Cada una tiene sus daños (ver punto 9) |
| TC-030 variante `HTTPS://WWW.EJEMPLO.COM/a` | integración | C-015 | 🔴 `normalizedUrl del nuevo según §5.1.2: expected 'HTTPS://WWW.EJEMPLO.COM/a' to be 'https://www.ejemplo.com/a'` |
| TC-031 variante `HTTPS://EJEMPLO.COM/A` | integración | C-015 | 🔴 `normalizedUrl del nuevo …: expected 'HTTPS://EJEMPLO.COM/A' to be 'https://ejemplo.com/A'` |
| TC-034 — dos envíos simultáneos | integración | CA-15 | 🔴 `una crea (201) y la otra es repetida (409): expected [ 201, 500 ] to strictly equal [ 201, 409 ]` |
| TC-034 variante con formas equivalentes | integración | CA-15 | 🔴 `queda exactamente 1 enlace …: expected 2 to be 1` |
| Contrato §5.4 — repetida sin clave (401), con la clave equivocada (401) y con la descripción vacía (400 solo de `description`), sin cambios en la tabla | integración | C-012 | 🟢 **pasan antes del código, justificadas:** fijan el **orden** acceso → validación → repetida, que P-8 no debe invertir (daños `repetida-antes-del-acceso` y `repetida-antes-de-validar`) |

En cada repetida se exige:
- el 409 con el cuerpo exacto `{"error":"DUPLICATE_LONG_URL"}`;
- `Content-Type` JSON y `Cache-Control: no-store`;
- que no pida clave (sin `WWW-Authenticate`);
- la tabla **idéntica** a como estaba (filas ordenadas por id, con `toStrictEqual`).

En cada caso de dirección distinta se exige:
- el 201 con el cuerpo exacto;
- 2 filas, con la primera sin cambios;
- un código nuevo distinto del anterior;
- `longUrl` como se escribió;
- `normalizedUrl` según §5.1.2.

**Integración — `web/tests/acceptance/integration/open-link.test.ts`** (casos en `open-link-cases.ts`, contra `openShortLinkHandler(shortCode, { db })` de §5.1)

| Caso | Tipo | Restricción | Resultado hoy |
|---|---|---|---|
| TC-042 — `https://ejemplo.com/Ruta/A?x=1&y=2#parte` llega exacta; abrir no cambia la tabla | integración | C-018 | 🔴 el archivo no carga: `Cannot find package '@/server/links/open-short-link-handler'` (es el rojo esperado: el módulo no existe). Con un sustituto vacío del mismo tipo, cada caso falla en su aserción de contrato: `redirección temporal: 307 …: expected 200 to be 307` |
| TC-057 — 307 (no 301, 302, 303 ni 308) con `Cache-Control: no-store` exacto, dos veces | integración | C-018 | 🔴 igual (sustituto: `expected 200 to be 307`) |
| Contrato §5.4 — `Location` en forma estándar (`HTTPS://EJEMPLO.COM/Forma`, raíz sin ruta → `/` y `ñ` codificada) | integración | — | 🔴 igual |
| CA-16 — dirección recortada; cada código va a su propio enlace (`aB3xY9` → `/uno`, `Zz9Yy8` → `/dos`) | integración | — | 🔴 igual |
| TC-043 (`Qw7Er5`, y la variante con la base vacía) | integración | C-012 | 🔴 igual (sustituto: `código HTTP 404 (plan §5.4): expected 200 to be 404`) |
| TC-044 (`ab3xy9`, con un control de que `aB3xY9` sí redirige, y `AB3XY9`) | integración | — | 🔴 igual |
| TC-045 (`aB3xY`, 5 caracteres, y `aB3xY9z`, 7) | integración | A-001 | 🔴 igual |
| TC-046 (`aB3x-9`, más las variantes `_`, `.`, `'`, `%`, espacio y `ñ`) | integración | A-002 | 🔴 igual |
| Estado 3 — la base falla (cerrada con `close()`) con `aB3xY9` y con `Qw7Er5`: 500 con la página "No se pudo abrir el enlace" y **sin lanzar** | integración | — | 🔴 igual (sustituto: `código HTTP 500 …: expected 200 to be 500`) |

Una página de mensaje se compara completa con `toStrictEqual`:
- `lang`, título, `h1`, texto de apoyo y marca;
- sin sección, sin ningún `<a>` y con la hoja de estilos;
- en los encabezados, `text/html; charset=utf-8`, `no-store`, sin `Location` y sin `WWW-Authenticate`;
- además, que el código pedido no se repita en la página.

**E2E — `web/tests/acceptance/e2e/open-link.spec.ts`** (Chromium, sin credenciales; ayudas en `open-link-checks.ts`)

| Caso | Tipo | Restricción | Resultado hoy |
|---|---|---|---|
| TC-041 — crear con la API y abrir la `shortUrl` sin clave: un solo salto 307 a la `longUrl`, sin pedir ni mandar clave | E2E | C-012 | 🔴 `abrir la shortUrl responde una redirección 307 directa a la longUrl guardada (plan §5.4, CA-16)` (saltos `[]`: hoy no hay redirección) |
| TC-056 — abrir dos veces en el mismo navegador: dos 307 servidas por la red (`fromDiskCache: false`), `no-store` las dos | E2E | C-018 | 🔴 `las dos aperturas llegan a la app: dos redirecciones 307 servidas por la red, no por la caché del navegador (CA-18, plan R-5)` |
| TC-046 en el navegador, a 1366 y a 320 px: `/aB3x-9` muestra "Enlace no encontrado" exacto, sin redirigir, sin clave y sin desplazamiento horizontal | E2E | C-012 | 🔴 `título de la pestaña = Enlace no encontrado · ShortApp (plan §6.2)` (hoy es el 404 por defecto, con título "ShortApp") |

**E2E — `web/tests/acceptance/e2e/shorten.spec.ts`**, nuevo grupo "Aviso de dirección repetida (estado 10, P-8)" (ayudas en `shorten-duplicate-checks.ts`)

| Caso | Tipo | Restricción | Resultado hoy |
|---|---|---|---|
| Estado 10 por clic: 409 exacto, aviso exacto de CA-9 con `role="status"`, la primera frase en `<strong>`, ningún `role="alert"`, foco en Dirección larga, campos con lo escrito, sin resultado y sin mostrar la dirección corta existente | E2E | C-015 | 🔴 `dirección repetida: 409 (plan §5.4, CA-9)`, Expected 409, Received 500 |
| Estado 10 con Enter en Descripción | E2E | C-015 | 🔴 igual |
| Estado 10: estilo de `Alert` de advertencia (bordes 1/1/1/4 px, colores #F59E0B, #FFFBEB y #92400E en modo claro, solo la primera frase en negrita) | E2E | — | 🔴 igual |
| El aviso sigue visible mientras se escribe y se borra, sin enviar nada | E2E | — | 🔴 igual |
| **(b)** Nuevo envío tras el aviso: desaparece al pulsar Acortar, **antes** de la respuesta (respuesta retenida) | E2E | — | 🔴 igual |
| **(a)** Estado 11 — error general enviado con Enter en Descripción: el foco queda en Acortar | E2E | — | 🟢 **pasa antes del código, justificada:** protege algo que ya existe (P-7) y que P-8 toca, porque cambia el manejo de las respuestas del envío. La atrapan los daños `error-general-foco-se-queda` (el foco se queda en Descripción) y `error-general-foco-en-direccion` |

**Capturas — `web/tests/acceptance/e2e/duplicate-open.captures.spec.ts`** (nuevo; necesita `CAPTURES=1` y `CI=true`)
- F-001 estado 10, F-002 estado 2 "Enlace no encontrado" y F-002 estado 3 "No se pudo abrir el enlace".
- 1366/1024/640/320 × claro/oscuro = **24 capturas**, en `evidence/capturas/lote-7/`.
- El estado 3 **se alcanza sin tocar la base de la app**: la prueba llama al `openShortLinkHandler` real con una base PGlite de pruebas cerrada y sirve su HTML (500) con `page.route` en `/aB3xY9`, sobre el origen de la app. Así la página tiene la hoja de estilos real. Que `createTestDb` y `close()` funcionan dentro de Playwright lo comprobé en el temporal.
- **L-036** (`capture-support.ts`, `moveMouseAway`): antes de cada captura el mouse se va a la esquina, y se comprueba que ningún control queda en `:hover`. En el temporal, el control muestra el botón bajo el mouse tras el clic y 0 después.
- También lo apliqué a `shorten.captures.spec.ts`, **sin cambiar sus estados**: solo la llamada a `moveMouseAway` y la salida, que pasa a `lote-7/`.

## Resultados de la ejecución
- Pruebas del coder: no aplica (trabajo A).
- Pruebas del tester (todo en `web/`, ronda 2):
  - `npx vitest run tests/acceptance/integration/duplicates.test.ts` → **22 en rojo / 10 en verde justificadas** (TC-029 a TC-033 con sus variantes y los 3 casos de orden).
  - `npx vitest run tests/acceptance/integration/open-link.test.ts` → el archivo no carga porque el módulo no existe (0 en verde). Con el sustituto vacío, 22 de 22 en rojo en su aserción de contrato.
  - `npx playwright test tests/acceptance/e2e/open-link.spec.ts tests/acceptance/e2e/shorten.spec.ts` → **9 en rojo / 31 en verde**: las 30 del lote 6 siguen en verde, más la (a).
  - Capturas: 104 saltadas sin `CAPTURES`.
- Referencia y daños (temporales):
  - Integración: referencia P-8 32 de 32 y P-9 22 de 22 en verde. Daños P-8: 20 daños, 66 comprobaciones, 0 problemas. Daños P-9: 25 daños, 79 comprobaciones, 0 problemas.
  - E2E: 10 de 10 referencias en verde, 2 piezas de captura en verde, 36 de 36 daños atrapados y el control de 320 (49 passed en el temporal).
- `npx tsc --noEmit`: solo **2 TS2307**, ambos por `@/server/links/open-short-link-handler`, que aún no existe (`duplicate-open.captures.spec.ts:62` y `open-link.test.ts:9`). Se van solos cuando el coder cree P-9. `npx eslint tests`: sin salida.
- Regresión: la CI (la verifica el Manager).
- Evidencia: ninguna guardada, porque todavía no hay verde.

**Comando de las capturas** (PowerShell, cuando el lote esté en verde; antes, detener `npm run dev` en el puerto 3000):
```
cd web
npm run build
$env:CI="true"; $env:CAPTURES="1"; npx playwright test tests/acceptance/e2e/duplicate-open.captures.spec.ts tests/acceptance/e2e/shorten.captures.spec.ts; Remove-Item Env:CI, Env:CAPTURES
```
Salida en `_project/slices/VS-001/evidence/capturas/lote-7/`:
- Nuevas: `f001-estado-10-aviso-repetida`, `f002-estado-2-enlace-no-encontrado` y `f002-estado-3-no-se-pudo-abrir`, cada una `-{1366,1024,640,320}-{claro,oscuro}.png` (24 archivos).
- Los 10 estados del lote 6, otra vez, ahora sin el mouse encima (80 archivos).
- El estado 10 crea de verdad `https://ejemplo.com/repetida?run=<marca>`, una dirección única por corrida, en la base que use la app compilada.

## Fallos
| # | Caso | Clasificación | Cómo reproducirlo | Evidencia |
|---|---|---|---|---|
| — | Ninguno (los rojos son los esperados antes del código) | — | — | — |

## Preguntas para el usuario o el Manager
- **Borrar 3 archivos temporales** antes del commit en rojo (mi guarda no me deja borrar):
  - `web/tests/acceptance/integration/zz-reference.temp.test.ts`: **este no se salta**. Si se colara, la CI lo corre (unos 53 s, en verde) sin romper nada.
  - `web/tests/acceptance/e2e/zz-reference.temp.spec.ts`: se salta sin `--timeout=41000`.
  - `web/tests/acceptance/e2e/zz-reporter.temp.ts`.

  Para repetir el punto 9 antes de borrarlos (en `web/`):
  - `npx vitest run tests/acceptance/integration/zz-reference.temp.test.ts --silent=false` → 6 passed, con "problemas: 0" en los dos grupos de daños.
  - `npx playwright test tests/acceptance/e2e/zz-reference.temp.spec.ts --timeout=41000 --reporter=./tests/acceptance/e2e/zz-reporter.temp.ts` → 49 passed.

  Después, la búsqueda de `zz-` y de `TEMPORAL DEL TESTER` en `web/tests` debe dar 0.
- **El typecheck queda en rojo** con los 2 TS2307 de arriba hasta que exista `web/src/server/links/open-short-link-handler.ts` (§3 P-9). Es el mismo rojo que el de la integración. Si el commit en rojo exige typecheck en verde, habría que decidir cómo tratarlo; **recomiendo aceptarlo**, porque se resuelve en el primer paso del coder.
- **Pruebas más allá de la lista literal**, todas del contrato. **Recomiendo dejarlas:** cada una atrapa un daño (punto 15).
  - Las variantes de TC-025, TC-030 a TC-033, TC-034, TC-046 y TC-049.
  - Los órdenes inversos.
  - Las variantes de §5.1.2 en TC-050.
  - Los 3 casos de orden de §5.4.
  - El estilo del aviso.
  - "Sigue visible mientras se escribe".
  - Las formas estándar de `Location`.
  - El estado 3 en integración.
  - TC-046 en el navegador a 320 px.
- **Estado 3 en el navegador:** no hay una E2E que lo pruebe, porque exigiría dañar la base de la app. Lo prueban la integración (base cerrada) y la captura, que usa el handler real con una base de pruebas cerrada, servido con `page.route`. **Recomiendo aceptarlo así.**
- **Lecciones citadas que no encuentro:** L-020, L-021, L-022 y L-036 **no están** en `_persistence/lessons.md` de esta carpeta (solo hay L-001 a L-006). Las apliqué según el paquete del Manager: textos especiales con `String.fromCharCode`, sin escapes `\u`, y el mouse fuera en las capturas. Conviene revisar si la memoria de esta rama está atrasada respecto a `main`.
- **Capturas del lote 6 movidas a `lote-7/`:** `shorten.captures.spec.ts` ahora escribe ahí. Las de `lote-6/` no se tocan.
- **Bordes sin probar, porque el resultado no está definido:**
  - `https://ejemplo.com/a//` (¿se quita una barra o todas? §5.1.2 dice "una");
  - un puerto explícito (`:443`);
  - direcciones IP;
  - un código mal formado con la base caída (¿404 sin consultar o 500?);
  - rutas de varios segmentos como `/aB3xY9/x` (R-9).

  Si se quieren, hace falta fijar el resultado en el plan.

## Fallo sin explicar
Ninguno.

## Lecciones propuestas
- Para probar que una redirección **no** sale de la caché del navegador, se usa CDP (`Network.requestWillBeSent` → `redirectResponse.fromDiskCache`). Para no salir a internet, el destino externo se responde con `Fetch.enable` + `Fetch.fulfillRequest`, **no** con `page.route`: `page.route` apaga la caché del navegador y esconde justo el defecto que se busca. Lo comprobé: un 301 sale `fromCache` con Fetch y no con `page.route`. — Categoría Herramienta.
- Un daño de estilo inyectado en la página puede perder contra una clase de la app más específica y pasar en verde sin actuar: se escribe con `!important` y con una guarda que confirma que el daño se aplicó. Así lo detecté con el daño "desborda-320". — Categoría Herramienta.
- Como referencia de una redirección que el navegador sí puede guardar en caché, sirve un servidor `http` de Node en `127.0.0.1` dentro de la prueba, sin tocar la app. — Categoría Herramienta.
- Un estado de error del servidor (base caída) se puede capturar sin dañar la app: se llama al handler real con una base de pruebas cerrada y su respuesta se sirve con `page.route` en el origen de la app. — Categoría Herramienta.

## Autorrevisión
**Trabajo A — Rondas:** 2

**Ronda 1:** 3 ❌ →
- Punto 7: el primer rojo de TC-056 era una espera de 5 s por la dirección, no la aserción del contrato. Reordené: primero se afirman los saltos, y ahora el rojo es `… dos redirecciones 307 servidas por la red …`.
- Punto 9: el daño "desborda-320" pasaba en verde porque no actuaba (la clase de la app ganaba). Ahora va con `!important` y una guarda; en rojo, `scrollWidth` 469 > 320.
- Punto 13: un import sin uso en el temporal de integración (aviso de eslint); lo quité.
- Además, la lectura del aviso ahora excluye los íconos con `aria-hidden` (§6), y la marca de la página se lee con una retroreferencia.

**Ronda 2:** 0 ❌. Releí los archivos desde el disco y corrí todo de nuevo. Lo único que queda es borrar los temporales, y eso lo hace el Manager.

| # | Punto | Resultado | Evidencia |
|---|---|---|---|
| 1 | TC con su prueba | ✅ | La búsqueda de `TC-0` da: TC-024 a TC-034, TC-049 y TC-050 en `duplicates-cases.ts`; TC-042 a TC-046 y TC-057 en `open-link-cases.ts`; TC-041, TC-056 y TC-046 en `open-link.spec.ts`. Las restricciones duras citadas tienen la suya: C-015 (repetidas y estado 10), C-012 (sin clave al abrir: TC-041, TC-043 y TC-046 en el navegador), C-018 (TC-056 y TC-057) |
| 2 | Solo pruebas del lote | ✅ | 4 archivos de pruebas, 5 de ayudas (`texts-f002.ts`, `duplicates-cases.ts`, `open-link-cases.ts`, `shorten-duplicate-checks.ts`, `open-link-checks.ts`), `capture-support.ts`, las capturas y 3 temporales. Nada de P-10. Sin `*-later` |
| 3 | Aserciones apoyadas en el contrato | ✅ | El origen va en el mensaje de cada `expect` (p. ej. `(plan §5.4, CA-9)`, `(plan §6.2)`). En el envío retenido de (b) se afirma lo que se ve en ese momento: "Acortando…", sin aviso, sin errores ni resultado, no solo "no cambió". No se exige lo que el contrato no fija: el orden de las filas al crear y el texto del 307 (solo que vaya vacío) |
| 4 | Textos exactos sin invisibles | ✅ | Las tildes, `ñ` y `·` se arman con `String.fromCharCode` en `texts-f002.ts` y `shorten-duplicate-checks.ts`. La búsqueda de U+00A0, U+200B a U+200D, U+FEFF, U+2009, U+202F, tabulador y `\u` en `web/tests/acceptance` da **0**. Los caracteres no ASCII que quedan solo están en mensajes de aserción y nombres de pruebas, no en valores comparados |
| 5 | Rechazos con mensaje exacto y nada guardado | ✅ | Integración: el 409 exacto y la tabla idéntica (`toStrictEqual`) en cada repetida; 401 y 400 exactos y la tabla idéntica en los casos de orden; 404 y 500 con la página exacta, y la tabla sin cambios al abrir (TC-042). E2E: el 409 con su cuerpo exacto, el aviso exacto de CA-9 y un solo POST. "Nada guardado" lo cuenta la integración |
| 6 | Bordes con valores límite | ✅ | Código de 5, 6 y 7 caracteres; mayúsculas y minúsculas del código; caracteres fuera de A-002. Esquema, dominio, ruta, parámetros y fragmento, cada uno por separado; barra antes de `?` y de `#`; raíz con y sin barra; espacios, tabulador, CR y LF al borde; los dos órdenes de guardado; envíos simultáneos; base vacía y base caída. Anchos 1366 y 320. Lo indefinido va en Preguntas. No reescribí pruebas viejas (las del lote 6 no cambian; solo se agregó un grupo) |
| 7 | Rojo por la razón correcta | ✅ | Tabla de razones en "Cobertura", leídas con un listado propio en el temporal de integración y con el reporter propio en E2E. `open-link.test.ts` no carga porque falta el módulo (la razón del plan). Con el sustituto vacío del mismo tipo, cada uno de los 22 casos falla en su aserción de código HTTP |
| 8 | Ninguna pasa antes del código | ✅ | Pasan 10 de integración (TC-029 a TC-033 y los 3 de orden) y 1 E2E (a). Están justificadas: protegen lo que P-8 no debe romper, y cada una tiene un daño que la pone en rojo |
| 9 | Prueba de las pruebas | ✅ | **Integración:** referencias escritas solo con §5.1.2, §5.4 y §5.5 (drizzle con `onConflictDoNothing`, y `renderMessagePageHtml` real para las páginas): 32 de 32 y 22 de 22 en verde. **45 daños**, todos en rojo, con la razón comprobada por expresión regular (66 + 79 comprobaciones, 0 problemas). **P-8:** sin normalizar; normaliza lo crudo; todo en minúsculas; quita `www.`; quita el esquema, los parámetros o el fragmento; barra solo al final o fuera de la raíz; solo el esquema en minúsculas; guarda la normalizada como `longUrl`; 409 como 400; otro cuerpo; sin `no-store`; pide clave; devuelve el existente; actualiza el existente; consulta y luego inserta (pierde TC-034); repetida antes del acceso o antes de validar. **P-9:** 302, 301 y 308; sin `no-store`, `no-cache` o `max-age`; `Location` cruda; código sin distinguir mayúsculas; prefijo; primeros 6 caracteres; primer enlace; 404 en texto plano, con 200, redirigiendo al inicio, con un enlace, repitiendo el código, con otro título o sin `no-store`; 404 que pide clave; la falla lanza, da 404 o da JSON; 307 con cuerpo; redirección que pide clave; abrir actualiza la fila. **E2E:** panel de referencia servido con `page.route` en `/admin` (el 409 se emula, lo demás va a la API real), un servidor de redirección real y la página 404 de referencia: 10 de 10 en verde. **36 daños** en rojo: 20 del panel (6 de estilo, cada uno con su lectura propia), 8 de redirección y 8 de "no encontrado", más el control "desborda-320 no actúa a 1366". El daño de 320 se vio actuar (`scrollWidth` 469). Lo temporal está en 3 archivos que borra el Manager |
| 10 | Medidas | ✅ | La letra no se compara con el diseño. "Sin desplazamiento horizontal" a 320 se mide con la letra de la máquina (`scrollWidth = clientWidth`). Los bordes del aviso (1/1/1/4 px) y sus colores se leen juntos con `getComputedStyle` en una sola lectura y se comparan exactos (son valores fijos del diseño, sin tolerancia). Transiciones de F-001 §5.6 que toca el lote: Enviando → Aviso (estado 10), Aviso → Enviando (b), y Aviso → Aviso al escribir o borrar |
| 11 | Variantes y verbos | ✅ | Estado 10 por clic y por Enter. "Escribir o borrar no quitan el aviso": un caso por verbo, en Descripción y en Dirección larga. "Al enviar de nuevo desaparece": (b). Cada forma de §5.1.2 (esquema, dominio, barra antes de nada, de `?` y de `#`, espacios) por separado y en los dos órdenes. "No encontrado" por cada razón de §5.4: código sin enlace, otra mayúscula, otro largo y otra forma |
| 12 | Capturas de todos los estados | ✅ | Estados nuevos del diseño: F-001 estado 10 y F-002 estados 2 y 3 (el estado 1 de F-002 es la redirección, sin pantalla). Son 24 archivos. Cada captura fija su tamaño y su `colorScheme`, pone el foco de forma explícita (Dirección larga en el estado 10; ninguno en F-002, con `blur`), desplaza arriba con `scrollY = 0`, saca el mouse (L-036, comprobado) y exige la app compilada. No las corrí: las corre el coder en su cierre (comando arriba). Sin `CAPTURES`, 104 saltadas |
| 13 | Tipos y lint | ✅ | `npx eslint tests`: sin salida. `npx tsc --noEmit`: solo los 2 TS2307 del módulo de P-9, que aún no existe. Es el rojo esperado; ver Preguntas |
| 14 | Prueba del coder | ✅ | Sí, siguiendo §3 P-8/P-9, §5.1, §5.1.2, §5.4, §5.5, §6.1, §6.2 y las maquetas: la interfaz `openShortLinkHandler(shortCode, { db })`, los `data-testid` (`duplicate-alert`, `message-text`, `app-brand`) y los textos exactos salen del plan. Ninguna aserción la cambia P-10 |
| 15 | Prueba del saboteador | ✅ | Ver la lista de abajo |

Implementaciones equivocadas creíbles y la aserción que atrapa cada una:
- **TC-024:** confía en el `unique` de la base y deja que el error llegue como 500. Lo atrapa `código HTTP (plan §5.4): … to be 409`.
- **TC-025:** normaliza con `toLowerCase()` de toda la dirección. Lo atrapa TC-031 (`/A` debe ser distinta) y su variante.
- **TC-026 y TC-050:** quita la barra solo si es el último carácter de toda la dirección. Lo atrapa la variante `/a/?x=1` (daño `barra-solo-al-final`).
- **TC-027 y TC-049:** normaliza antes de recortar, o recorta solo espacios. Lo atrapan la repetida con espacios y la de tabulador, CR y LF.
- **TC-028:** no quita la barra de la raíz, o quita la de `https://ejemplo.com/a` y la de la raíz por igual pero no la de `?x=1`. Lo atrapan los dos órdenes de TC-028 y la variante de raíz con parámetros.
- **TC-029 y TC-030:** quita el esquema o `www.` "para encontrar más repetidas". Los atrapa `código HTTP 201: dirección distinta tras normalizar`.
- **TC-032 y TC-033:** compara sin parámetros o sin fragmento. Lo atrapa `código HTTP 201`.
- **TC-034:** consulta y luego inserta. Lo atrapa `una crea (201) y la otra es repetida (409)` con `[201, 500]`, o 2 filas en la variante.
- **Orden de §5.4:** revisa la repetida antes que la clave y revela que existe. Lo atrapa el 401 exacto del caso sin clave.
- **TC-042 y CA-16:** redirige con el código en minúsculas o con la dirección normalizada. Lo atrapa `Location = longUrl guardada en su forma estándar`.
- **TC-057 y TC-056:** usa `redirect()` de Next con 308, o `permanentRedirect`. Lo atrapan `no es una redirección permanente ni otra temporal` y el `fromCache` de TC-056.
- **TC-043 a TC-046:** busca sin distinguir mayúsculas (`ILIKE`) o por prefijo. Lo atrapan TC-044 y TC-045. Muestra el código pedido en la página: lo atrapa `la página no repite nada de la dirección pedida`.
- **Estado 3:** deja que la excepción de la base suba (500 genérico de Next). Lo atrapan `openShortLinkHandler nunca lanza` y la página exacta.
- **TC-041:** protege `/{shortCode}` con el mismo `proxy` que `/admin`. Lo atrapan `no pide clave` y `el navegador no manda usuario ni clave`.
- **Estado 10:** trata el 409 como error general, o pone el foco en Descripción. Lo atrapan `aviso exacto de CA-9 con role=status` y `foco en Dirección larga`. Si borra el aviso al escribir, lo atrapa `al escribir en Descripción, el aviso sigue visible`.
- **(b):** borra el aviso solo cuando llega la respuesta. Lo atrapa el estado "enviando" con la respuesta retenida.
- **(a):** al reorganizar los manejadores de respuesta para el 409, mueve el foco del error general a Dirección larga, o lo deja en Descripción. Lo atrapa `foco en Acortar`.

STATUS: DONE

# Lote 8 - trabajo A - VS-001
**Fecha:** 2026-12-08

## Resumen
Escribí **JOURNEY-1** (`published-journey.spec.ts`, con sus pasos en `published-journey-checks.ts`), solo con el plan (§3 P-10, §5.4 a §5.6, §6.1, §9 R-4, R-5 y R-13) y con F-001 y F-002. Corre sin cambios en local (sin `BASE_URL`) y contra la previsualización (con `BASE_URL`). **En local está en verde.**

En el control local, una clave o un usuario equivocados la ponen en rojo en la **entrada al panel**: falla con `Expected: 200 / Received: 401` y un mensaje que dice "rojo de control", en menos de 0,6 s, sin esperar un tiempo de espera. Los otros 6 daños también salen en rojo, cada uno en su paso.

Revisé los 13 archivos E2E:
- los 7 de aceptación pueden correr contra la previsualización;
- los 5 de capturas se saltan solos, salvo `home.captures.spec.ts`, que **sí correría** con `BASE_URL` y pisaría las capturas del lote 1. Le agregué un `test.skip` cuando hay `BASE_URL`.

Además, corregí un riesgo de **filtración de la clave** en los mensajes de error (ver Fallos). Escribí el borrador de `evidence/lote-8/dispositivo.md`. Queda un archivo temporal que debe borrar el Manager **antes** de la corrida publicada.

## Cobertura
| Caso | Prueba (archivo) | Tipo | Restricción | Resultado |
|---|---|---|---|---|
| JOURNEY-1 (TC-001, TC-004, TC-005, TC-006, TC-041 y TC-056 en un solo recorrido; la parte "pide y acepta" de TC-039) | `e2e/published-journey.spec.ts` → `runJourney` en `published-journey-checks.ts` | E2E | C-012, C-013, D-003, C-018 | 🟢 local. No puede fallar por falta de código (lotes 1 a 7 hechos). Su rojo es el **rojo de control** del plan: con la clave equivocada, `JOURNEY-1, entrada al panel … Expected: 200, Received: 401` (paso 2) |
| Paso 1 — sin clave, `/admin` pide clave (TC-005, "pide" de TC-039) | ídem | E2E | C-012 | 🟢 401, `WWW-Authenticate` exacto y 0 `shorten-form` |
| Paso 2 — con `httpCredentials` (desafío real del navegador, L-015): 200 y `shorten-form` visible (TC-006, "acepta" de TC-039) | ídem | E2E | D-003 | 🟢 |
| Paso 3 — acorta `https://ejemplo.com/e2e/<Date.now()>`: un solo POST con 201, con `longUrl` y `description` iguales a lo escrito, `shortCode` de 6 caracteres, `shortUrl` = `<origen>/<shortCode>` y lo mismo en pantalla (TC-001, R-13) | ídem | E2E | C-003 | 🟢 |
| Paso 4 — Copiar: el portapapeles tiene **exactamente** la `shortUrl` (con `grantPermissions`; R-4 funcionó, así que no hizo falta el plan B de `writeText`) y aparece `Dirección corta copiada.` (TC-004) | ídem | E2E | — | 🟢 |
| Paso 5 — un contexto nuevo **sin credenciales** abre **lo que quedó en el portapapeles**: una sola redirección 307, `fromCache` falso por CDP (L-038), directa a la `longUrl`; llega a ella, sin `Authorization` y sin 401 ni `WWW-Authenticate` (TC-041; la parte de caché de TC-056) | ídem | E2E | C-012, C-018 | 🟢 |

### E2E contra la previsualización (`BASE_URL`), archivo por archivo
| Archivo | ¿Corre con `BASE_URL`? | Por qué |
|---|---|---|
| `home.spec.ts` (SMOKE-1) | Sí | Solo `GET /` |
| `admin-access.spec.ts` (TC-005, TC-006) | Sí | Usuario y clave de `process.env`; variantes con `setExtraHTTPHeaders` y una con `httpCredentials`. Sin base ni rutas interceptadas |
| `admin-access-form.spec.ts` (TC-006, P-4) | Sí | Igual |
| `shorten-form.spec.ts` (TC-040, estado 3, anchos) | Sí | Sin envíos reales; la centinela pide `/styles.css`. Las letras medidas son las del portátil, no del servidor |
| `shorten.spec.ts` (TC-001, TC-004, estados 4 a 13) | Sí | `page.route` (`holdLinkPosts`, `answerNextPost`) intercepta en el **navegador**, así que funciona igual con cualquier origen. No usa la base de pruebas: crea enlaces reales en la base de previsualización, con dirección única por corrida (§5.6) |
| `open-link.spec.ts` (TC-041, TC-056, TC-046) | Sí | Crea con la API real (el fixture `request` usa `baseURL` y los encabezados de la configuración). El destino `ejemplo.com` se responde con CDP Fetch, no con `page.route` |
| `published-journey.spec.ts` (JOURNEY-1) | Sí | Hecho para eso |
| `admin-access.captures.spec.ts`, `shorten-form.captures.spec.ts`, `shorten.captures.spec.ts`, `duplicate-open.captures.spec.ts` | No: **se saltan solos** | Confirmado en el código: `test.skip(process.env.CAPTURES !== "1")` **y** `test.skip(!process.env.CI)`. Solo corren con las dos variables. `duplicate-open.captures` usa `createTestDb` y `page.route` sobre `/aB3xY9`: nunca debe correr con `BASE_URL` |
| `home.captures.spec.ts` | **Ahora no** (cambio de este lote) | Solo se saltaba con `CI`. Sin `CI` habría corrido contra la previsualización y **pisado** `evidence/capturas/lote-1/`. Agregué `test.skip(!!process.env.BASE_URL, …)`. **No pude correrlo con `BASE_URL`**, porque mi guarda no me deja poner variables en la línea de comandos. En la corrida publicada debe salir "skipped" |
| `zz-journey.temp.spec.ts` | **Borrarlo antes** | Es temporal. Si queda, corre y crea enlaces de más en la previsualización |

## Resultados de la ejecución
- Pruebas del coder: no aplica (no hay código en este lote).
- Pruebas del tester (local, sin `BASE_URL`):
  - `published-journey.spec.ts`: **1 passed**;
  - `open-link.spec.ts` (tras el cambio de su aserción): **4 passed**;
  - temporal: **10 passed** (la referencia y 9 daños o controles atrapados).
- `npx tsc --noEmit` y `npx eslint tests`: sin errores.
- Regresión: la CI (la verifica el Manager).
- Evidencia: `_project/slices/VS-001/evidence/lote-8/journey-1-local.md` (salida) y `dispositivo.md` (borrador).

## Fallos
| # | Caso | Clasificación | Cómo reproducirlo | Evidencia |
|---|---|---|---|---|
| 1 | JOURNEY-1, paso 2 (primera corrida) | **Error de mi prueba** (corregido) | Exigía que la petición a `/admin` llevara `Authorization: Basic …`. Cuando Chromium responde el desafío con `httpCredentials`, agrega el encabezado por debajo de lo que ve Playwright: `request.allHeaders()` no lo muestra. **Quité la aserción.** El hecho queda probado igual: sin clave, el paso 1 da 401, y con `httpCredentials` el paso 2 da 200. El control con clave equivocada da 401 | Salida de la primera corrida: `Expected: true, Received: false` en esa línea |
| 2 | `expectNoCredentialsSent` (`open-link-checks.ts`) y el paso 5 de JOURNEY-1 | **Error de mi prueba, de seguridad** (corregido) | Al probar el daño "el navegador nuevo manda usuario y clave", el mensaje de error mostró el **valor** del encabezado `Authorization` (base64 del usuario y la clave **locales** de `web/.env.local`). Si esa prueba fallara en la CI, la clave **real** quedaría en un log público. Ahora se compara `"authorization" in headers` con `false`, sin mostrar el valor. **La aserción no quedó más débil:** antes `toBeUndefined()` sobre el valor; ahora la ausencia de la clave, que es lo mismo. Con el daño, el mensaje es `Expected: false / Received: true` | Segunda corrida del temporal. El valor solo apareció en la salida de mi terminal: no está en ningún archivo, y la prueba que lo provocó terminó en verde, así que no dejó traza |

## Preguntas para el usuario o el Manager
- **Borrar `web/tests/acceptance/e2e/zz-journey.temp.spec.ts`** antes del commit y **antes** de la corrida publicada (mi guarda no me deja borrar). Después, una búsqueda de `zz-` en `web/tests` debe dar 0. Si quiere verificar el punto 9 antes de borrarlo: `cd web` y luego `npx playwright test tests/acceptance/e2e/zz-journey.temp.spec.ts`. Esperado: **10 passed**, con una línea `RAZON:` por daño.
- **Las credenciales locales de desarrollo** salieron una vez en la salida de mi terminal (en base64), por el fallo 2. No quedaron en archivos. Si las de `web/.env.local` son las mismas que las de la previsualización o producción, recomiendo cambiar la clave. Si son solo locales, no hace falta.
- **Rojo de control:** la `ADMIN_KEY` de la terminal **sí manda** sobre `web/.env.local`. Lo confirma la documentación de Node: `process.loadEnvFile` no pisa una variable que ya existe. Recomiendo correr el control **solo** con `tests/acceptance/e2e/published-journey.spec.ts`: con la clave equivocada, todos los archivos que entran al panel también fallan, y eso es ruido. Debe fallar en el paso 2 con `JOURNEY-1, entrada al panel … Received: 401`. Si en lugar de eso **pasa**, la variable no llegó al proceso.
- **Desvío de Vercel (R-3):** si se usa `VERCEL_AUTOMATION_BYPASS_SECRET` con `x-vercel-set-bypass-cookie: true`, no verifiqué si Vercel agrega una redirección para poner la cookie. Si la agrega, TC-041, TC-056 y el paso 5 de JOURNEY-1 verían un salto de más. Recomiendo lo del plan: protección desactivada en las previsualizaciones.
- **Neon dormido (R-7):** la primera prueba publicada puede tardar más. Dejé el tiempo de espera por defecto (30 s), como dice el plan.
- **Lista del celular:** en los pasos 8 a 11 de `dispositivo.md` uso `<PREVIEW_URL>/noexiste1`. Tiene 9 caracteres, así que según §5.4 nunca puede ser un código y siempre da "Enlace no encontrado". La dirección larga del paso 4 es real (una búsqueda de Google con fecha y hora), para que el celular llegue a una página de verdad. `https://ejemplo.com/e2e/…`, la de JOURNEY-1, no sirve para el celular.

## Fallo sin explicar
Ninguno.

## Lecciones propuestas
- **Una aserción sobre un encabezado secreto compara su presencia, nunca su valor.** `expect(headers.authorization).toBeUndefined()` muestra el usuario y la clave en el mensaje cuando falla, y en la CI de un repositorio público ese mensaje queda en un log público. — Categoría Herramienta. Lo descubrió un daño a propósito, no una revisión.
- **Con `httpCredentials`, Chromium agrega `Authorization` por debajo de Playwright:** `request.allHeaders()` no lo muestra. Para probar que se entró con la clave, se compara "sin clave 401" con "con `httpCredentials` 200". — Categoría Herramienta (complementa L-015).
- **`browser.newContext()` dentro de una prueba hereda las opciones de `use`** (baseURL, encabezados, y `httpCredentials` si se pusieran en `use`). Un "navegador sin clave" se arma sin `test.use({ httpCredentials })` en el archivo, y se comprueba con la ausencia de `Authorization`. — Categoría Herramienta (documentación de Playwright 1.64, vía Context7).

## Autorrevisión
**Trabajo A — Rondas:** 2 · **Ronda 1:** 1 ❌ (punto 5/seguridad: el mensaje del paso 5 mostraba el valor de `Authorization`) → lo cambié aquí y en `open-link-checks.ts`. Antes de la ronda 1, la primera corrida ya había mostrado el error de mi prueba del fallo 1, y lo corregí. · **Ronda 2:** releí los archivos desde el disco y corrí todo de nuevo: 15 passed, `tsc` y `eslint` limpios. 0 ❌ propios. Solo queda borrar el temporal, que hace el Manager.

| # | Punto | Resultado | Evidencia |
|---|---|---|---|
| 1 | TC con su prueba | ✅ | JOURNEY-1 lleva su ID en el nombre: `JOURNEY-1 — entrar con clave, acortar, copiar y abrir`. TC-001, TC-004, TC-005, TC-006, TC-041 y TC-056 ya tienen sus pruebas (lotes 2 a 7) y corren con `BASE_URL`. JOURNEY-1 los recorre juntos. TC-039: la parte "pide y acepta" está en los pasos 1 y 2; la búsqueda de §7.2 es del Manager |
| 2 | Solo pruebas del lote | ✅ | `published-journey.spec.ts`, `published-journey-checks.ts`, el `skip` de `home.captures.spec.ts`, la aserción de `open-link-checks.ts` y 1 temporal. P-10 es el último paso: no hay `*-later` |
| 3 | Aserciones con contrato | ✅ | 401 + `WWW-Authenticate` (§5.4, §5.5); 200 + `shorten-form` (§5.4, §5.5); 201 y cuerpo (§5.4); `shortUrl` = origen + código (CA-3, R-13); portapapeles = `shortUrl` (CA-4); 307 directa, `fromCache` falso, sin `Authorization` ni desafío (§5.4, CA-16, R-5, C-012). Cada valor se compara con el dato esperado exacto (L-034); `copied` ya se comprobó igual a `created.shortUrl`, que tiene la forma exacta |
| 4 | Textos sin invisibles | ✅ | Solo usa `WWW_AUTHENTICATE` y `COPIED_MESSAGE`, que ya existen (los acentos como `String.fromCharCode`). La descripción nueva es ASCII. Busqué U+00A0, U+200B a U+200D, U+FEFF, U+2009, U+202F y tabulador en `e2e/`: 0 resultados |
| 5 | Rechazos exactos | ✅ | El rechazo del paso 1 exige el 401 con `WWW-Authenticate` exacto y 0 `shorten-form`. El control exige 401 en la entrada. "No se guarda nada" no aplica (`GET /admin` no guarda). Además, ninguna aserción muestra ya el valor de `Authorization` |
| 6 | Bordes | ✅ | Clave con un carácter de más, con mayúsculas cambiadas y usuario equivocado (en el temporal). Abrir un código inexistente y la `shortUrl` de **otro** enlace. Copiar con un espacio final y copiar vacío. No inventé bordes nuevos; no reescribí pruebas viejas (la aserción de `open-link-checks.ts` vigila lo mismo) |
| 7 | Rojo por la razón correcta | ✅ | No hay "antes del código". El rojo de control se leyó en local: `JOURNEY-1, entrada al panel … Expected: 200, Received: 401`, en el paso 2, en menos de 0,6 s (no es un tiempo de espera ni un error de importación) |
| 8 | Ninguna pasa antes del código | ✅ (justificada) | El plan lo dice: "se escribe cuando todo lo que recorre ya existe … su rojo es un rojo de control". El control local la pone en rojo |
| 9 | Prueba de las pruebas | ✅ | El temporal da 10 de 10: la referencia en verde, y 3 controles más 6 daños en rojo, cada uno con su razón impresa (`RAZON:`): entrada 401 (×3); paso 1 `sin usuario ni clave, /admin responde 401`; portapapeles (espacio final y vacío); redirección (código inexistente, y otro enlace = "parecido pero otro"); `el navegador nuevo no manda usuario ni clave`. Cada daño se vio actuar en su mensaje (L-024). El temporal lo borra el Manager |
| 10 | Medidas | ✅ no aplica | JOURNEY-1 no mide ni compara con el diseño |
| 11 | Variantes y verbos | ✅ | "Entrar, acortar, copiar y abrir": un paso con sus aserciones por verbo. El control tiene 3 variantes: clave +1, clave con mayúsculas cambiadas y usuario |
| 12 | Capturas | ✅ no aplica | El lote no construye ni cambia pantallas. El `skip` de `home.captures` evita pisar las del lote 1 |
| 13 | Revisión estática | ✅ | `npx tsc --noEmit` y `npx eslint tests` sin salida (código 0) |
| 14 | Prueba del coder | ✅ | No hay código que escribir. JOURNEY-1 solo usa interfaces de §5.4 y §5.5, y es verde con el código actual |
| 15 | Prueba del saboteador | ✅ | Una línea por caso, abajo |

**Saboteador:**
- **JOURNEY-1, paso 2:** el entorno publicado tiene otra `ADMIN_KEY`, o falta. Lo atrapa `JOURNEY-1, entrada al panel …: 401`.
- **TC-005 / TC-039 "pide":** el `proxy` no cubre `/admin` en el despliegue. Lo atrapa el paso 1 (`responde 401 … WWW-Authenticate exacto`).
- **TC-001:** `shortUrl` con `localhost` u otro origen detrás de Vercel (R-13). Lo atrapa `shortUrl = origen de la app + / + shortCode`.
- **TC-004:** copia con espacio, o copia otro texto. Lo atrapa `el portapapeles contiene exactamente la shortUrl`.
- **TC-041:** la redirección pide clave, o lleva a otro enlace. Lo atrapan `una sola redirección 307 … directa a la longUrl` y `nunca se pide la clave`.
- **TC-056 / R-1:** la red de Vercel o el navegador guardan la redirección (301/308 o sin `no-store`). Lo atrapa `fromCache: false` con 307. El caso de las dos aperturas está en `open-link.spec.ts`, que también corre con `BASE_URL`.

STATUS: DONE

# Ronda 1 - trabajo A - VS-001
**Fecha:** 2026-12-09

## Resumen
Escribí en rojo las E2E de dos hallazgos de la revisión de cierre (D-025): BRK-U-1 (paso R1-3, 2 pruebas: 320 px y 1366 px) y BRK-U-2 (paso R1-2, 1 prueba). Las 3 fallan por la razón correcta contra el código actual. Archivos nuevos: `web/tests/acceptance/e2e/review-round-1.spec.ts` y `review-round-1-checks.ts`. BRK-C-2 no está aquí (lo prueba el coder). Sin archivo de capturas: la ronda no cambia ningún estado aprobado salvo el texto largo.

## Cobertura
| Hallazgo | Prueba (archivo) | Tipo | Restricción o contrato | Resultado (razón del rojo) |
|---|---|---|---|---|
| BRK-U-1 | `BRK-U-1 — celular 320 px, nombre de archivo de 62 caracteres sin espacios: …` (review-round-1.spec.ts) | E2E | plan §4 R1-3; design-system principio 1; 9c | Rojo: `ancho de la página 498 px en una ventana de 320 px` (Expected <= 320, Received 498) |
| BRK-U-1 | `BRK-U-1 — portátil 1366 px, 150 caracteres sin espacios: …` (ídem) | E2E | ídem; 150 = máximo de la descripción (A-003) | Rojo: `ancho de la página 1539 px en una ventana de 1366 px` |
| BRK-U-2 | `BRK-U-2 — un formulario text/plain de otro sitio hacia /api/links, con el navegador autenticado, no responde 201 y la dirección sigue libre para el dueño` (ídem) | E2E | plan §4 R1-2, §5.4 (400 `INVALID_BODY`); C-012 | Rojo: el envío ajeno responde 201 (`Expected: not 201`; cuerpo = el enlace creado) y el dueño recibe 409 `DUPLICATE_LONG_URL` en vez de 201 |

Lo que cada prueba exige además de lo pedido (todo sale del contrato):
- **BRK-U-1:** precondición (el enlace se creó y `saved-description` muestra la descripción completa); `scrollWidth <= clientWidth`; la tarjeta del resultado, la descripción, la dirección corta y Copiar quedan dentro de la ventana; la tarjeta no pasa de la columna de 640 px; el texto de la descripción y de la dirección corta quedan dentro de la tarjeta. Esto último nació de la prueba de las pruebas (ver punto 9): `overflow-x: hidden` solo tapaba el desborde.
- **BRK-U-2:** el envío ajeno sale de verdad como `text/plain`; el rechazo es **400** con cuerpo exacto `{"error":"INVALID_BODY"}` (plan §5.4); y "no se guardó nada" se comprueba porque el dueño crea esa misma dirección y recibe 201. Los dos primeros son `expect.soft`, así el rojo muestra juntas las tres razones.

## Resultados de la ejecución
- Pruebas del coder: no corridas (no me las pidieron).
- Pruebas del tester: 0 en verde / 3 en rojo (solo `review-round-1.spec.ts`, local contra `npm run dev`).
- `npx tsc --noEmit` y `npx eslint tests`: sin errores.
- Regresión: la CI (la verifica el Manager).
- Evidencia: no aplica (trabajo A).

## Procesos y archivos que quedan
- **Procesos vivos:** ninguno propio; Playwright levantó y cerró su servidor en cada corrida (no dejé servidor ni navegador). El Manager puede confirmarlo.
- **Dos archivos temporales que no pude borrar** (mi guarda no permite `rm`): `web/tests/acceptance/e2e/tmp-ref-round1.spec.ts` y `web/tests/acceptance/e2e/tmp-dbg-round1.spec.ts`. Los dejé **vacíos** (solo un comentario y `export {};`, cero pruebas). **El Manager debe borrarlos antes del commit en rojo.**
- La base de desarrollo quedó con enlaces de prueba de la ronda (direcciones únicas por corrida, sin borrado por diseño, plan §5.6), incluidos los creados por las referencias y daños.

## Fallos
Ninguno nuevo de la app más allá de los dos hallazgos que las pruebas deben poner en rojo.

## Preguntas para el usuario o el Manager
- **Medida de "dentro de la tarjeta" (BRK-U-1):** el contrato dice "la descripción y la dirección corta se parten dentro de la tarjeta" y "columna de 640 px". Exijo tarjeta <= 640 px y texto dentro de ella. Si el coder escoge un estilo que parte el texto pero ensancha la tarjeta a propósito, lo detectaría; creo que es lo correcto. Recomendación: dejarlo así.
- **Rechazo exacto de BRK-U-2:** exijo 400 `INVALID_BODY` (plan §5.4 actualizado en 6a15e31), más estricto que "no 201" del hallazgo. Un coder que rechace con 403 u otro código fallaría; es lo que dice el plan.

## Fallo sin explicar
Ninguno.

## Lecciones propuestas
- Una prueba de "sin desplazamiento horizontal" no basta con `scrollWidth <= clientWidth`: `overflow-x: hidden` la pone en verde sin arreglar nada. Hay que medir también que el texto y la tarjeta sigan dentro del contenedor y de la columna de diseño — la prueba de las pruebas lo mostró en la primera corrida (categoría Herramienta).
- La guarda del tester no permite borrar archivos: las pruebas temporales de "prueba de las pruebas" conviene hacerlas desde un parámetro de la línea de comandos o pedir al Manager que borre — por qué: quedaron dos archivos vacíos que él debe limpiar.

## Autorrevisión
**Trabajo A — Rondas:** 2 · **Ronda 1:** 1 ❌ (punto 9: el daño "solo oculta el desborde" salía en verde a 1366 px y el de 320 px en rojo solo por otra razón) → agregué las lecturas de caja, columna de 640 px y texto dentro de la tarjeta · **Ronda 2:** 0 ❌

| # | Punto | Resultado | Evidencia |
|---|---|---|---|
| 1 | TC con su prueba | ✅ | Esta ronda no tiene `TC-XXX`; cada prueba lleva el ID del hallazgo (`BRK-U-1` ×2, `BRK-U-2`) en el nombre. Sin restricción dura propia (C-012 queda cubierta por BRK-U-2) |
| 2 | Solo pruebas del lote | ✅ | Solo `review-round-1.spec.ts` y `review-round-1-checks.ts`; BRK-C-2 no está. Más los dos temporales vacíos (declarados arriba) |
| 3 | Cada aserción apoyada en el contrato | ✅ | 320/62 y 1366/150 del reporte del breaker; 400 `INVALID_BODY` del plan §5.4; 201 del §5.4; ids del §5.5; 640 px del design-system §1 y F-001 §5.5 |
| 4 | Textos exactos y caracteres especiales | ✅ | El único texto exacto es `{"error":"INVALID_BODY"}` (ASCII, copiado del plan §5.4). Búsqueda de `\u` y `.only/.skip`: 0 coincidencias. Los acentos de comentarios y nombres están escritos directos; ninguna aserción depende de un carácter especial |
| 5 | Rechazo con mensaje o código exacto y sin guardar | ✅ | BRK-U-2: 400 + cuerpo exacto `{"error":"INVALID_BODY"}`, y el dueño crea la misma dirección con 201 (nada se guardó) |
| 6 | Bordes con valores límite | ✅ | 150 caracteres = máximo de la descripción; 62 de nombre de archivo; 320 px (mínimo del diseño) y 1366 px. Sin resultados sin definir. No reescribí pruebas viejas |
| 7 | Rojo por la razón correcta | ✅ | Tabla de Cobertura: 498 > 320, 1539 > 1366, 201 en vez de 400 y 409 en vez de 201. No son errores de importación; las precondiciones (enlace creado, descripción visible, envío `text/plain` real) pasan antes del fallo |
| 8 | Ninguna pasa antes del código | ✅ | 3 de 3 en rojo (última corrida) |
| 9 | Prueba de las pruebas | ✅ | Con archivo temporal (ya vacío): **referencia** U-1 (`*{overflow-wrap:anywhere;min-width:0}` inyectado) verde a 320 y 1366; **referencia** U-2 (ruta que responde 400 `INVALID_BODY` si el tipo no es JSON) verde. **Daños en rojo, cada uno visto fallar:** `overflow-x:hidden` (320: caja a 497,9 px; 1366: tarjeta de 1151,6 px > 640), puntos suspensivos (texto a 480,9 > tarjeta 304 y a 1513,6 > 979), "responde 400 pero guarda" (dueño recibe 409), "responde 403 en vez de 400" (falla el 400 exacto). Primera vuelta: el daño `overflow-x:hidden` pasó en verde a 1366 px → corregí la prueba (ronda 1) y repetí todo en la ronda 2 |
| 10 | Medidas | ✅ | Tolerancias: 0,5 px (subpíxeles) y 640,5 px; todo se calcula con lo medido en la misma prueba (`clientWidth`, borde de la tarjeta). Letra de la máquina, sin comparar con diseño; sin transiciones. Con la referencia hay margen (el texto parte dentro de la tarjeta) |
| 11 | Variantes y verbos | ✅ | Los dos anchos del reporte tienen cada uno su corrida; BRK-U-2 es una sola variante (`text/plain`), que es la pedida. No cubro `x-www-form-urlencoded` ni `multipart` (las prueba el coder con unitarias, §5.4) |
| 12 | Capturas de estados | ✅ (no aplica) | La ronda no cambia la apariencia de ningún estado aprobado salvo el texto largo; lo indicó el Manager |
| 13 | Revisión estática | ✅ | `npx tsc --noEmit` y `npx eslint tests`: salida vacía, sin errores |
| 14 | Prueba del coder | ✅ | Sí, siguiendo el plan: partir el texto dentro de la tarjeta de 640 px (R1-3) y 400 `INVALID_BODY` para `Content-Type` distinto de JSON (R1-2), ambos escritos en §4 y §5.4. Mi referencia las pone en verde sin leer código |
| 15 | Prueba del saboteador | ✅ | **BRK-U-1 (320 y 1366):** solo ocultar el desborde, usar puntos suspensivos, o ensanchar la tarjeta → atrapados por tarjeta <= 640 px, texto dentro de la tarjeta y `scrollWidth`. **BRK-U-2:** rechazar con otro código (403/415) → falla el 400 exacto; responder 400 pero guardar → el dueño recibe 409; validar solo `application/x-www-form-urlencoded` → el `text/plain` sigue dando 201 |

STATUS: DONE

# Ronda 2 - trabajo A - VS-001
**Fecha:** 2026-12-09

## Resumen
Escribí en rojo las pruebas de R2-1 (REV-1, 11 de integración con `createLinkHandler` y `createTestDb`) y de R2-2 (SEC-1, 7 E2E con el `request` de Playwright, una por respuesta de la lista del contrato). Corrí solo mis archivos: 6 de 11 integración en rojo y 7 de 7 E2E en rojo, por la razón correcta. Los otros 5 de integración pasan ya, como controles (explicados abajo). R2-3 y R2-4 no me tocan.

## Cobertura
| Caso | Prueba (archivo) | Tipo | Restricción | Resultado (razón del rojo) |
|---|---|---|---|---|
| REV-1: 420 `ñ` → 201 y 1 enlace | `integration/review-round-2-cases.ts` (corre `review-round-2.test.ts`) | Integración | §5.1.2 ronda 2; C-015 | **Rojo:** 500 en vez de 201 (`expectCreated`, `result.status`) |
| REV-1: la de 420 otra vez → 409 y sigue 1 | ídem | Integración | CA-9, §5.4 | **Rojo:** la preparación da 500 en vez de 201 (la primera no se guarda) |
| REV-1 borde: 2048 caracteres con `ñ` (máximo) → 201, normalizada de 2048 | ídem | Integración | §5.1.1 (2048), §5.3 | **Rojo:** 500 en vez de 201 |
| REV-1 borde: 2049 con `ñ` → 400 `TOO_LONG`, nada guardado | ídem | Integración | §5.1.1 | **Verde ya (control):** el largo lo decide la validación sobre lo escrito, no la normalizada. Vigila que el arreglo no cambie el tope |
| REV-1: `ñ` en ruta, parámetros y fragmento → `normalizedUrl` con `ñ` | ídem | Integración | §5.1.2 (decodeURI sobre ruta + `search` + `hash`) | **Rojo:** `normalizedUrl` = `.../a%C3%B1?q=%C3%B1#%C3%B1` en vez de `.../añ?q=ñ#ñ` |
| REV-1: guardada `https://ejemplo.com/ñ` → `normalizedUrl` con `ñ` | ídem | Integración | §5.1.2 | **Rojo:** `%C3%B1` en vez de `ñ` |
| REV-1: guardada `ñ`, `https://ejemplo.com/%C3%B1` → 409, sigue 1 | ídem | Integración | CA-9, §5.1.2 | **Verde ya (control):** hoy las dos formas se normalizan igual (a `%C3%B1`), así que ya da 409. Vigila que decodificar una sola de las dos las separe. La forma guardada de `normalizedUrl` la fija la prueba anterior |
| REV-1: orden inverso (guardada `%C3%B1`, llega `ñ`) → 409 | ídem | Integración | §5.1.2 | **Rojo:** `normalizedUrl` guardada = `%C3%B1` en vez de `ñ` (afirmación de preparación del contrato) |
| REV-1: `a%2Fb` frente a `a/b` → 201 las dos, 2 enlaces, `a%2Fb` conserva `%2F` | ídem | Integración | §5.1.2 (`decodeURI` no decodifica `/`) | **Verde ya (control):** hoy nada se decodifica. Atrapa `decodeURIComponent` (ver daños) |
| REV-1: orden inverso (`a/b`, luego `a%2Fb`) → 201 y 2 enlaces | ídem | Integración | §5.1.2 | **Verde ya (control)**, igual razón |
| REV-1: `%` mal formado (`a%E0%A4%A`) → 201, `normalizedUrl` igual | ídem | Integración | §5.1.2 ("si `decodeURI` lanza…") | **Verde ya (control):** hoy no se decodifica, nada lanza. Atrapa un `decodeURI` sin `try/catch` (500) |
| SEC-1: `GET /` (200) | `e2e/review-round-2-checks.ts` (corre `review-round-2.spec.ts`) | E2E (request) | §5.4 encabezados | **Rojo:** el código HTTP pasa y los 4 encabezados son `undefined` |
| SEC-1: `GET /admin` sin clave (401) | ídem | E2E | §5.4 | **Rojo:** 4 × `undefined` |
| SEC-1: `GET /admin` con clave (200) | ídem | E2E | §5.4 | **Rojo:** 4 × `undefined` |
| SEC-1: `POST /api/links` 201 | ídem | E2E | §5.4 | **Rojo:** 4 × `undefined` |
| SEC-1: `POST /api/links` 400 | ídem | E2E | §5.4 | **Rojo:** 4 × `undefined` |
| SEC-1: `GET` de un código existente, 307 sin seguir la redirección | ídem | E2E | §5.4 | **Rojo:** 4 × `undefined` (el 307 se obtiene: el código HTTP pasa) |
| SEC-1: `GET /aB3x-9` (404) | ídem | E2E | §5.4 | **Rojo:** 4 × `undefined` |

## Resultados de la ejecución
- Pruebas del coder: no corridas (no me tocan).
- Pruebas del tester (solo los archivos nuevos): integración `npx vitest run tests/acceptance/integration/review-round-2.test.ts --maxWorkers=1` → **5 en verde (controles) / 6 en rojo**; E2E `npx playwright test tests/acceptance/e2e/review-round-2.spec.ts` (servidor local `npm run dev`, con `.env.local`) → **0 en verde / 7 en rojo**.
- Regresión: la CI (la verifica el Manager).
- Evidencia: no guardé nada en `evidence/` (es un rojo; las capturas de un rojo se borran).
- Revisión estática: `npx tsc --noEmit` y `npx eslint tests` sin salida (sin errores), también tras vaciar los temporales.
- **Archivos temporales que no pude borrar** (mi guarda no permite `rm`): `web/tests/acceptance/integration/tmp-ref-round2.test.ts` y `web/tests/acceptance/e2e/tmp-ref-round2.spec.ts`. Los dejé **casi vacíos**: un comentario y una prueba `skip` (un archivo `*.test.ts` totalmente vacío haría fallar `npm test` con "No test suite found"). **Pido al Manager que los borre antes del commit.** Búsqueda de `TEMP`, `MODE` y `tmp-ref` en `web/tests`: 0 resultados.

## Fallos
Ninguno de la app que reportar todavía: es el rojo previsto antes del código.

| # | Caso | Clasificación | Cómo reproducirlo | Evidencia |
|---|---|---|---|---|
| — | — | — | — | — |

## Preguntas para el usuario o el Manager
- **Los controles verdes (5) y el criterio del punto 8.** Pasan antes del código a propósito: protegen que el arreglo con `decodeURI` no junte ni separe de más. Si el Manager prefiere 11 de 11 en rojo, dímelo, pero perderíamos esos controles.
- **ID de las pruebas:** la ronda no tiene `TC-XXX` propios (el plan §4 no los asigna); los nombres llevan `REV-1` y `SEC-1`. Si se quieren TC-IDs, que el Manager los asigne.
- **Aviso para el coder (sin pedirle nada fuera del plan):** el contrato dice "ruta sin la barra final + `url.search` + `url.hash`" con `decodeURI`; mi caso de `añ?q=ñ#ñ` exige que se decodifique **también** `search` y `hash`, como dice el plan.

## Fallo sin explicar
Ninguno.

## Lecciones propuestas
- **Una prueba de rechazo o de borde con "preparación" comparte la aserción de `normalizedUrl`:** si un caso de comportamiento (409) usa la preparación del que fija la forma guardada, el rojo se contagia y deja de ser un control. Separar "comportamiento" y "forma guardada" en casos distintos. — me pasó en la primera corrida: el caso `ñ`/`%C3%B1` salió rojo por la forma guardada, no por el 409.
- **Para probar encabezados HTTP sin tocar el código de la app, un servidor `node:http` falso en la prueba (referencia) y daños en la misma prueba funcionan con el `request` de Playwright**, sin navegador. — permitió la prueba de las pruebas del punto 9 sin leer ni cambiar la app.

## Autorrevisión
**Trabajo A — Rondas:** 2 · **Ronda 1:** 1 ❌ → el caso `ñ` frente a `%C3%B1` (409) salía rojo en la preparación por `normalizedUrl`, no por el comportamiento; lo separé en dos casos (comportamiento = control verde; forma guardada = rojo) · **Ronda 2:** 0 ❌

| # | Punto | Resultado | Evidencia |
|---|---|---|---|
| 1 | TC con su prueba | ✅ | Pasos R2-1 y R2-2 del plan §4 fila "Ronda 2": 11 casos de integración (los 4 pedidos y sus bordes) y 7 E2E (las 7 respuestas del contrato). Sin `TC-XXX` propios en la ronda (ver Preguntas). No hay restricción dura nueva citada |
| 2 | Solo del lote | ✅ | Archivos nuevos: `review-round-2.test.ts`, `review-round-2-cases.ts`, `review-round-2.spec.ts`, `review-round-2-checks.ts`, más los 2 temporales vaciados. `git status`: solo esos. R2-3 y R2-4 no escritos |
| 3 | Apoyo en el contrato | ✅ | Cada caso cita §5.1.2 (ronda 2), §5.1.1, §5.3 o §5.4 en su nombre, comentario o mensaje. Largos de 420, 2048 y 2049 salen del plan (420 explícito; 2048 máximo de §5.1.1) con guarda de largo (`urlOfExactLength`, L-035). El caso `%` mal formado se apoya en la frase "si `decodeURI` lanza…". `new URL` deja `a%E0%A4%A` igual: verificado con la referencia en verde |
| 4 | Textos exactos y escapes | ✅ | Encabezados y códigos copiados del plan §5.4 (`DUPLICATE_LONG_URL`, `frame-ancestors 'none'`…). La `ñ` en datos viene de `N_TILDE` (`String.fromCharCode(0x00f1)`); en nombres y comentarios hay `ñ` escrita directamente (texto, no escape): la búsqueda de `\u` en los 4 archivos no halla nada que se convierta. Búsqueda de invisibles: ninguno |
| 5 | Rechazos con mensaje exacto | ✅ | 409 con `expectRejection(…, 409, {error:"DUPLICATE_LONG_URL"})` y cuerpo/`no-store`; 400 `TOO_LONG` con `expectValidation`; en los dos, la tabla queda igual o vacía (`toStrictEqual`). Fallan por su razón: preparación en 500 o `normalizedUrl` equivocada, no por ruta inexistente |
| 6 | Bordes | ✅ | 420 (pedido), 2048 (máximo), 2049 (justo después), `ñ` en ruta/`search`/`hash`, `%2F` frente a `/` en los dos órdenes, `%` mal formado, `ñ` frente a `%C3%B1` en los dos órdenes. Sin resultados sin definir. No reescribí pruebas viejas |
| 7 | Rojo por la razón correcta | ✅ | Tabla de Cobertura. Integración: 3 × "expected 500 to be 201", 3 × `normalizedUrl` `%C3%B1` frente a `ñ`. E2E: 7 × los 4 encabezados `undefined` con el código HTTP correcto ya verificado (300 ms por prueba: sin errores de red) |
| 8 | Ninguna pasa antes del código | ✅ (con justificación) | E2E 7/7 en rojo. Integración 6 rojos y 5 verdes **justificados como controles** (ver Cobertura y Preguntas): 2049, `ñ`→`%C3%B1` 409, `a%2Fb` ×2, `%` mal formado |
| 9 | Prueba de las pruebas | ✅ | **Integración**, con `vi.mock` de `normalize-long-url` en un temporal: **referencia** (`new URL` + `decodeURI` en ruta+`search`+`hash`, con `try/catch`, sin la barra final) → **11/11 verde**. **Daños, cada uno visto en rojo:** `decodeURIComponent` → 3 rojos (409 en vez de 201 en `a%2Fb`/`a/b`, ambos órdenes, y 500 en el `%` mal formado); `decodeURI` sin `try/catch` → 1 rojo (500 en el `%`); decodificar solo la ruta → 1 rojo (`?q=%C3%B1#%C3%B1` sin devolver); sin decodificar (estado actual) → 6 rojos. **E2E**, con servidor `node:http` falso y los mismos casos: **referencia con los 4 encabezados → 7/7 verde**; **daños en rojo:** falta `X-Frame-Options` (GET /), CSP `frame-ancestors 'self'` (GET /), 404 sin encabezados, 307 sin encabezados, 401 sin encabezados, `X-Content-Type-Options` vacío en los POST. Los 4 valores se leen juntos y se comparan una vez. Búsqueda de temporales: ver Resultados |
| 10 | Medidas | ✅ (no aplica) | No miden píxeles ni letra |
| 11 | Variantes y verbos | ✅ | Los 4 casos pedidos y sus órdenes inversos; las 7 respuestas del contrato, una prueba por respuesta. `Referrer-Policy` equivocado: vigilado por la lectura conjunta, pero **no corrí ese daño** (corrí 6 de 7 modos); lo cubre la misma comparación de los 4 valores |
| 12 | Capturas | ✅ (no aplica) | La ronda no cambia la apariencia; solo encabezados HTTP y lógica |
| 13 | Revisión estática | ✅ | `npx tsc --noEmit` y `npx eslint tests`: salida vacía. `npm run lint`/`typecheck` no los permite mi guarda; los equivalentes dieron verde |
| 14 | Prueba del coder | ✅ | Sí, solo con el plan: `decodeURI` sobre ruta+`search`+`hash` con `try/catch` (§5.1.2) y `headers()` con `source: "/:path*"` (§5.4). La referencia sin código de la app los pone en verde. Un único detalle del plan es implícito: la comparación de `normalizedUrl` con la `ñ` presupone que la barra final se quita antes de decodificar; no cambia el resultado |
| 15 | Prueba del saboteador | ✅ | **REV-1:** no decodificar → 6 rojos; `decodeURIComponent` → `a%2Fb` y `%` mal formado; sin `try/catch` → `%` mal formado (500); solo ruta → caso `añ?q=ñ#ñ`; subir el tope o medir la normalizada → bordes 2048/2049. **SEC-1:** `headers()` solo en algunas rutas → el caso de esa respuesta; valor equivocado → comparación exacta; encabezado ausente en 404/307/401 → su caso |

STATUS: DONE
