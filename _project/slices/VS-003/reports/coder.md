# Lote 1
**Fecha:** 2026-12-14 · **Rama:** feature/VS-003-ver-mis-enlaces

## Pasos construidos
| Paso | Commits (test → feat → refactor) | Casos de prueba cubiertos | Razón del rojo |
|---|---|---|---|
| P-1 `listLinks` y `parsePage` | `35ceeda` test → `4ba1f89` feat | TC-110, 111, 112, 118 (y CA-46, CA-51) | Con el esqueleto neutro: `expected [] to strictly equal ['Enlace 21', …]` (0 filas en vez de 10) y `expected 1 to be 2` en `parsePage(["2"])`. 8 rojos de 22; los 14 verdes son rechazos que el esqueleto ya cumplía (protección) |
| P-1 `listLinksHandler` | `e56feed` test → `d65c4c3` feat | TC-110, 112, 113, 118, 128 (CA-47) | `expected 200 to be 401`, `expected '{}' to be '{"links":[…'` y `expected 200 to be 500`: 7 de 7 rojos |
| P-1 `GET` en `route.ts` | `da2c59f` test → `60959ef` feat | DT-005 para `GET` | `TypeError: GET is not a function` (la ruta aún no exportaba `GET`) |
| P-1 (ajuste de mi prueba) | `fc69da5` test | — | Ver "Fallo sin explicar". No fue rojo: fue un tiempo agotado de mi propia prueba |
| P-2 `formatDate` | `a5b869b` test → `d168044` feat → `56ea74e` refactor | TC-116 | Con el esqueleto en UTC: `expected '2027-01-01' to be '31/12/2026'` (3 de 3 rojos) |

**Rojo de la E2E antes de tocar `route.ts` (L-041):** `npx playwright test list-links-access.spec.ts` dio **11 rojos y 3 verdes**. Los 11 fallaron con `Expected: 200 / Received: 405` (o 401 esperado y 405 recibido). Los 3 verdes son los de "pedir el panel", justificados en el plan.

## Explicación para el usuario
### P-1 — Entregar una página de enlaces
Ahora el servidor sabe responder a "dame los enlaces". `listLinks` (en `web/src/server/links/list-links.ts`) cuenta los enlaces activos y entrega de 10 en 10, del más reciente al más antiguo; si dos se guardaron en el mismo instante, va primero el que se guardó de último. Si alguien pide una página que no existe, recibe la 1. `parsePage` lee el número de la dirección y, si viene raro (letras, ceros, dos números), usa la 1. `listLinksHandler` (`list-links-handler.ts`) es el portero: primero mira que haya sesión (si no, 401, igual que al acortar), luego la página, y devuelve solo los cinco datos de cada enlace, incluida la dirección corta. Si algo falla, responde 500 sin cookies. `route.ts` solo conecta ese portero a la misma dirección `/api/links`, pero con `GET`.

### P-2 — Fecha en hora de Bogotá
`formatDate` (`web/src/ui/format-date.ts`) convierte la fecha que guarda la base (en hora universal) a la fecha que verá el dueño, `DD/MM/AAAA`, siempre en hora de Bogotá, esté la máquina donde esté. Así un enlace creado a las 11:30 p. m. del 31 de diciembre se muestra como 31/12/2026 y no como 01/01/2027. Todavía no se ve en pantalla: la usa el listado del lote 2.

## Estado de las pruebas
- Cierre del lote: revisión estática **ok** (`npm run lint`: 0 errores y 1 aviso que ya existía en `LoginScreen.tsx`, que no es de este lote; `npm run typecheck` ok) · unitarias e integración **730/730** (`npm test`; incluye las 72 de `list-links.test.ts` y las 21 de `link-date.test.ts`) · E2E del lote **14/14** (`npx playwright test list-links-access.spec.ts --reporter=dot`) · E2E afectadas **36/36** (`npx playwright test shorten.spec.ts --reporter=dot`, ver "Fallo sin explicar").

## Variables de entorno nuevas
- Ninguna.

## Desviaciones del plan
- Ninguna. En P-1 hay tres pares test → feat (uno por cada archivo: `list-links`, `list-links-handler` y `route`), porque el paso crea tres piezas con su propia prueba.

## Fallo sin explicar
- **`npm test`, primera corrida:** falló 1 de 730, mi prueba `list-links-handler.test.ts › a database that fails…` por "Test timed out in 5000ms". Causa: la prueba creaba una segunda base en memoria y, con la máquina cargada, tardó más de 5 s. Es un defecto de mi prueba, no del código. Lo corregí con una base simulada que lanza error (commit `fc69da5`) y repetí: 730/730.
- **`shorten.spec.ts`, primera corrida:** falló 1 de 36 (`nuevo envío tras copiar…`) con "Test timeout of 30000ms" en `page.waitForLoadState("networkidle")` de `openReadyPanel`. En este lote el panel todavía no pide el listado, así que no depende de mi código; coincide con R-10 (servidor `next dev` frío y lento). Repetida una vez: 36/36. No lo investigué más.
- Sin "Falta AUTHORIZED_EMAIL" ni "Hook timed out" (T-020) en ninguna corrida.

## Lecciones propuestas
- Una prueba que necesita "una base caída" no debe crear otra base en memoria: con la máquina cargada pasa de los 5 s; basta un objeto falso cuya consulta lance error — es más rápida y prueba lo mismo (que el manejador atrapa el error).

## Autorrevisión
**Rondas:** 1 · **Ronda 1:** 0 ❌ · **Ronda 2:** no hizo falta · **Líneas en la carpeta del código:** 102 (`list-links.ts` 36, `list-links-handler.ts` 43, `route.ts` 11, `format-date.ts` 12; estimación del plan: ~115)

