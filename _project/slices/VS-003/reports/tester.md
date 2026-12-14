# Lote 1
**Fecha:** 2026-12-14 · **Trabajo A** · VS-003, pasos P-1 y P-2

## Resumen
Escribí las pruebas de aceptación del lote 1: dos de integración (`list-links.test.ts`, 72 casos; `link-date.test.ts`, 21) y una E2E con `request` (`list-links-access.spec.ts`, 14). Las de integración fallan en rojo por módulo inexistente y, con una referencia hecha solo con el plan, pasan 72/72 y 21/21 y cada daño las pone en rojo. De la E2E, 4 casos fallan por la razón correcta (GET /api/links responde 405) y 1 pasa a propósito (protege VS-002). Los otros 9 **no pude correrlos**: el entorno no trae `AUTH_HASH_SECRET`, que necesita `createTestSession`. Por eso cierro en BLOCKED (ver "Preguntas").

## Cobertura
| Caso | Prueba (archivo) | Tipo | Restricción | Resultado (y razón del rojo) |
|---|---|---|---|---|
| TC-110 | `list-links.test.ts` (6 órdenes de guardado, cuerpo exacto con 2 orígenes, tipo de contenido ×4, solo lectura) y `list-links-access.spec.ts` (servidor real: fila de primera, 5 campos, sin CORS, tipo de contenido) | Integración + E2E | C-009 | Integración: rojo, módulo `list-links-handler` inexistente. E2E: 3 casos con sesión sin correr (falta `AUTH_HASH_SECRET`) |
| TC-111 | `list-links.test.ts` (11 empatados; variante de empate parcial) | Integración | C-009, A-004 | Rojo, módulo inexistente |
| TC-112 | `list-links.test.ts` (1, 9, 10, 11, 20, 21 con todas sus páginas; 0) | Integración | C-009, A-004 | Rojo, módulo inexistente |
| TC-115 | `list-links.test.ts` (10+1, 11+1, 0+1 inhabilitado; variante con uno en medio) | Integración | C-006, C-009 | Rojo, módulo inexistente |
| TC-116 | `link-date.test.ts` (los 4 exactos, 11 bordes, 5 zonas de la máquina) | Unitaria | C-014 | Rojo, módulo `ui/format-date` inexistente |
| TC-118 | `list-links.test.ts` (12 valores inválidos o inexistentes + controles 1, 2, 3) | Integración | C-009 | Rojo, módulo inexistente |
| TC-119 | `list-links.test.ts` (11 valores con algo pegado + 3 controles) | Integración | C-009 | Rojo, módulo inexistente |
| TC-128 | `list-links.test.ts` (sin cookie, otras cookies, inventado, otro nombre, huella, vencida, 7 días exactos, Basic, secreto ausente/vacío/31/32, orden sesión→página) y `list-links-access.spec.ts` ("pedir el panel" ×3 y listado ×3 y orden) | Integración + E2E | C-012, A-007 | Panel sin sesión: pasa hoy a propósito (protege VS-002). Listado sin sesión: rojo, 405 en vez de 401. Los dos con sesión vencida o inventado: sin correr (ver abajo) |
| TC-130 | `list-links-access.spec.ts` (200, 200 con `page=abc`, 401, 401 inventado) | E2E | — | Los 401: rojo, 405. Los 200: sin correr |
| (500) | `list-links.test.ts` (base cerrada) | Integración | — | Rojo, módulo inexistente |

## Resultados de la ejecución
- Pruebas del coder: no aplica (aún no hay código).
- Pruebas del tester: integración, 2 archivos en rojo (0 casos corren, `Cannot find package '@/server/links/list-links-handler'` y `'@/ui/format-date'`). E2E: 14 casos → 1 verde (justificado), 4 rojos por 405, 9 sin poder correr (`Falta AUTH_HASH_SECRET`).
- Con referencia temporal (solo con el plan): `list-links.test.ts` 72/72 y `link-date.test.ts` 21/21 en verde.
- Regresión: la CI (la verifica el Manager).
- Evidencia: no se guardó (es un rojo).
- `npx eslint tests`: limpio. `npx tsc --noEmit`: solo los 2 errores esperados de módulo inexistente.

## Fallos
| # | Caso | Clasificación | Cómo reproducirlo | Evidencia |
|---|---|---|---|---|
| 1 | Todos los de la E2E que usan `createTestSession` (9) | Configuración, no defecto | `npx playwright test tests/acceptance/e2e/list-links-access.spec.ts`: `Error: Falta AUTH_HASH_SECRET (plan §2.3)` en `session-support.ts:46` | Salida de la corrida |

