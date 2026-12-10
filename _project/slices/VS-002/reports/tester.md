# Lote 1 — trabajo A — VS-002
**Fecha:** 2026-12-10

## Resumen
`LOGIN-1` queda en rojo (16 de 16: `/login` responde 404) y `shorten-form.spec.ts` en verde (14 de 14). Quedan listas las capturas del estado 1 de F-003 (8) y atendido DT-013: el bloque repetido de las capturas vive en `capture-support.ts`. No hice commits.

## Cobertura
| Caso | Prueba (archivo en `web/tests/acceptance/e2e/`) | Tipo | Restricción | Resultado (y razón del rojo) |
|---|---|---|---|---|
| LOGIN-1 | `login.spec.ts`: 200, título, marca sin sección, `h1`, texto de apoyo, etiqueta y botón | E2E | — | Rojo: 404 en vez de 200 |
| LOGIN-1 | Atributos de §5.9 (sin `maxlength`), un solo campo y un solo botón | E2E | — | Rojo: 404 |
| LOGIN-1 | Estado 1: vacío, foco en "Correo", sin error, ayuda, avisos ni paso 2 | E2E | — | Rojo: 404 |
| LOGIN-1 | Recargar vuelve al paso 1 vacío (§5.10, 8) | E2E | — | Rojo: 404 |
| LOGIN-1 | Sin validación al escribir ni al salir del campo (§5.10, 7) | E2E | — | Rojo: 404 |
| LOGIN-1 | Enter en "Correo" (vacío, bien escrito, mal escrito) no envía ni cambia nada (3) | E2E | — | Rojo: 404 |
| LOGIN-1 | Clic en **Enviar código** (los mismos 3 valores) no envía ni cambia nada (3) | E2E | — | Rojo: 404 |
| LOGIN-1 | Medidas a 1366, 1024, 640, 639 y 320 px, también con 255 caracteres escritos (5) | E2E | — | Rojo: 404 |
| Estado 1 de F-003 | `login.captures.spec.ts`: 1366, 1024, 640 y 320, claro y oscuro | Capturas | — | Se saltan sin `CAPTURES=1`; las corre el Manager |
| Regresión de `TextField` | `shorten-form.spec.ts` (sin cambios) | E2E | — | Verde 14/14, justificado: protege algo que ya existe |

Las comprobaciones de `LOGIN-1` están en `login-checks.ts`. P-1 no tiene `TC` ni restricción dura propia.

**Medidas:** el plan dice "columna de 480 px"; la prueba la lee como la maqueta (los 480 incluyen los márgenes): tarjeta = `min(480, ventana) − 2 × margen` (432 px desde 640; 448 a 639; 288 a 320). Cuadra con los "unos 382 px útiles" de F-003 §5.5.

**DT-013:** `capture-support.ts` reúne anchos y modos, carpeta de salida, el salto "solo a pedido y app compilada", el estado explícito antes de capturar y el guardado. Lo importan **los 5** archivos que había (el plan y DT-013 dicen 4). `home.captures` conserva sus 2 anchos y sus propios saltos. `--list` antes: 132 capturas en 5 archivos; después: los mismos 132 nombres más las 8 nuevas.

## Resultados de la ejecución
- Pruebas del coder: no aplica en este trabajo.
- Pruebas del tester: `login.spec.ts` 0 en verde / 16 en rojo · `shorten-form.spec.ts` 14 en verde / 0 en rojo.
- Capturas: corrí las 140 una vez en `next dev`, con cambios temporales (salida a `web/test-results/`, sin los saltos ni la comprobación de app compilada, y una página de referencia para `/login`): 140 en verde. Los cambios ya están retirados y no se tocó la evidencia de VS-001. **Falta** correrlas desde la app compilada (D-019): eso no está verificado.
- `npx tsc --noEmit` y `npx eslint tests`: sin salida (verde).
- Regresión: la CI (la verifica el Manager).
- Evidencia: ninguna guardada (el trabajo A no la pide).
- Servidores o navegadores vivos: no arranqué ninguno aparte; los de cada corrida los levanta y cierra Playwright. No comprobé el puerto 3000 después (mi guarda no tiene ese comando).

## Fallos
Ninguno que clasificar: los 16 rojos son los esperados.

## Preguntas para el usuario o el Manager
- Las 6 pruebas "no envía nada ni cambia la pantalla" valen **solo para P-1**: P-4 cambia ese comportamiento. Las dejé porque el plan las pide. **Recomendación:** que el paquete del lote 4 me pida reemplazarlas en su trabajo A, antes del coder.
- Al mover `TextField`, `shorten-form.spec.ts` solo cubre el campo **con ayuda y sin error**. El caso con error (`aria-describedby="…-help …-error"`) lo cubre `shorten.spec.ts`. **Recomendación:** correrlo también al cerrar el lote 1, o confirmarlo en la CI.

## Fallo sin explicar
Ninguno.

## Lecciones propuestas
- Para la "prueba de las pruebas" con muchos daños: un grupo de daños por valor de `--timeout` y `--repeat-each` elige cada daño por `repeatEachIndex`; una sola corrida ve varios rojos sin editar entre ellas. — Ahorra corridas con la guarda de un comando.