| # | Punto | Resultado | Evidencia |
|---|---|---|---|
| 1 | TDD visible | ✅ | `git log --oneline main..HEAD`: cada `feat(P-X)` va después de su `test(P-X)`; P-2 además trae `refactor`. Los 3 pares de P-1 y el de P-2 en orden |
| 2 | Rojo leído | ✅ | Columna "Razón del rojo": aserciones exactas (`expected 200 to be 401`, `expected '2027-01-01' to be '31/12/2026'`, `405`); el rojo de `GET is not a function` es porque la ruta aún no exportaba `GET` |
| 3 | Verde fresco | ✅ | Playwright arranca su propio servidor en cada corrida (`[WebServer]` en la salida) y Vitest lee los archivos actuales; `npm test` y las E2E se corrieron después del último commit de código |
| 4 | Ninguna prueba ablandada | ✅ | `git diff --stat` de cada `feat`: solo tocan su archivo de código, ningún archivo de prueba. Los archivos del tester no cambiaron (`git diff --stat 892cda7..HEAD` solo lista `web/src/…`). Única edición posterior a una prueba mía: `fc69da5`, commit `test` aparte y explicado |
| 5 | Sin `.only` / `.skip` | ✅ | Búsqueda en `web/src`: 0 resultados |
| 6 | Alcance | ✅ | Los 8 archivos cambiados son los del mapa de P-1 y P-2 (§3): `list-links.ts`, `list-links-handler.ts`, `route.ts`, `format-date.ts` y sus pruebas |
| 7 | Configuración sin tocar | ✅ | El diff no incluye `playwright.config.ts`, `vitest.config.mts`, `next.config.ts`, `ci.yml`, `proxy.ts` ni `package.json` |
| 8 | Interfaces exactas | ✅ | `PAGE_SIZE`, `parsePage(values: string[])`, `listLinks(db, page)`, `listLinksHandler(request, deps)`, `formatDate(instant)`, `GET` en `/api/links`, cuerpos y códigos de §5.2; las 72+21 pruebas del tester en verde |
| 9 | Caracteres especiales | ✅ | Sin textos de pantalla en este lote; el regex `/^[1-9][0-9]*$/` no lleva banderas (la prueba incluye `２` de ancho completo y da 1) |
| 10 | Pantalla | ✅ (no aplica) | Lote sin pantalla |
| 11 | Refactor acotado | ✅ | Solo `56ea74e`: toca únicamente `format-date.ts` (2 líneas) |
| 12 | Sin depuración, TODO, código comentado ni funciones sin usar | ✅ | Búsqueda de `console.`, `TODO`, `FIXME`: 0. `listLinksHandler`, `listLinks`, `parsePage` y `PAGE_SIZE` se usan; `formatDate` la usará el lote 2 (está en el plan) |
| 13 | Tamaño | ✅ | 102 líneas de código de la app contra ~115 estimadas (límite 200) |
| 14 | Prueba del saboteador | ✅ | (razonado, no ejecutado) P-1: quitar `desc(links.id)` → falla "CA-46 … mismo instante"; quitar el filtro `isActive` → "TC-111"; quitar `page <= pageCount` → "CA-51"; quitar el 401 del manejador → "CA-47"; quitar el `try/catch` de `GET` → la prueba de `route.test.ts`. P-2: cambiar la zona a UTC → "TC-116 … 04:30 UTC" |
| 15 | Prueba del usuario | ✅ | Ver "Explicación para el usuario": cada función en 2–5 frases, con los nombres del glosario |

STATUS: DONE

# Lote 1 - ajuste
**Fecha:** 2026-12-14 · **Commit de código:** `25802c9` `test(P-1): una base por grupo e IDs de los casos` · El código de la app no se tocó.

## Qué cambió (solo en mis dos archivos de prueba)
1. **Una base por grupo (L-059, L-064, L-069):** `list-links.test.ts` y `list-links-handler.test.ts` crean la base en `beforeAll`, la cierran en `afterAll` y vacían en `beforeEach` las tablas que usan de esa base en memoria: `links` en la de `listLinks`; `links` y `sessions` en la del manejador (patrón de `session.test.ts`).
2. **IDs según F-005** (solo nombres):
   - `list-links.test.ts`: inhabilitados TC-111 → **TC-115**; empate "mismo instante" CA-46 → **TC-111**; `parsePage`: `02`, ` 2`, `2 `, `+2`, `２` y dos números pasan a **TC-119**; el resto sigue en TC-118.
   - `list-links-handler.test.ts`: "sin sesión 401" CA-47 → **TC-128**; "pide la página de la dirección" TC-113 → **TC-112**; el caso de página inválida o repetida se llama **TC-118 y TC-119** (es una sola prueba con un bucle).

## Mismas aserciones y misma cantidad de casos
- Antes y después: `list-links.test.ts` **22** casos y `list-links-handler.test.ts` **7**, total **29** (`npx vitest run` de ambos: 29/29). Ninguna aserción cambió ni se quitó. Las fechas, los datos y los textos esperados son los mismos; solo cambian dónde se crea la base, qué se vacía y los nombres.
- Efecto lateral: los dos archivos pasan de ~30 s a ~11 s en conjunto.

## Estado de las pruebas
- `npm run lint`: 0 errores (el mismo aviso anterior de `LoginScreen.tsx`) · `npm run typecheck`: ok · `npm test`: **730/730** (39 archivos).

## Fallo sin explicar
- Ninguno.

STATUS: DONE