## Preguntas para el usuario o el Manager
- **BLOCKED:** `web/.env.local` ya está y `DATABASE_URL` funciona (el caso "pedir el panel sin sesión" insertó su enlace), pero el proceso de pruebas no ve `AUTH_HASH_SECRET`. Hay que añadirla a `web/.env.local` (con el mismo valor que usa el servidor local; ver `.env.example`). Sin ella tampoco corre ninguna E2E de VS-002 que cree sesión. Con ella, solo falta correr la E2E de nuevo y confirmar que los 9 casos fallan por 405.
- **Borrar dos archivos temporales** (no tengo permiso para borrar): `web/tests/acceptance/integration/tmp-ref-list-links.ts` y `tmp-ref-format-date.ts`. Ya están vaciados (`export {};`) y nada los importa.
- Criterio no verificable: qué hace `formatDate` con una fecha inválida (`Invalid Date`); el plan no lo define y no lo probé.
- La E2E real no verifica contra el servidor la **sesión cerrada** de TC-128: depende de `closeSession` (P-8, lote 5), así que queda para ese lote.

## Fallo sin explicar
Ninguno.

## Lecciones propuestas
- Un tester que no puede borrar archivos necesita un lugar fijo para las referencias temporales (p. ej. `web/tests/tmp/` ignorado por git) — así el Manager no tiene que limpiar a mano.
- `describe` grande con muchos `for` supera la complejidad 10 de ESLint (DT-009): partir en varios `describe` desde el principio.

## Autorrevisión
**Trabajo A — Rondas:** 2 · **Ronda 1:** 1 ❌ (complejidad 14 del `describe`) → partido en 3 bloques · **Ronda 2:** 2 ❌ que no dependen de mí (puntos 7-parcial/8 y 9 de la E2E: falta `AUTH_HASH_SECRET`)

| # | Punto | Resultado | Evidencia |
|---|---|---|---|
| 1 | Cada TC del lote tiene prueba con su ID; restricciones duras | ✅ | TC-110, 111, 112, 115, 116, 118, 119, 128 y 130 en los nombres (tabla de cobertura); C-006, C-009, C-012 y C-014 con prueba propia |
| 2 | Solo pruebas del lote | ✅ | 3 archivos pedidos; el 500 y TC-128 de "sesión cerrada" no entran (P-8) |
| 3 | Aserciones apoyadas en el contrato | ✅ | Cada archivo cita en su cabecera plan §3 P-1/P-2, §5.1, §5.2 y los CA; valores de cuerpo, orden y límites vienen de §5.2 y TC |
| 4 | Textos exactos y caracteres especiales | ✅ | `{"error":"UNAUTHORIZED"}`, `INTERNAL_ERROR` copiados del plan; ñ por `N_TILDE`; ancho cero y `２` como `%E2%80%8B` y `%EF%BC%92`; búsqueda de `\uXXXX`, U+200B, U+00A0 y U+FEFF: 0 coincidencias |
| 5 | Rechazos con mensaje exacto y sin guardar | ✅ | 401 con cuerpo exacto, sin Set-Cookie/WWW-Authenticate/CORS y sin rastro del enlace; 500 exacto. El listado no escribe: prueba "solo lectura" compara `links` y `sessions` |
| 6 | Bordes con valores límite | ✅ | 0, 1, 9, 10, 11, 20, 21; página 0, −1, 4, 1.5, enormes; 7 días exactos −1 ms; secreto 31/32; fronteras de fecha ±1 s. Sin reescrituras de pruebas viejas |
| 7 | Rojo por la razón correcta | ❌ parcial | Integración: `Cannot find package` (el módulo no existe) y, con referencia, cada aserción falla por su valor (ver punto 9). E2E: 405 confirmado en los casos sin sesión; los 9 con sesión no corren por falta de `AUTH_HASH_SECRET` |
| 8 | Ninguna pasa antes del código | ❌ parcial | Integración: 0 de 93 corren. E2E: 1 pasa ("pedir el panel" sin sesión), justificado en el plan §3 P-1; los demás casos de "pedir el panel" no se pudieron correr |
| 9 | Prueba de las pruebas | ❌ parcial | Integración: referencia 72/72 y 21/21 en verde. Daños en rojo: orden solo por id (47 rojos), empate por id ascendente (TC-111), sin filtro de activos (TC-115, 2 rojos), número laxo con `parseInt` (9 rojos), campo de más `normalizedUrl`, `WWW-Authenticate` en el 401; fecha en UTC (14 rojos) y en hora local de la máquina (10 rojos; la guarda de zona actúa). E2E: sin referencia (no puede correr con sesión) |
| 10 | Medidas | ✅ no aplica | Sin pantallas ni medidas |
| 11 | Variantes y verbos con su corrida | ✅ | Cada valor de TC-118/119, cada orden de guardado y cada situación de TC-128 es su propio caso |
| 12 | Capturas | ✅ no aplica | El lote no toca pantallas |
| 13 | Tipos y lint | ✅ | `npx eslint tests` sin salida; `npx tsc --noEmit`: solo 2 errores de módulo inexistente |
| 14 | Prueba del coder | ✅ | Solo exige lo del plan: ordena por `createdAt` y `id` descendentes, `parsePage` del §5.1, cuerpos de §5.2, `formatDate` de §5.1. Los casos con `now` fijo usan la dependencia `now` del §5.1 |
| 15 | Prueba del saboteador | ✅ | TC-110: ordenar por id/updatedAt → cuerpo exacto; TC-111: id ascendente → lista exacta; TC-112: pageCount mal → `pageCount` y filas; TC-115: sin filtro → pageCount; TC-116: UTC/hora local → texto exacto; TC-118/119: `parseInt` → página 1 exigida; TC-128: sin sesión devuelve datos o WWW-Authenticate → 401 exacto; TC-130: encabezados ausentes → igualdad con los 4 de D-026 |