## Autorrevisión
**Trabajo A — Rondas:** 2 · **Ronda 1:** 1 ❌ (punto 9: el daño "el campo se ensancha" pasó en verde porque no actuaba; lo reescribí y salió en rojo) · **Ronda 2:** 0 ❌

| # | Punto | Resultado | Evidencia |
|---|---|---|---|
| 1 | TC con su prueba | ✅ | El lote no tiene `TC` ni restricción dura; las 16 pruebas llevan `LOGIN-1` en el nombre |
| 2 | Solo pruebas del lote | ✅ | Nuevos: `login.spec.ts`, `login-checks.ts`, `login.captures.spec.ts`. Sin archivos `-later`. Cambiados: `capture-support.ts` y los 5 de capturas (DT-013). `git status` no muestra nada más |
| 3 | Aserciones apoyadas en el contrato | ✅ | Textos: §6.1. Atributos e identificadores: §5.9. Recarga y sin validación: §5.10 (7 y 8). Medidas y colores: maqueta F-003, F-003 §5.5, design-system §1, §3, §4 |
| 4 | Textos exactos y caracteres especiales | ✅ | Copiados de §6.1; el punto medio con `String.fromCharCode(0x00b7)`. Búsqueda de invisibles y de escapes `\u` en los archivos de login y capturas: 0 |
| 5 | Rechazos con mensaje exacto y sin guardar | ✅ | No aplica: el lote no tiene rechazos (los errores del correo son de lotes posteriores) |
| 6 | Bordes con valores límite | ✅ | 639/640 px, 320 px, texto de 255 caracteres, correo vacío, bien y mal escrito. No reescribí ninguna prueba vieja |
| 7 | Rojo por la razón correcta | ✅ | Las 16 fallan en `openLogin`: "GET /login responde 200… Expected: 200, Received: 404", el rojo que anuncia P-1. Cada comprobación posterior se vio fallar con los daños del punto 9 |
| 8 | Ninguna pasa antes del código | ✅ | 16 rojos de 16. `shorten-form.spec.ts` en verde, justificado |
| 9 | Prueba de las pruebas | ✅ | Con una página de referencia: 16/16 en verde. 27 daños, todos en rojo: título; sección "Panel"; texto de apoyo sin tilde; etiqueta cambiada; `type="email"`; `maxlength`; sin `novalidate`; sin foco inicial; aviso de más; `aria-describedby` sin ayuda; envío nativo; error al enviar; POST a `/api/`; botón `aria-busy`; validación al escribir; valor guardado tras recargar; columna de 640; columna de 528; botón angosto en celular; botón a todo el ancho en portátil; relleno de 24 en celular; título de 28 en celular; color del texto de apoyo; campo que se ensancha; columna sin centrar; campo de 32 px; radio de 6. Referencia retirada: búsqueda de `TEMPORAL`, `tmpReference`, `testInfo` y `repeatEachIndex` = 0 |
| 10 | Medidas | ✅ | No comparan cortes de línea, así que no dependen de la letra. Tolerancia 0,5 px; en la referencia los anchos dieron exactos. "Ancho natural": 148 px contra 382 útiles (margen amplio). Sin transiciones animadas en este paso |
| 11 | Variantes y verbos | ✅ | Enter y clic × 3 valores; escribir y salir del campo; recargar; 5 anchos |
| 12 | Capturas de los estados | ✅ | El lote solo construye el estado 1: 4 anchos × 2 modos, con foco puesto en "Correo", página arriba y mouse fuera de los controles. Los estados 2 a 12 son de lotes posteriores |
| 13 | Tipos y lint | ✅ | `npx tsc --noEmit` y `npx eslint tests` sin errores, después de retirar lo temporal |
| 14 | Prueba del coder | ✅ | Todo sale de §5, §6, P-1 y el diseño aprobado. Las 6 de "no envía nada" cambian en P-4 porque el plan las pide así (ver Preguntas) |
| 15 | Prueba del saboteador | ✅ | `LOGIN-1`: copiar el campo de VS-001 con `type="email"` o `maxlength` lo atrapa la lectura de atributos; un formulario sin `preventDefault` lo atrapa la lista de peticiones (`GET /login?email=…`); dejar la columna del panel (640 px) lo atrapa el ancho de la tarjeta |

STATUS: DONE

# Lote 1 — DT-016
**Fecha:** 2026-12-10

## Resumen
Las bases de PGlite de los 5 archivos se crean ahora en un `beforeAll` (60 s) y ningún `it(...)` fija su propio límite. `npx vitest run` pasó 275 de 275 en 3 corridas seguidas; antes del cambio reproduje los 4 fallos. No toqué ningún caso ni ninguna aserción. Sin commits.