STATUS: BLOCKED — falta `AUTH_HASH_SECRET` en el entorno de las pruebas (`web/.env.local`, o la variable en la terminal): sin ella, 9 de los 14 casos de `list-links-access.spec.ts` no pueden correr y no confirmé su rojo. Lo pone el usuario. Además, el Manager debe borrar `tmp-ref-list-links.ts` y `tmp-ref-format-date.ts`.

# Lote 1 - cierre
**Fecha:** 2026-12-14 · Corrida: `npx playwright test tests/acceptance/e2e/list-links-access.spec.ts --reporter=dot` → **11 en rojo, 3 en verde** de 14. Ya no aparece ningún error de configuración (0 menciones de `Falta` o `AUTH_HASH_SECRET`). No cambié ninguna prueba.

## Caso → razón
| # | Caso | Resultado | Razón |
|---|---|---|---|
| 1 | TC-128 — pedir el panel sin sesión | Verde | Justificado: el 307 a `/login` ya existe desde VS-002; protege lo ya hecho (plan §3 P-1) |
| 2 | TC-128 — listado sin sesión | Rojo | `GET /api/links` responde 405, se esperaba 401 con `{"error":"UNAUTHORIZED"}` |
| 3 | TC-128 — panel con valor de sesión inventado | Verde | Justificado igual que el 1 |
| 4 | TC-128 — listado con valor inventado | Rojo | 405, se esperaba 401 |
| 5 | TC-128 — panel con sesión vencida | Verde | Justificado igual que el 1 |
| 6 | TC-128 — listado con sesión vencida | Rojo | 405, se esperaba 401 |
| 7 | TC-128 (orden) — sin sesión y con página inválida | Rojo | 405, se esperaba 401 |
| 8 | TC-130 — 200 con sesión | Rojo | 405, se esperaba 200 |
| 9 | TC-130 — 200 con `page=abc` | Rojo | 405, se esperaba 200 |
| 10 | TC-130 — 401 sin sesión | Rojo | 405, se esperaba 401 |
| 11 | TC-130 — 401 con valor inventado | Rojo | 405, se esperaba 401 |
| 12 | TC-110 (real) — fila de primera y 5 campos | Rojo | 405, se esperaba 200 |
| 13 | TC-110 (real) — sin CORS con Origin ajeno | Rojo | 405, se esperaba 200 |
| 14 | TC-110 (real) — Content-Type de texto | Rojo | 405, se esperaba 200 |

Comprobación: los 11 `error-context.md` mencionan 405 y ninguno un error de entorno. Los 3 verdes son los tres "pedir el panel"; los 11 rojos son los del listado, como pedía el Manager.