## Cambios (antes → después)
| Archivo (`web/tests/acceptance/integration/`) | Antes | Después |
|---|---|---|
| `create-link.test.ts` | `it(testCase.name, () => testCase.run({ createLinkHandler }), 20_000)` | `beforeAll(prepareSharedDb)` + `beforeAll(() => prepareOwnDbs(3))`; el mismo `it` sin `20_000` |
| `open-link.test.ts` | `it(…, () => testCase.run({ createLinkHandler, openShortLinkHandler }), 20_000)` | `beforeAll(prepareSharedDb)` + `beforeAll(() => prepareOwnDbs(2))`; el mismo `it` sin `20_000` |
| `duplicates.test.ts` | `it(…, () => testCase.run({ createLinkHandler }), 20_000)` | `beforeAll(prepareSharedDb)`; sin `20_000` |
| `short-code.test.ts` | `it(…, () => testCase.run({ generateShortCode, generateUniqueShortCode, createLinkHandler }), 20_000)` | `beforeAll(prepareSharedDb)`; sin `20_000` |
| `review-round-2.test.ts` | `it(…, () => testCase.run({ createLinkHandler }), 30_000)` | `beforeAll(prepareSharedDb)`; sin `30_000` |
| `create-link-support.ts` | `withDb`: `sharedDb ??= createTestDb()…` dentro del caso. `withOwnDb`: `await createTestDb()` | `prepareSharedDb` y `prepareOwnDbs(n)` nuevas. `withDb` usa la misma base y **sigue** con `db.delete(links)` y su `expect` de tabla vacía. `withOwnDb` toma una base preparada, usada una sola vez (si no hay, la crea) |

**Un cambio más allá del pedido literal:** además de la base compartida, preparo en el hook las bases propias de los 5 casos de "base cerrada" (3 en `create-link`, 2 en `open-link`). Cada una se creaba dentro del caso y, sin límite propio, quedaba con 5 s (`web/vitest.config.mts` no fija `testTimeout`).

## Resultados de la ejecución
- `npx vitest run` antes: 4 en rojo / 271 en verde ("Test timed out in 20000ms", 25,1 a 25,9 s).
- `npx vitest run` después: 275 de 275 en las 3 corridas (14 de 14 archivos). Incluye las pruebas del coder y las del tester.
- `npx tsc --noEmit` y `npx eslint tests`: en verde.
- Playwright: no lo corrí (no cambié nada de `e2e/`).
- Regresión: la CI (la verifica el Manager; no hay commit todavía).
- Evidencia: `_project/slices/VS-002/evidence/dt-016.md`

| Primer caso | Antes | Corrida 2 | Corrida 3 |
|---|---|---|---|
| `create-link` (TC-002) | 25127 ms ✗ | 221 ms | 183 ms |
| `duplicates` (TC-024) | 25135 ms ✗ | 665 ms | 483 ms |
| `open-link` (TC-042) | 25395 ms ✗ | 316 ms | 306 ms |
| `short-code` (TC-036 servidor) | 25899 ms ✗ | 1291 ms | 1043 ms |
| `review-round-2` (REV-1, 400 ñ) | no medido (pasaba) | 628 ms | 472 ms |

## Fallos
Ninguno después del cambio.

## Preguntas para el usuario o el Manager
- **Pruebas del coder:** en la corrida 2 varias de `web/src/` tardaron de 24 a 28 s y pasaron (`src/db/schema.test.ts`, `src/server/links/create-link.test.ts`, `create-link-handler.test.ts`). No puedo leer esos archivos, así que no sé qué límite tienen. Recomendación: que el coder revise si arrancan la base dentro del caso; con más carga podrían fallar igual.
- **DT-016** queda atendida en las pruebas del tester; cerrarla en `_project/tech-debt.md` y ajustar el plan (P-8) le toca al Manager.

## Fallo sin explicar
Ninguno.

## Lecciones propuestas
- Al quitar el límite propio de unas pruebas, revisar también las que crean su propia base dentro del caso, no solo la primera de cada archivo — con el límite por defecto de 5 s quedan expuestas.

## Autorrevisión
**Trabajo B — ronda única**

| # | Punto | Resultado | Evidencia |
|---|---|---|---|
| 1 | Corrí solo lo pedido | ✅ | `npx vitest run` completo, como pidió el paquete (más la línea base y una tercera corrida para medir dos veces), `tsc` y `eslint`. Sin Playwright |
| 2 | Cada fallo clasificado | ✅ | Los 4 de la línea base son **error de mi prueba**: el arranque en frío contaba contra el límite del caso (DBG-001) |
| 3 | Ninguna aserción más débil | ✅ | `git status`: 6 archivos, los 5 `.test.ts` y `create-link-support.ts`; ningún `*-cases.ts`. En los `.test.ts` solo cambian imports, hooks y el límite. En el apoyo no cambia ningún `expect`. Mismos 275 casos antes y después. El límite por caso pasa de 20 o 30 s a 5 s: más estricto |
| 4 | Evidencia solo de un verde completo | ✅ | `evidence/dt-016.md`: 3 corridas con 275 de 275; el "antes" va como cifra de referencia |
| 5 | Rojos por tiempo confirmados | ✅ | No hubo rojos después del cambio |

STATUS: DONE