## Autorrevisión — puntos actualizados
| # | Punto | Resultado | Evidencia |
|---|---|---|---|
| 7 | Rojo por la razón correcta | ✅ | Integración: `Cannot find package` del módulo (y, con la referencia, cada aserción fallaba por su valor). E2E: los 11 rojos son 405, tabla de arriba |
| 8 | Ninguna pasa antes del código | ✅ | Integración: 0 de 93 corren. E2E: 3 pasan (filas 1, 3 y 5), justificadas por el plan §3 P-1: protegen el 307 de VS-002 |
| 9 | Prueba de las pruebas | ✅ integración · no aplica E2E | Integración: referencia en verde (72/72 y 21/21) y 8 daños en rojo, ver ronda anterior. E2E: no aplica, porque usa `request` contra el servidor real; `page.route` no intercepta `request` y no hay forma de inyectar una referencia sin escribir la ruta real, que es código de la app |

## Fallo sin explicar
Ninguno.

STATUS: DONE

# Lote 2
**Fecha:** 2026-12-14 · Trabajo A · VS-003 · solo P-3 "Ver los enlaces en el panel"

## Resumen
Escribí `link-list.spec.ts` (23 pruebas), su apoyo `link-list-support.ts` y `link-list-checks.ts`, los estados de capturas (`link-list-capture-states.ts`, `link-list.captures.spec.ts`) y los cambios de §5.9 marcados P-3: `expectLinkListSettled` en `shorten-form-checks.ts` y la salida a `lote-6` con enlaces inventados en 4 archivos de capturas. Rojo del lote: **21 en rojo y 2 en verde** (las dos son LIST-3, justificadas abajo). Con una referencia inyectada desde la prueba, las 21 pruebas del lote (más los escenarios) pasan en verde; 25 daños a propósito se ven en rojo, cada uno por su razón. `tsc` y `eslint tests` sin salida.

## Cobertura
| Caso | Prueba (archivo) | Tipo | Restricción | Resultado / razón del rojo |
|---|---|---|---|---|
| LIST-1 / CA-45, CA-46 | `link-list.spec.ts` LIST-1 (3 enlaces, uno con `<b>…</b> & "ñ"` y otro con dos espacios) | E2E | C-014 | Rojo: "El panel no muestra el listado: no hay link-list…" (el panel de hoy no pide los enlaces) |
| LIST-1 (variantes) | `/admin`, `/admin?`, `?page=abc`, `?page=2` (4 pruebas) | E2E | | Rojo: misma razón |
| TC-114 / CA-48, CA-49 | 0 enlaces y 2 inhabilitados (2 pruebas) | E2E | | Rojo: misma razón |
| TC-117 / CA-50 | Asia/Tokyo y Pacific/Honolulu, con 04:59:59 y 05:00:00 UTC | E2E | C-014 | Rojo: misma razón |
| TC-131 / CA-57 | 500 del servidor y petición cortada | E2E | | Rojo: no aparece `link-list-error-alert` |
| LIST-2 / CA-47 | 150 y 2048 caracteres sin espacios, a 1366 y a 320 | E2E medida | | Rojo: misma razón del listado |
| LIST-4 / CA-56 | 401 al abrir → pantalla de entrada | E2E | | Rojo: `waitForURL` agota 15 s (se queda en `/admin`) |
| QP-1 (plan §5.4.1, §5.5) | "Cargando…" con la respuesta retenida | E2E | | Rojo: no aparece `link-list-loading` |
| Aspecto (maqueta "NUEVO VS-003") | 1366, 640, 639, 320 claro y 1366 oscuro (5) + "Cargando = vacío" (1) | E2E medida | | Rojo: listado ausente / `link-list-loading` ausente |
| LIST-3 | `GET /admin` con sesión → 200 y `cache-control` con `no-store` | E2E servidor real | | **Verde**, ver abajo |
| LIST-3 | `/admin` no trae datos escritos (con `""`, `?page=2`, `?page=abc`) | E2E servidor real | | **Verde**, ver abajo |
| §5.9 P-3 | `expectLinkListSettled` + controles (a) y (b) | apoyo | | Las 4 pruebas de Enter de `shorten-form.spec.ts` quedan en rojo |
| §5.8 estados 1, 5, 7, 11 y "cargando al abrir" | `link-list.captures.spec.ts` (40 capturas: 5 × 4 anchos × 2 modos) | capturas | | Se omiten sin `CAPTURES` |

## Tabla prueba → razón del rojo
| Prueba | Razón (aserción que falla) |
|---|---|
| 15 pruebas (LIST-1 ×5, TC-114 ×2, TC-117 ×2, LIST-2 ×2, aspecto ×5 claro/oscuro, excepto "Cargando = vacío") | `El panel no muestra el listado: no hay link-list, link-list-empty, link-list-error-alert ni link-list-loading` |
| TC-131 ×2 | `getByTestId('link-list-error-alert')` no aparece en 5 s |
| QP-1 y "Cargando = vacío" | `getByTestId('link-list-loading')` no aparece |
| LIST-4 | `page.waitForURL` agota 15 s |
| LIST-3 ×2 | **Verde** |
| `shorten-form.spec.ts`, 4 de Enter | `El panel no muestra el listado… (el panel aún no pide los enlaces, plan VS-003 §3 P-3)`; las otras 10 del archivo siguen verdes (regresión) |

**Por qué LIST-3 pasa antes del código (punto 8):** `next dev` pone sus propios encabezados `no-store` a las páginas dinámicas, así que el rojo solo se ve contra la app compilada, como dice el plan. La segunda LIST-3 protege QP-1 (que el servidor no escriba datos) y pasa porque hoy no hay listado. **Control del Manager (PowerShell, desde `web/`):**
1. `npm run build`
2. `$env:CI="true"; npx playwright test link-list.spec.ts -g "LIST-3"`
3. `Remove-Item Env:CI`

## Capturas (lo corre el Manager; yo no puedo poner variables de entorno)
1. `npm run build`
2. `$env:CI="true"; $env:CAPTURES="1"; npx playwright test link-list.captures.spec.ts`
3. `Remove-Item Env:CI, Env:CAPTURES`

Salida: `VS-003/evidence/capturas/lote-2/`. Los estados 1, 5, 7, 11 y "cargando al abrir" van en 1366, 1024, 640 y 320, claro y oscuro; el foco queda explícito en Dirección larga. Los archivos de capturas modificados (`shorten-form`, `shorten`, `session-access` estado 8, `duplicate-open` estado 10) salen a `lote-6` y se corren en el lote 6. Con la referencia hice una pasada en seco de los 5 estados (1366 y 320, claro y oscuro: 20) y de los estados 3 y 10 con lista inventada: 22 verdes, sin guardar imágenes.

## Resultados de la ejecución
- Pruebas del coder: no aplica.
- Pruebas del tester: `link-list.spec.ts` 2 verdes (LIST-3) / 21 rojas; `shorten-form.spec.ts` 10 verdes / 4 rojas (las de Enter).
- Regresión: la CI (la verifica el Manager).
- Evidencia: no guardé imágenes (las capturas las corre el Manager).

## Temporales que debe borrar el Manager (ya están vaciados: solo `export {};`)
- `web/tests/acceptance/e2e/tmp-link-list-reference.ts`
- `web/tests/acceptance/e2e/tmp-link-list-reference.spec.ts`
- `web/tests/acceptance/e2e/tmp-reason-reporter.ts`
- `web/tests/acceptance/e2e/tmp-reason-output.txt` (vacío)

## Prueba de las pruebas (punto 9)
Referencia inyectada con `page.addInitScript` (solo con el plan y la maqueta): **21/21 en verde**. Daños a propósito, cada uno visto en rojo: fecha en UTC (Tokyo y Honolulu), fecha en la zona del navegador (ambas), HTML sin escapar, espacios colapsados, orden ascendente, petición sin `?`, `?page` ignorado (abc y 2), 500 mostrado como vacío, aviso sin `role="alert"`, aviso con otro texto, falta "Cargando…" (QP-1 y "Cargando = vacío"), 401 sin redirigir, dirección corta como enlace, sin `overflow-wrap` (1366 y 320), `overflow-hidden` (1366 y 320), sin `pre-wrap`, `gap` distinto, relleno de fila distinto, color de fecha distinto, superficie oscura distinta, relleno de celular distinto (320 y 639), posición mostrada sin enlaces (0 y 2 inhabilitados), texto de vacío distinto, `div` en vez de `h3`, sección antes del formulario y foco robado.
- **Un daño pasó en verde** (`short-as-link`: la dirección corta con un enlace dentro). Era una debilidad real de mi prueba: solo miraba si el elemento era un enlace o estaba dentro de uno. Corregí `isLink` para mirar también los enlaces que contiene; ahora se ve en rojo. Aserción más fuerte, no más débil.
- **Control (a)** (Enter en Dirección larga pide el listado): la versión ajustada **falla** (`Enter en Dirección larga no envía nada: ni /api/links…`). Pasa a rojo igual que la anterior, como pide §5.9.
- **Control (b)** (el listado sale después de la calma de `networkidle`): a 300 ms tras montar, la versión anterior **falla 4 de 6 corridas** (es temporal por naturaleza) y la ajustada **pasa 6 de 6**; a 700, 1000 y 1500 ms ambas pasan (la petición sale antes de que `networkidle` se dé por cumplido y se cuenta como ya hecha). Margen: el control separa solo a 300 ms; no quedó en 1500 ms.

## Fallos
Ninguno de la app (aún no hay código del lote).

## Preguntas para el usuario o el Manager
- **Control (b) de §5.9:** a 300 ms la versión anterior solo falla 4 de 6 veces. ¿Basta como control o prefiere que el plan fije el retraso exacto (p. ej. 1 s tras montar) y yo lo calibre contra la app real? Recomendación: dejarlo así; el control real es la app.
- **Estructura:** asumí `.link-list-head` (cabecera con título y posición) y `ul.link-list` como tarjeta, tomados de la maqueta. Si el coder usa otras clases, el plan debería nombrarlas.

## Fallo sin explicar
Ninguno.

## Lecciones propuestas
- Una comprobación de "no es un enlace" debe mirar también los descendientes, no solo el elemento y sus ancestros — el daño `short-as-link` lo mostró.
- Para leer la salida de una corrida larga cuando la terminal la corta, un reporter propio temporal que también escribe en un archivo, que luego se vacía y se borra.

## Autorrevisión
**Trabajo A — Rondas:** 2 · **Ronda 1:** 1 ❌ (punto 9: el daño `short-as-link` pasaba en verde) → corregí `isLink` y lo vi en rojo · **Ronda 2:** 0 ❌

| # | Punto | Resultado | Evidencia |
|---|---|---|---|
| 1 | TC con su prueba | ✅ | LIST-1, TC-114, TC-117, TC-131, LIST-2, LIST-3, LIST-4 y QP-1 llevan su ID en el nombre |
| 2 | Solo pruebas del lote | ✅ | Nada de P-4 (paginador) ni P-10; no se afirma nada sobre `.link-foot` ni el Pager (`{pager: "any"}`) |
| 3 | Aserciones apoyadas en el contrato | ✅ | Cada aserción cita su CA, §5.4, §5.5, §6 o la maqueta en el mensaje |
| 4 | Textos exactos y escapes | ✅ | Búsqueda de no ASCII: solo en comentarios y mensajes; los literales usan `String.fromCharCode` (L-020) |
| 5 | Rechazo con mensaje exacto | ✅ | 500, cortada: aviso exacto con `role="alert"`; 401: pantalla de entrada; el aviso no deja filas |
| 6 | Bordes | ✅ | 150/2048 con guarda, 04:59:59/05:00:00 UTC, 0 y 2 inhabilitados, `?page=abc`/`2`/vacío, 639/640 |
| 7 | Rojo por la razón correcta | ✅ | Tabla arriba, con el reporter temporal |
| 8 | Ninguna pasa antes del código | ✅ | Solo 2 LIST-3, justificadas |
| 9 | Prueba de las pruebas | ✅ | Referencia 21/21; 25 daños en rojo (1 corregido en ronda 1); controles (a) y (b) |
| 10 | Medidas | ✅ | LIST-2 mide con la letra de la máquina que el texto cabe en su tarjeta (L-054); las lecturas de estilo van juntas en una sola lectura |
| 11 | Variantes y verbos | ✅ | Cada dirección, zona, ancho y modo es su propia prueba |
| 12 | Capturas | ✅ | 5 estados del lote 2, foco explícito |
| 13 | Tipos y lint | ✅ | `npx tsc --noEmit` y `npx eslint tests`: sin salida |
| 14 | Prueba del coder | ✅ | La referencia se hizo solo con el plan y pasa; un posible hueco: las clases `.link-list-head` y `ul.link-list` (ver Preguntas) |
| 15 | Prueba del saboteador | ✅ | LIST-1: orden o HTML sin escapar → filas exactas; TC-117: UTC o zona del navegador → fechas exactas; TC-131: error como vacío → falta el aviso; LIST-2: sin `overflow-wrap` → ensancha la página; LIST-4: sin redirección → `waitForURL`; QP-1: sin "Cargando…" → no aparece; aspecto: cada regla de estilo tiene su lectura |

STATUS: DONE
