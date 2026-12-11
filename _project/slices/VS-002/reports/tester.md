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

# Lote 3
**Trabajo A (paso P-3, pedir un código)** · **Fecha:** 2026-12-10

## Resumen
78 casos contra `requestAccessCodeHandler`, en `web/tests/acceptance/integration/request-code.test.ts`, con los casos en `request-code-cases.ts` (L-029). Hoy el archivo falla porque `@/server/auth/request-access-code-handler` no existe. Con una función vacía fallan los 78; con una referencia escrita desde el plan pasan los 78. Sin pantalla, sin E2E ni capturas. Sin commits.

## Cobertura
| Caso | Pruebas (N) | Tipo | Restricción | Resultado: rojo con la función vacía |
|---|---|---|---|---|
| TC-059 | Mensaje exacto, código pendiente y vencimiento exacto; código con 0 inicial; el segundo pedido anula el primero; sin `now` (4) | Integración | C-011, C-016, A-005, A-006 | 204 en vez de 200; ningún correo |
| TC-060 | Otro correo; respuesta idéntica byte a byte con el mismo texto (2) | Integración | C-011 | 204 en vez de 200 |
| TC-062 | Mayúsculas; autorizado configurado con mayúsculas y espacios (3) | Integración | C-011 | 204 en vez de 200 |
| TC-063 | Espacios y tabulador en los extremos (2) | Integración | C-011 | 204 en vez de 200 |
| TC-064 | Las 3 variantes de Gmail y 3 correos "casi iguales" (6) | Integración | C-011 | 204 en vez de 200 |
| TC-065 | 20 formatos inválidos, 6 `email` que no son texto, 4 JSON que no son objeto, 2 con todos los caracteres permitidos (32) | Integración | C-011 | 204 en vez de 400 (200 en los 2 válidos) |
| TC-066 | 253, 254, 255 y 254 con espacios (4) | Integración | A-011 | 204 en vez de 200 o 400 |
| TC-073 | Búsqueda del código en todas las filas de las tablas de la app (1) | Integración | C-019 | Ningún correo |
| TC-074 | 8 tipos de contenido rechazados, 3 cuerpos que no son JSON, 3 variantes válidas (14) | Integración | C-011 | 204 en vez de 400 o 200 |
| TC-104 | Falla con código anterior, sin código anterior, y con otro correo (3) | Integración | C-011, C-016 | Sin código A; 204 en vez de 503 o 200 |
| CODE-CONFIG (§5.4, sin TC) | Falta el correo o el secreto; secreto de 31 y de 32 (6) | Integración | C-011 | 204 en vez de 500 o 200 |
| CODE-ERROR (§5.4, sin TC) | La base falla: 500 sin lanzar (1) | Integración | — | 204 en vez de 500 |

**Rechazos:** exigen código HTTP, cuerpo exacto y `no-store`. Antes se siembra un código pendiente y se comprueba que la tabla queda igual, sin correos ni sesiones.

**Lecciones aplicadas:** L-035 (`emailOfLength` con guarda), L-055 (sin `Content-Type` el cuerpo va como bytes y se afirma `null`), L-029 (casos como lista).

**Lo que queda para otros pasos** (no creé ningún archivo `-later`):
- TC-065, "no cuentan para el límite": P-5, en `request-code-limits.test.ts`, como dice el plan.
- TC-104, texto en pantalla: P-4 (TC-105).
- TC-075 (encabezados de D-026): P-4 y P-5.

**Preparado para P-5:** no uso `access_code_requests`. Cada escenario cae en un día distinto del reloj y los pedidos de un mismo escenario van separados 2 minutos, así que los límites no deberían ponerlas en rojo.

## Resultados de la ejecución
- Pruebas del coder: no aplica en este trabajo.
- Pruebas del tester: `request-code.test.ts` no carga (falta el módulo); con la función vacía, 0 en verde / 78 en rojo.
- `npx eslint tests`: sin salida. `npx tsc --noEmit`: **un solo error, el esperado** (`TS2307`, falta `request-access-code-handler`). El commit en rojo quedará así hasta que el coder cree el módulo.
- No corrí el resto de la suite. Regresión: la CI (la verifica el Manager).
- Evidencia: ninguna guardada (el trabajo A no la pide).

## Fallos
Ninguno que clasificar.

## Preguntas para el usuario o el Manager
Ninguna frena al coder.
1. **JSON válido que no es un objeto** (`null`, `[]`, `5`, `"texto"`): §5.4 no dice si es `INVALID_EMAIL` o `INVALID_BODY`. La prueba acepta cualquiera de los dos, con 400 y sin guardar nada. **Recomendación:** `INVALID_EMAIL` (§5.2, punto 1) y anotarlo en §5.4; entonces ajusto la aserción.
2. **Pedir con otro correo cuando hay un código del dueño pendiente:** ¿sigue pendiente? `VS-002.md` §7 lo deja sin definir, así que **no lo probé**: una implementación que lo anulara pasaría. **Recomendación:** que siga pendiente (si no, cualquiera anula el código del dueño sin conocer su correo); con el sí, agrego el caso.
3. **`AUTHORIZED_EMAIL` vacía** (`AUTHORIZED_EMAIL=`, como queda en `.env.example`): ¿cuenta como "falta" (500)? No lo probé. **Recomendación:** sí.

## Fallo sin explicar
Ninguno.

## Lecciones propuestas
- En una prueba temporal que debe imprimir un informe, lanzarlo como mensaje de un `Error` — el `console.log` de una prueba que pasaba no apareció y costó repetir una corrida de 7 minutos.

## Autorrevisión
**Trabajo A — Rondas:** 2 · **Ronda 1:** 2 ❌ → punto 7 (la salida del rojo llegó cortada: agrupé las razones de las 78) y punto 9 (la aserción "el código en texto no está" de TC-073 no se había visto fallar: agregué el daño que la ejercita) · **Ronda 2:** 0 ❌

| # | Punto | Resultado | Evidencia |
|---|---|---|---|
| 1 | TC con su prueba | ✅ | Los 10 TC del paquete están en los nombres (conteo en Cobertura). C-011, C-016 y C-019 tienen prueba; C-020 es de P-5 y C-013 (TC-076) de P-4 |
| 2 | Solo pruebas del lote | ✅ | `git status`: solo `request-code.test.ts` y `request-code-cases.ts` |
| 3 | Aserciones apoyadas en el contrato | ✅ | Respuestas: §5.4. Formato: §5.2. Filas: §5.1 y §5.5. Mensaje: §6.3. Huella: §5.6. Sin definir: preguntas 1 a 3 |
| 4 | Textos y caracteres especiales | ✅ | §6.3 copiado; `ó ñ é á`, tabulador, saltos y espacio duro con `String.fromCharCode`. Búsqueda de invisibles y de escapes `\u`: 0 |
| 5 | Rechazos exactos y sin guardar | ✅ | `withSeededCode` en formato, cuerpo y configuración; TC-104 comprueba las filas completas. Excepciones: pregunta 1, y CODE-ERROR (la base está cerrada) |
| 6 | Bordes con valores límite | ✅ | 253/254/255, secreto 31/32, 10 minutos exactos, código con 0 inicial, solo espacio y tabulador se recortan. No reescribí pruebas viejas |
| 7 | Rojo por la razón correcta | ✅ | 78 de 78 agrupadas: 25 "204 y no 200", 38 "204 y no 400", 4 JSON sin objeto, 6 "204 y no 500", 1 "204 y no 503", y 4 por correo o código que falta |
| 8 | Ninguna pasa antes del código | ✅ | Ningún "PASÓ" con la función vacía; hoy el archivo entero falla al importar |
| 9 | Prueba de las pruebas | ✅ | No lo exige el plan (no hay pantalla ni E2E); lo hice igual. Referencia: 78/78. 37 daños, todos en rojo: recorte (nada, de más); mayúsculas; reglas de Gmail; coincidencia parcial; enviar a lo escrito; devolver en minúsculas; `String(input)`; límite 253, 255 y antes de recortar; sin exigir punto; letras con tilde; caracteres de menos; no anular al fallar; borrar al fallar; 200 al fallar; no esperar el envío; SHA sin secreto; código en texto (en su columna y en otra tabla); no anular el anterior; cualquier tipo, `includes` y comparación estricta; sin revisar configuración; secreto 31 y 33; guardar antes de validar; enviar o crear código para otros; respuesta distinta; código en la respuesta; sin `no-store`; 11 minutos; ignorar `now`; lanzar. Referencia retirada (búsqueda de `TEMPORAL`, `INFORME`, `DAMAGES`: 0) |
| 10 | Medidas | ✅ | No aplica: no hay pantalla |
| 11 | Variantes y verbos | ✅ | Cada correo, formato, tipo de contenido y variante de configuración tiene su corrida; "no enviar" y "no guardar" se comprueban por separado |
| 12 | Capturas | ✅ | No aplica: el lote no toca pantallas |
| 13 | Tipos y lint | ✅ | `eslint tests` limpio; `tsc` solo con el `TS2307` del módulo que falta |
| 14 | Prueba del coder | ✅ | Todo sale de §5 y §6. Supone, por §5.1 y §5.4, que la anulación por falla usa el `now` recibido. Ningún caso afirma algo que un paso posterior cambie |
| 15 | Prueba del saboteador | ✅ | TC-059: guardar sin anular el anterior → filas exactas. TC-060: agregar `sent:false` para extraños → cuerpo byte a byte. TC-062: comparar con mayúsculas → 0 correos. TC-063: no recortar tabuladores → 400. TC-064: quitar puntos de Gmail → aparece un código. TC-065: `String(input)` → la lista con el autorizado da 200. TC-066: medir antes de recortar → 254 con espacios. TC-073: dejar el código en otra tabla → búsqueda. TC-074: `includes("application/json")` → `application/jsonx`. TC-104: no esperar el envío o no anular → 503 y filas |

STATUS: DONE

# Lote 3 - ajuste
**Trabajo A (paso P-3)** · **Fecha:** 2026-12-10 · Plan §5.4 en el commit `d749641`

## Resumen
Apliqué las 3 respuestas del usuario: de 78 casos pasan a **83**. Con una referencia actualizada al plan pasan los 83, y cada caso nuevo o cambiado se pone en rojo con un daño que lo viola. Solo cambió `request-code-cases.ts`. Sin commits. Las 3 preguntas del lote 3 quedan cerradas.

## Cambios
| Pregunta | Antes | Después | Casos |
|---|---|---|---|
| 1. JSON que no es objeto (`null`, `[]`, `5`, `"texto"`) | Aceptaba `INVALID_EMAIL` o `INVALID_BODY`, con 400 y `no-store` | Exactamente 400 `{"error":"INVALID_EMAIL"}`, JSON y `no-store`; la tabla no cambia (aserción más estricta) | TC-065: los mismos 4 |
| 2. Otro correo con un código del dueño pendiente | Sin prueba | 200 neutro, 0 correos, filas iguales (`voided_at` nulo) | TC-060: +1 (ahora 3) |
| 3. `AUTHORIZED_EMAIL` vacía o en blanco | Sin prueba | `""`, solo espacios, solo tabulador, y espacios con tabulador: 500 `INTERNAL_ERROR`, nada guardado ni enviado | CODE-CONFIG: +4 (ahora 10) |

## Resultados de la ejecución
- `request-code.test.ts` no carga: falta `@/server/auth/request-access-code-handler`.
- Con función vacía, los 9 casos nuevos o cambiados fallan: 4 "204 y no 400", 4 "204 y no 500", y el de TC-060 en su preparación ("no hay código del autorizado pendiente").
- `npx eslint tests`: sin salida. `npx tsc --noEmit`: solo el `TS2307` esperado.

## Autorrevisión (puntos que cambian; los demás siguen igual)
**Rondas:** 1 · 0 ❌

| # | Punto | Resultado | Evidencia |
|---|---|---|---|
| 3 | Aserciones apoyadas en el contrato | ✅ | Filas de §5.4: configuración, formato inválido y "Aceptado, otro correo". Ya no queda nada sin definir en este lote |
| 5 | Rechazos exactos y sin guardar | ✅ | Los 4 JSON sin objeto y las 4 variantes vacías usan `withSeededCode`. Queda una sola excepción: CODE-ERROR (base cerrada) |
| 6 | Bordes | ✅ | Vacía, espacios, tabulador y mezcla. La prueba de los 4 JSON solo se endureció |
| 7 | Rojo por la razón correcta | ✅ | Razón leída en los 9 (arriba). La aserción propia de TC-060 ("las filas quedan iguales") se vio fallar con los daños |
| 8 | Ninguna pasa antes del código | ✅ | 9 de 9 en rojo con la función vacía; el archivo entero falla al importar |
| 9 | Prueba de las pruebas | ✅ | Referencia: 83/83. 8 daños nuevos, todos en rojo: anular el pendiente al pedir con otro correo (1); borrarlo (1); `INVALID_BODY` para JSON sin objeto (4); romper con `null` (1); tomar un cuerpo de texto como el correo (1); revisar solo si falta (4); no recortar (3); recortar solo espacios (2). Los 37 daños anteriores no los repetí: esos casos no cambiaron. Referencia retirada (búsqueda de `TEMPORAL`, `INFORME`, `DAMAGES`: 0) |
| 14 | Prueba del coder | ✅ | Todo sale de §5.4 ya actualizado |
| 15 | Prueba del saboteador | ✅ | TC-060: "anular todos los códigos antes de mirar quién pide" → filas. CODE-CONFIG: `if (!authorizedEmail)` → los 3 casos en blanco |

STATUS: DONE

# Lote 3 - tiempo
**Trabajo A (paso P-3), ajuste sin cambio de casos** · **Fecha:** 2026-12-10 · HEAD `681284e`

## Resumen
Las 3 bases PGlite ya no se crean en un solo `beforeAll`: ahora son 3 hooks, una base por hook, cada uno con el `hookTimeout` de 60 s de la configuración. Casos y aserciones iguales (83). No toqué `vitest.config.mts` ni puse límites por caso. Sin commits.

## Cambios
- `request-code-cases.ts`: `prepareDbs` se partió en `prepareSharedDb` y `prepareSpareDb`; se actualizaron los dos mensajes de error que lo nombraban.
- `request-code.test.ts`: `beforeAll(prepareSharedDb)` y dos veces `beforeAll(prepareSpareDb)`.

## Resultados de la ejecución
- `npx vitest run tests/acceptance/integration/request-code.test.ts`: **83 de 83** en verde, 23,10 s (una corrida, solo este archivo).
- `npx eslint tests` y `npx tsc --noEmit`: sin salida.
- **No verificado:** que desaparezca el fallo con `npm test` completo. No lo corrí; las corridas de comprobación son del Manager.

## Fallo sin explicar
"Hook timed out in 60000ms" en el `beforeAll` de este archivo: lo reportó el Manager (2 de 3 corridas de `npm test`); yo no lo reproduje. La causa (3 bases seguidas bajo carga) sigue siendo una sospecha. Si se repite con un hook por base, la causa es otra o cada base tarda más de 60 s, y recomiendo no subir el límite sin medir antes.

## Autorrevisión (puntos que cambian; los demás siguen igual)
**Rondas:** 1 · 0 ❌

| # | Punto | Resultado | Evidencia |
|---|---|---|---|
| 1 | TC con su prueba | ✅ | 83 casos, los mismos; ningún nombre cambió |
| 2 | Solo pruebas del lote | ✅ | `git status`: de mis pruebas, solo los 2 archivos de arriba |
| 3 | Aserciones apoyadas en el contrato | ✅ | No cambié ninguna |
| 7 a 9 | Rojo y prueba de las pruebas | No aplica | El código ya existe y solo cambió la preparación de las bases |
| 13 | Revisión estática | ✅ | `eslint tests` y `tsc --noEmit` sin salida |

STATUS: DONE

# Lote 4
**Trabajo A (paso P-4, el código llega al Gmail)** · **Fecha:** 2026-12-10 · HEAD `d47a2f5`

## Resumen
Escribí `request-code.spec.ts` (30 pruebas), cambié las 6 pruebas "Enviar no hace nada" de `login.spec.ts` por 6 de P-4 y agregué las capturas del lote. En rojo: 35 de 46 pruebas de los dos archivos. Las 11 en verde son comportamiento que ya existía. Sin commits. **Antes del lote, revisar la pregunta 1** (riesgo de enviar correos reales desde las pruebas).

## Archivos (en `web/tests/acceptance/e2e/`)
| Archivo | Cambio |
|---|---|
| `request-code.spec.ts` | Nuevo: la lista de pruebas |
| `request-code-checks.ts` | Nuevo: escenarios y textos exactos |
| `access-support.ts` | Nuevo: vaciar tablas, leer códigos y carpeta de correos |
| `request-code.captures.spec.ts` | Nuevo: capturas del lote |
| `login.spec.ts` | Las 6 pruebas de "no hace nada" pasan a "Enviar (P-4)"; las demás, iguales |
| `login-checks.ts` | Quité `expectSubmitDoesNothing` y `readScreen`, que solo usaban esas 6 |

**Archivo `-later`:** ninguno. No escribí nada de P-5 en adelante.

## Cobertura
| Caso | Pruebas (N) | Tipo | Restricción | Razón del rojo |
|---|---|---|---|---|
| TC-058 (parte de P-4) | `request-code.spec.ts` 8: correo autorizado, recargar, aviso info (1366 y 320, claro y oscuro), estado 2 con clic y con Enter. `login.spec.ts` 2: Enter y clic | E2E | C-011, C-012, C-019 | Sale 0 peticiones y se esperaba 1; o no existe `code-requested-alert` |
| TC-067 | `request-code.spec.ts` 7: `dueno@gmail`, solo espacios, estado 3, estado 4 (1366 y 320), escribir y borrar, volver a enviar. `login.spec.ts` 4: vacío y mal escrito, con Enter y clic | E2E | — | 0 peticiones; o no existe `email-error` |
| TC-105 | 8: 503 con clic y con Enter, 500, 400 `INVALID_BODY`, sin conexión, dibujo, escribir y borrar, volver a enviar | E2E | C-011 | 0 peticiones; o no existe `request-error-alert` |
| TC-075 | 7: `GET /login`, 200 autorizado, 200 otro correo, 400 `INVALID_EMAIL`, texto plano, formulario, JSON roto | E2E (`request`) | C-011 | `POST /api/login/code` da 404 (6). `GET /login` pasa (ver abajo) |
| TC-076 | — | Manager | C-013 | No es mío |

**En verde antes del código (11), justificadas:** TC-075 de `GET /login` (los encabezados ya los pone el servidor; vigila que sigan) y las 10 `LOGIN-1` de P-1 que no envían nada.

**Rechazos:** exigen código y cuerpo exactos (o el texto en pantalla). Los que llegan al servidor comprueban además 0 filas en `access_codes` y 0 correos nuevos. TC-105 y los dibujos usan respuesta simulada, así que ahí no hay nada que guardar.

## Resultados de la ejecución
- `request-code.spec.ts`: 1 en verde, 29 en rojo (unos 4 minutos en rojo).
- `login.spec.ts`: 10 en verde, 6 en rojo.
- `request-code.captures.spec.ts`: 41 omitidas (sin `CAPTURES=1`). **No las he ejecutado:** carga y compila, pero mi guarda no me deja poner esas variables y la pantalla aún no existe.
- `npx tsc --noEmit` y `npx eslint tests`: sin salida.
- Regresión: la CI (la verifica el Manager).
- Evidencia: ninguna guardada (el trabajo A no la pide).

## Para correr y capturar
- Las pruebas vacían `access_codes` y `sessions` de la base de `DATABASE_URL`; `access_code_requests` y `login_lockout` solo si ya existen. Así no chocarán con el límite de P-5.
- Capturas: estados 2, 3, 4, 8 y 9 (en parte) en 1366, 1024, 640 y 320, claro y oscuro, en `evidence/capturas/lote-4/`. Usan respuesta simulada y correos inventados.
- Estado 12: lo dibuja Gmail, así que se guarda el texto del correo que genera la app (`f003-estado-12-correo.txt`), sin el correo autorizado y con el código `012345`.

## Para el coder (sale del diseño, no del plan)
- Avisos (maqueta F-003): relleno 16 px, radio 6 px, borde de 1 px con el izquierdo de 4 px, icono de 20 px. `info` usa fondo `bg`, texto `text`, borde `border` y franja `border-input`.
- Después de un error general el foco queda en **Enviar código**, también si se envió con Enter desde "Correo" (F-003 §5.2, estado 8).

## Fallos
Ninguno que clasificar.

## No verificado por mis pruebas
- El corte a los 10 s de Resend y que no responda: es del coder (`email-sender.test.ts`).
- Petición sin `Content-Type` contra la ruta real: Playwright siempre pone uno. La cubre TC-074 (integración).
- El dibujo del sobre: solo compruebo que hay un icono `aria-hidden` de 20 px. La forma la revisa el designer en las capturas.
- El foco mientras envía cuando se envió con Enter (ver pregunta 2).

## Preguntas para el usuario o el Manager
1. **`EMAIL_OUTBOX_DIR` vacía en `web/.env.local`.** `playwright.config.ts` usa `??=`, que respeta un valor vacío. Si `.env.local` lleva la línea `EMAIL_OUTBOX_DIR=` (como quedará `.env.example`), la app usaría Resend de verdad en las E2E. Mis pruebas que tocan el servidor se detienen con un error, pero las capturas simuladas u otra prueba no lo harían. **Recomendación:** cambiar a `||=` (es tu archivo) y no copiar esa línea a `.env.local`.
2. **Foco mientras envía, tras Enter en "Correo".** F-003 §5.2 dice "se queda en el botón", y con Enter el foco estaba en el campo. Solo lo exijo con clic. **Recomendación:** dejarlo así.

## Fallo sin explicar
Ninguno.

## Lecciones propuestas
- Con `request.post` de Playwright, un cuerpo de texto que no es JSON válido y va como `application/json` puede convertirse antes de salir: mandarlo como `Buffer` — así la prueba de "JSON roto" prueba lo que dice (precaución por el comportamiento de la librería; no lo medí). 
- `??=` para poner una variable de pruebas deja pasar el valor vacío: usar `||=` — evita que las pruebas lleguen al servicio real.

## Autorrevisión
**Trabajo A — Rondas:** 2 · **Ronda 1:** 1 ❌ → punto 9 (varias reglas de dibujo no tenían su propio daño: agregué 17 y todos se pusieron en rojo) · **Ronda 2:** 0 ❌

| # | Punto | Resultado | Evidencia |
|---|---|---|---|
| 1 | TC con su prueba | ✅ | TC-058, TC-067, TC-075 y TC-105 en los nombres. C-011, C-012 y C-019 con prueba; C-013 es TC-076 (Manager). El estado 2 va bajo TC-058 |
| 2 | Solo pruebas del lote | ✅ | `git status`: los 6 archivos de arriba. Nada de P-5 o P-6 |
| 3 | Aserciones apoyadas en el contrato | ✅ | §5.4 (respuestas), §5.9 (identificadores), §5.10 puntos 1 a 4, 7 y 8, §5.7 (archivo de correo), §5.6 (huella), §6.1 y §6.3 (textos), maqueta F-003 (dibujo) |
| 4 | Textos y caracteres especiales | ✅ | Copiados de §6; "…" con `String.fromCharCode`. Búsqueda de invisibles y de escapes `\u`: 0 |
| 5 | Rechazos exactos y sin guardar | ✅ | Ver "Rechazos" |
| 6 | Bordes | ✅ | Vacío, solo espacios, 255 caracteres, JSON roto, otro correo, 500/503/400/sin red. La prueba vieja reemplazada vigilaba "vacío, bien y mal escrito, con Enter y clic": los 6 casos siguen, ahora con su resultado de P-4 |
| 7 | Rojo por la razón correcta | ✅ | Leídas las 35: peticiones 0 en vez de 1, elemento que no existe, o 404 en vez de 200/400. Ningún error de importación |
| 8 | Ninguna pasa antes del código | ✅ | 11 en verde, todas justificadas arriba |
| 9 | Prueba de las pruebas | ✅ | Referencia temporal de pantalla y ruta: 32 de 32 en verde. 38 daños de comportamiento y 17 de dibujo, todos en rojo por su aserción. Retirada (búsqueda de `TEMPORAL`, `REFBAD`, `ESTILO`, `INFORME`: 0) y corrida repetida |
| 10 | Medidas | ✅ | Anchos calculados con la ventana medida en la misma prueba (tolerancia 0,5 px). El de 255 compara antes y después, y mira que quede dentro de la tarjeta (L-054) |
| 11 | Variantes y verbos | ✅ | Clic y Enter; otro clic, Enter en el botón y Enter en el campo; escribir y borrar; cada respuesta de error; cada cuerpo rechazado |
| 12 | Capturas | ✅ | Estados 2, 3, 4, 8, 9 (parte) y 12, con foco explícito en cada una. Sin ejecutar todavía (ver resultados) |
| 13 | Tipos y lint | ✅ | `tsc --noEmit` y `eslint tests` sin salida |
| 14 | Prueba del coder | ✅ | Todo sale de §5, §6 y el diseño aprobado (avisados arriba). Nada afirma algo que P-5 o P-6 cambien: un solo pedido aceptado por prueba y no se mira el resto del paso 2 |
| 15 | Prueba del saboteador | ✅ | TC-058: dejar enviar dos veces → conteo de peticiones; guardar el código sin huella → huella; enviar a otra dirección → `to`. TC-067: recortar antes de enviar → cuerpo de la petición. TC-105: tratar 500 como éxito o no atrapar la falla de red → falta el error general. TC-075: enviar a cualquiera → 0 códigos con otro correo; aceptar texto plano → 400 |

STATUS: DONE

# Lote 5
**Trabajo A (paso P-5, límite de envíos)** · **Fecha:** 2026-12-10 · HEAD `8c7abb7` · sin commits

## Resumen
24 pruebas de integración (23 en rojo, 1 en verde justificada) y 29 E2E nuevas (28 en rojo, 1 en verde justificada). Capturas de los estados 5, 6 y 7 agregadas, sin ejecutar. **Antes del commit hay que borrar `web/tests/acceptance/integration/zz-temporal-ref.test.ts`** (pregunta 1).

## Archivos (en `web/tests/acceptance/`)
| Archivo | Cambio |
|---|---|
| `integration/request-code-limits.test.ts` y `request-code-limits-cases.ts` | Nuevos |
| `e2e/request-code-limit-checks.ts` | Nuevo: avisos, textos exactos y TC-072/TC-075 contra el servidor |
| `e2e/request-code.spec.ts` | 29 pruebas de P-5 |
| `e2e/request-code-checks.ts` | Solo se exportan ayudas ya existentes y se ajusta un comentario |
| `e2e/access-support.ts` | `access_code_requests` se vacía siempre; `login_lockout` solo si existe; nueva `readCodeRequests` |
| `e2e/request-code.captures.spec.ts` | Estados 5, 6 y 7; salida a `evidence/capturas/lote-5/` |
| `integration/zz-temporal-ref.test.ts` | **Sobra: borrar.** Solo tiene una prueba omitida |

**Archivo `-later`:** ninguno. Nada de P-6 en adelante.

## Cobertura
| Caso | Pruebas | Tipo | Restricción | Razón del rojo |
|---|---|---|---|---|
| TC-065 (límite) | 5 integración | Integración | C-020 | 200 en vez de 429 (4). "Un válido tras los inválidos se acepta" **pasa** (plan P-5) |
| TC-069 | 5 integración | Integración | C-020, A-012 | 200 en vez de 429 `CODE_REQUEST_TOO_SOON` |
| TC-070 | 3 integración | Integración | C-011, C-020 | Igual; una falla antes porque no existe la tabla de pedidos |
| TC-071 | 3 integración; 8 E2E (estado 6) | Integración y E2E | C-020, A-012 | 200 en vez de 429 `HOURLY_CODE_LIMIT`; no existe `code-hourly-alert` |
| TC-072 | 11 E2E (2 reales y estado 5) | E2E | C-011, C-020 | El segundo pedido da 200 en vez de 429; hoy un 429 muestra el error general |
| TC-102 | 2 integración; 8 E2E (estado 7) | Integración y E2E | C-020, A-013, C-011 | 200 en vez de 429 `DAILY_CODE_LIMIT`; no existe `code-daily-alert` |
| TC-103 | 3 integración | Integración | C-020, A-013 | 200 en vez de 429 `DAILY_CODE_LIMIT` |
| TC-108 | 3 integración | Integración | C-020, A-012, A-013 | 200 en vez de 429 (hora, día y minuto) |
| TC-075 (aviso de espera) | 1 E2E (`request`) | E2E | — | 200 en vez de 429 |
| TC-105 (429 desconocido) | 1 E2E | E2E | — | **Pasa:** hoy ya es el error general (plan §5.10, 4); vigila que siga |

**Rechazos:** cada 429 exige código y cuerpo exactos, 0 correos nuevos, `access_codes` sin cambios y ningún pedido registrado. Los estados 5, 6 y 7 con respuesta simulada no tienen nada que guardar.

## Resultados de la ejecución
- Integración (`request-code-limits` + `request-code`): 84 en verde (83 del lote 3 y 1 justificada), 23 en rojo.
- E2E con la limpieza **definitiva**: `request-code.spec.ts` 59 de 59 en rojo y `login.spec.ts` 6 en rojo y 10 en verde. Todas las rojas se detienen en `relation "access_code_requests" does not exist` (pregunta 2).
- E2E con la limpieza condicional anterior (para ver la razón real): 28 nuevas en rojo por su aserción; la de 429 desconocido y las 30 del lote 4 en verde.
- `request-code.captures.spec.ts`: carga; 65 omitidas sin `CAPTURES=1`. **No las he ejecutado.**
- `npx tsc --noEmit` y `npx eslint tests`: sin salida.
- Regresión: la CI. Evidencia: ninguna guardada (el trabajo A no la pide).

## Para el coder
- `requested_at` debe ser el `now` de la petición: las pruebas comparan la hora exacta.
- Aviso `warning` (maqueta F-003): los cuatro bordes en `warning-border`, el izquierdo de 4 px, relleno 16 px, radio 6 px, icono de 20 px `aria-hidden`.
- Primero la migración en la base `dev` (`npm run db:migrate`): sin ella las E2E no llegan a su aserción.

## No probado
- Qué aviso manda con dos límites a la vez (R-12) y dos pedidos simultáneos (R-9): el plan los deja sin prueba.
- La forma del triángulo: la revisa el designer en las capturas.
- Estados 6 y 7 contra el servidor real: van con respuesta simulada, como pide el plan; su lógica está en integración.

## Fallos
Ninguno que clasificar.

## Preguntas para el usuario o el Manager
1. **Borrar `web/tests/acceptance/integration/zz-temporal-ref.test.ts`** antes del commit (no está en git). Lo creé para probar mis pruebas y mi guarda no me deja borrarlo. **Recomendación:** borrarlo.
2. **Limpieza sin condición:** como pediste, `access_code_requests` se vacía siempre. Por eso, hasta aplicar la migración, también las pruebas del lote 4 salen en rojo en `beforeEach`. **Recomendación:** dejarlo; después de la migración desaparece.
3. **TC-072 recarga `/login` para el segundo pedido:** en P-5 no hay cómo volver desde el paso 2 ("Cambiar correo" llega en P-6). Sigue valiendo después de P-6. **Recomendación:** dejarlo.

## Fallo sin explicar
Una vez, con la referencia temporal puesta, `TC-072 — estado 5 … (320 px, light)` pasó los 30 s en el `beforeEach` que limpia la base (`npx playwright test tests/acceptance/e2e/request-code.spec.ts --grep "TC-072" --timeout=30000`). Falló 1 de 2 corridas de esa prueba. Supongo que fue la conexión con la base `dev` remota, pero no lo comprobé. No guardé evidencia (las corridas siguientes reemplazaron `test-results/`).

## Lecciones propuestas
- La referencia temporal del tester va dentro de un archivo que ya existe y se retira con Edit, nunca en un archivo nuevo — su guarda no permite borrar.
- En un rojo, la aserción de comportamiento va antes de leer una tabla que aún no existe — si no, la prueba falla por "no existe la tabla" y no dice nada de la regla.

## Autorrevisión
**Trabajo A — Rondas:** 2 · **Ronda 1:** 2 ❌ → punto 3 (un caso de TC-071 dependía de cuál límite manda, R-12: lo separé) y punto 7 (los de TC-108 fallaban por la tabla y no por la regla: reordené) · **Ronda 2:** 1 ❌ (punto 9, archivo sobrante: pregunta 1)

| # | Punto | Resultado | Evidencia |
|---|---|---|---|
| 1 | TC con su prueba | ✅ | TC-065, 069 a 072, 075, 102, 103 y 108 en los nombres; C-011 y C-020 con prueba |
| 2 | Solo pruebas del lote | ✅ | `git status`: los archivos de la tabla. Nada de P-6 |
| 3 | Aserciones apoyadas en el contrato | ✅ | §5.3, §5.4, §5.5, §5.9, §5.10 (1, 3, 4, 7), §6.1 y maqueta |
| 4 | Textos y caracteres | ✅ | Copiados de §6.1. Búsqueda de invisibles y de escapes `\u` en `request-code*`: 0 |
| 5 | Rechazos exactos y sin guardar | ✅ | Ver "Rechazos" |
| 6 | Bordes | ✅ | 59 s, 60 s − 1 ms y 60 s; 60 min − 1 ms y 60 min; 20 y 21; 23:59:59, 23:59:59.999 y 00:00:00.000. Ninguna prueba vieja cambió su resultado |
| 7 | Rojo por la razón correcta | ✅ | Leídas las razones (tabla de cobertura). Con la limpieza definitiva, las E2E paran en la tabla que falta (pregunta 2) |
| 8 | Ninguna pasa antes del código | ✅ | 2 en verde nuevas, justificadas arriba |
| 9 | Prueba de las pruebas | ❌ | Integración: referencia 24 de 24 en verde y 16 daños, todos en rojo. Pantalla: referencia en verde en las 24 de los estados 5, 6 y 7; 14 daños, todos en rojo. Las 2 reales de TC-072 pasan la pantalla y paran en la tabla que falta; TC-075 real no tiene referencia (no creé la tabla en `dev`). Código de referencia retirado (búsqueda de `TEMPORAL`: 0), **pero queda el archivo vacío** (pregunta 1) |
| 10 | Medidas | ✅ | Ancho calculado con la ventana medida en la misma prueba (tolerancia 0,5 px), 1366 y 320 |
| 11 | Variantes y verbos | ✅ | Clic y Enter; escribir, borrar y reenviar en cada aviso; reemplazo entre mensajes; correo autorizado y otro; envío fallido en minuto, hora y día |
| 12 | Capturas | ✅ | Estados 2 a 9 y 12 en este archivo, con foco explícito; el 1 está en `login.captures.spec.ts`; 10 y 11 son de P-6. Sin ejecutar |
| 13 | Tipos y lint | ✅ | `tsc --noEmit` y `eslint tests` sin salida |
| 14 | Prueba del coder | ✅ | Todo sale de §5, §6 y la maqueta; nada afirma algo que P-6 cambie |
| 15 | Prueba del saboteador | ✅ | TC-065: contar los inválidos → el válido da 429. TC-069: `>=` en 60 s → a los 60 no acepta. TC-070: contar por correo → falta el 429. TC-071: hora de reloj → acepta a las 16:05. TC-072: tratar el 429 como error general → falta `code-wait-alert`. TC-075: enviar antes de revisar el límite → 2 correos. TC-102: tope de 21 → acepta el 21.º. TC-103: día de Bogotá o 24 h móviles → rechaza a las 00:00 UTC. TC-108: registrar el fallido → rechaza el siguiente |

STATUS: DONE

# Lote 6
**Trabajo A (paso P-6, pantalla para escribir el código)** · **Fecha:** 2026-12-11 · HEAD `0538617` · sin commits

## Resumen
22 pruebas nuevas en `request-code.spec.ts`, **las 22 en rojo** porque no existe `sent-to-email-value`. Las 75 anteriores de `request-code.spec.ts` y `login.spec.ts` siguen en verde. Capturas del lote preparadas, sin ejecutar. No quedó ningún servidor vivo (lo levanta y lo cierra Playwright).

## Archivos (en `web/tests/acceptance/e2e/`)
| Archivo | Cambio |
|---|---|
| `request-code-step2-checks.ts` | Nuevo: escenarios y textos del paso 2 |
| `request-code.spec.ts` | 22 pruebas, grupo "Pantalla para escribir el código (P-6)" |
| `request-code-checks.ts` | Solo se exportan `flushRequests` y `expectOneMailAndPendingCode` |
| `request-code.captures.spec.ts` | Estados 9 (completo), 10 y 11 de F-003 y 1 de F-004; salida a `evidence/capturas/lote-6/` |

**Archivo `-later`:** ninguno. Nada de P-7 en adelante.

## Cobertura
Razón del rojo, igual en las 22: `getByTestId('sent-to-email-value')` esperaba 1 elemento y hay 0.

| Caso | Pruebas | Tipo | Restricción | Qué exige |
|---|---|---|---|---|
| TC-058 completo | 3 | E2E | C-011, C-012, C-019 | Servidor real, correo en mayúsculas con espacios y tabuladores (clic y Enter): se ve sin lo de los extremos, Cambiar correo, foco en el código, 1 correo y su huella. El correo mostrado es el de la respuesta |
| TC-058 · F-004 estado 1 | 5 | E2E | — | Estructura y textos; atributos de §5.9; sin filtro ni validación; Entrar (clic y Enter) no recarga ni pone nada en la dirección |
| TC-058 · dibujo | 6 | E2E | — | 1366 y 320 en claro y oscuro; 640 y 639 en claro: medidas, colores, Cambiar correo al lado o debajo, anillo de foco |
| TC-061 | 1 | E2E | C-011 | Mismo texto de `main`, mismos elementos y mismo foco; 0 correos y 0 códigos con el otro |
| TC-058 · estado 10 | 2 | E2E | — | 254 caracteres a 1366 y 320: cada línea dentro de la tarjeta, sin cortes ni desplazamiento horizontal, campo a la vista |
| TC-058 · estado 11 | 5 | E2E | C-016 | Clic, Enter y espacio: el valor escrito (no el de la respuesta), cursor al final, **ninguna** petición, código vacío al volver; un error anterior no reaparece; el código pendiente sigue pendiente |

**Rechazos:** este paso no agrega ninguno.

## Resultados de la ejecución
- `request-code.spec.ts`, grupo P-6: 0 en verde, 22 en rojo.
- `request-code.spec.ts` (resto) y `login.spec.ts`: 75 en verde.
- `request-code.captures.spec.ts`: carga, 89 capturas listadas. **No las he ejecutado.**
- `npx tsc --noEmit` y `npx eslint tests`: sin salida.
- Regresión: la CI. Evidencia: ninguna guardada (el trabajo A no la pide).

## Para el coder (sale del diseño aprobado, el plan no lo dice así)
- `verify-code-form` es la **tarjeta**, y `sent-to-email` va **dentro** de ella (F-004 §5.1 y maqueta). La frase de P-6 se puede leer como si `SentToEmail` fuera aparte, antes del formulario: así las pruebas fallan.
- Cambiar correo: 16 px, 600, subrayado, sin fondo, borde ni relleno lateral, alto mínimo 44 px. Por debajo de 640 px va siempre debajo del correo; desde 640 px, un correo corto y el botón van en la misma línea.
- La etiqueta "Correo" del bloque es un elemento propio (14 px, 600, `text-muted`).

## No probado
- Deshacer tras Cambiar correo: el plan dice que no se ofrece y no lleva prueba.
- La petición de Entrar: llega en P-8.
- La forma del icono de sobre y el parecido general: designer, con las capturas.
- Las capturas `f003-estado-9-codigo-pedido` y `f004-estado-1-vacio` son la misma pantalla: deben salir iguales.

## Fallos
Ninguno que clasificar.

## Preguntas para el usuario o el Manager
1. **`SentToEmail` dentro de la tarjeta del formulario.** Seguí el diseño aprobado. **Recomendación:** dejarlo y copiar la primera nota "Para el coder" en su paquete.

## Fallo sin explicar
Ninguno.

## Lecciones propuestas
- Una prueba de "en celular el botón baja debajo" usa un contenido tan corto que cabría al lado — con `dueno@gmail.com` a 320 px el botón bajaba solo y la prueba pasaba sin la regla.

## Autorrevisión
**Trabajo A — Rondas:** 2 · **Ronda 1:** 1 ❌ → punto 9 (la regla de celular de Cambiar correo no se detectaba; ahora usa `a@b.co`) · **Ronda 2:** 0 ❌

| # | Punto | Resultado | Evidencia |
|---|---|---|---|
| 1 | TC con su prueba | ✅ | TC-058 y TC-061 en los nombres. Los estados y los atributos van bajo TC-058. C-011 y C-016 con prueba |
| 2 | Solo pruebas del lote | ✅ | `git status`: los 4 archivos de arriba |
| 3 | Aserciones apoyadas en el contrato | ✅ | §5.9, §5.10 (2, 5, 7), §6.2, F-003 §5.2 y §5.5, F-004 §5.1, maqueta y design-system |
| 4 | Textos y caracteres | ✅ | Copiados de §6.2. Búsqueda de invisibles y de escapes `\u` en `request-code*`: 0 |
| 5 | Rechazos exactos y sin guardar | ✅ | No hay rechazos nuevos; TC-061 comprueba 0 correos y 0 códigos |
| 6 | Bordes | ✅ | 254 caracteres, 639 y 640 px, espacios y tabuladores, mayúsculas, 200 dígitos, respuesta distinta de lo escrito. Ninguna prueba vieja cambió |
| 7 | Rojo por la razón correcta | ✅ | Las 22 se detienen en la misma aserción, después de pasar el mensaje neutro |
| 8 | Ninguna pasa antes del código | ✅ | 22 rojas de 22 (`test-results/.last-run.json`) |
| 9 | Prueba de las pruebas | ✅ | Pantalla de referencia servida desde la prueba: 22 de 22 en verde. 47 daños, todos en rojo por su aserción (2 no se detectaban al principio: la regla de celular, corregida en la prueba, y un daño que no actuaba, reemplazado). Retirada: búsqueda de `TEMPORAL`, `installReference`, `REFOK`, `DANO`: 0 |
| 10 | Medidas | ✅ | Anchos calculados con la ventana medida en la misma prueba (tolerancia 0,5 px). Estado 10 mide línea por línea (L-054). Margen local en celular: correo + botón unos 190 px de 254 |
| 11 | Variantes y verbos | ✅ | Clic y Enter al pedir y en Entrar; clic, Enter y espacio en Cambiar correo; escribir, borrar, pegar y salir del campo |
| 12 | Capturas | ✅ | Estados 2 a 12 de F-003 y 1 de F-004 con foco explícito; el 1 de F-003 está en `login.captures.spec.ts`. Sin ejecutar |
| 13 | Tipos y lint | ✅ | `tsc --noEmit` y `eslint tests` sin salida |
| 14 | Prueba del coder | ✅ | Todo sale del plan y del diseño aprobado (avisado arriba). Nada cuenta peticiones a la ruta de entrar ni afirma algo que P-8 cambie |
| 15 | Prueba del saboteador | ✅ | TC-058: mostrar lo escrito en vez de la respuesta → `exactEmail`; Cambiar correo sin `type="button"` → el atributo; Entrar sin `preventDefault` → petición de documento; `maxlength="6"` → atributos y valor; poner el correo de la respuesta al volver → valor del campo. TC-061: un texto extra para quien no es el autorizado → textos distintos |

STATUS: DONE

# Lote 7
**Trabajo A (paso P-7, validar el código e iniciar sesión)** · **Fecha:** 2026-12-11 · HEAD `4283c69` · sin commits

## Resumen
71 pruebas de integración contra `verifyAccessCodeHandler` y 4 E2E de TC-100 contra `/api/login/verify`. Todas en rojo por lo que anuncia el plan: el módulo no existe y la ruta responde 404. Sin pantalla ni capturas. No dejé ningún servidor vivo.

## Archivos (en `web/tests/acceptance/`)
| Archivo | Cambio |
|---|---|
| `integration/verify-code.test.ts` y `verify-code-cases.ts` | Nuevos |
| `e2e/verify-code.spec.ts` | Nuevo |
| `integration/request-code-cases.ts` | Solo se exporta `dumpDatabase` (sus 83 pruebas siguen en verde) |

**Archivo `-later`:** ninguno. No escribí nada de P-8 ni de P-9.

## Cobertura
Razón del rojo en integración: hoy el archivo no carga (`Cannot find package '@/server/auth/verify-access-code-handler'`). Con una función vacía, cada caso falla en "código HTTP y cuerpo exactos" (204): 17 esperan 200, 49 esperan 400 y 5 esperan 500.

| Caso | Pruebas | Tipo | Restricción |
|---|---|---|---|
| TC-082 | 3: entra; el mismo código otra vez; cookie sin `Secure` por http | Integración | C-011, C-016 |
| TC-083 | 3: dos equivocados; después el pendiente sigue sirviendo | Integración | C-011 |
| TC-084 | 5: 9 min 59 s, 10 min − 1 ms, 10 min y 10 min 1 s, y dos sin `now` | Integración | C-011, A-006 |
| TC-085 | 3: sin pendiente; respuesta idéntica a la de TC-083; el pendiente del dueño sobrevive | Integración | C-011 |
| TC-086 | 5: tres formas de espacios y tabuladores, `000000`, `12345` | Integración | A-005 |
| TC-087 | 26: las 6 del caso, 9 formas más, 10 `code` que no es texto, y entrar después de las 6 | Integración | A-005 |
| TC-094 | 2: el token no está en ninguna fila; cada entrada da otro token | Integración | C-019 |
| TC-099 | 16: tipos y cuerpos rechazados, orden, entrar después, 3 tipos válidos | Integración | C-011 |
| TC-068 | 1 | Integración | C-016 |
| TC-107 | 1, completo | Integración | C-016, C-020, A-012 |
| VERIFY-CONFIG y VERIFY-ERROR (§5.4, sin TC) | 6: secreto ausente, vacío, 31 y 32; orden; base caída | Integración | C-019 |
| TC-100 | 4: 200, `INVALID_CODE`, `INVALID_CODE_FORMAT`, `INVALID_BODY` | E2E (`request`) | — |

**Rechazos:** primero código HTTP, cuerpo exacto, `no-store` y ningún `Set-Cookie`; después, `sessions` y `access_codes` (con `used_at` y `voided_at`) quedan iguales. En VERIFY-ERROR la base está cerrada y no hay filas que leer.

**Lo que queda para otros pasos:**
- P-9: el conteo de intentos de TC-083, TC-085, TC-087 y TC-099, y la respuesta de bloqueo de TC-100. Ningún caso escribe 5 equivocados, y la integración vacía `login_lockout` cuando exista.
- P-8: los encabezados de la pantalla del código y del panel (TC-100).
- El mismo código dos veces a la vez: es prueba del coder (plan P-7).

## Para el coder
- `used_at`, `created_at` y `expires_at` salen del mismo `now`: las pruebas comparan la hora exacta.
- La cookie se compara letra por letra (§5.1); `Secure` depende del protocolo de `request.url`.
- El commit en rojo queda con un solo error de `tsc` (`TS2307`) hasta que exista el módulo.

## Resultados de la ejecución
- Pruebas del coder: no aplica en este trabajo.
- Pruebas del tester: integración, el archivo no carga (71 casos); E2E, 4 de 4 en rojo (`Expected 200|400, Received 404`).
- `npx eslint tests`: sin salida. `npx tsc --noEmit`: solo el `TS2307` esperado.
- Regresión: la CI. Evidencia: ninguna guardada (el trabajo A no la pide).

## Fallos
Ninguno que clasificar.

## Preguntas para el usuario o el Manager
No frenan al coder.
1. **Cuerpo JSON que no es un objeto** (`null`, `[]`, `123456`, `"123456"`) en `/api/login/verify`: las pruebas exigen 400 `INVALID_CODE_FORMAT`. Lo deduzco de §5.1 paso 1 (`code` que no es texto → `""`) y del orden de §5.4; §5.4 solo lo dice expresamente para la ruta de pedir. **Recomendación:** anotarlo también en la fila de forma inválida.

## Fallo sin explicar
En la corrida de los daños del E2E, **2 de 44** pruebas pasaron los 30 s (`Test timeout of 30000ms exceeded`): "sesión abierta" y "forma inválida", cuando lo normal son 3 a 5 s. Comando: `npx playwright test tests/acceptance/e2e/verify-code.spec.ts --repeat-each=11 --reporter=dot --quiet`, con la referencia temporal puesta. "Sesión abierta" repetida con `--grep "abierta" --repeat-each=4` terminó en 3,3 s. En el spec definitivo no se vio. Sin evidencia guardada (las corridas siguientes reemplazaron `test-results/`). **Se parece al corte del lote 5** (también con la base `dev` remota); supongo que es la conexión, pero no lo comprobé.

## Lecciones propuestas
- Para ver muchos daños de un E2E sin perder la salida cortada: `--repeat-each=N`, el daño sale de `repeatEachIndex` y un `afterEach` temporal anota cada resultado en `test-results/` — una sola corrida y una tabla legible.

## Autorrevisión
**Trabajo A — Rondas:** 2 · **Ronda 1:** 2 ❌ → punto 3 (el caso de los dos tokens repetía el código y habría fallado contra una app correcta: usa otro) y punto 9 (el daño de `Secure` quedó tapado por un corte de tiempo: lo repetí hasta verlo en rojo) · **Ronda 2:** 0 ❌

| # | Punto | Resultado | Evidencia |
|---|---|---|---|
| 1 | TC con su prueba | ✅ | Los 11 TC del paquete están en los nombres. C-011, C-016, C-019 y C-020 con prueba; C-012 y C-018 son de P-8 |
| 2 | Solo pruebas del lote | ✅ | `git status`: los 4 archivos de arriba. Nada de P-8 ni P-9 |
| 3 | Aserciones apoyadas en el contrato | ✅ | §5.1, §5.4, §5.5, §5.6, F-004 CA-31 a CA-34, CA-37 y CA-41, F-003 CA-23 y CA-43. Lo deducido: pregunta 1 |
| 4 | Textos y caracteres | ✅ | Tabulador, saltos, espacio duro y dígitos de otras escrituras con `String.fromCharCode`. Búsqueda de invisibles, esos dígitos y escapes `\u` en `verify-code*`: 0 |
| 5 | Rechazos exactos y sin guardar | ✅ | Ver "Rechazos" |
| 6 | Bordes | ✅ | 10 min − 1 ms y 10 min; 5, 6 y 7 dígitos; secreto de 31 y 32; `000000` y `012345`; 60 s y 2 min 1 s. Ninguna prueba vieja cambió |
| 7 | Rojo por la razón correcta | ✅ | Razones agrupadas con la función vacía (71) y leídas en el E2E (404, después de pasar la preparación del código) |
| 8 | Ninguna pasa antes del código | ✅ | 71 de 71 con la función vacía y 4 de 4 en E2E |
| 9 | Prueba de las pruebas | ✅ | Integración: referencia 71 de 71 en verde y 39 daños, todos en rojo. E2E: referencia 4 de 4 en verde y 11 daños, todos en rojo por su aserción. Referencias retiradas (búsqueda de `TEMPORAL`, `INFORME`, `DAMAGES`, `appendFileSync`, `repeatEachIndex`: 0); sin archivos nuevos temporales |
| 10 | Medidas | ✅ | No aplica: no hay pantalla |
| 11 | Variantes y verbos | ✅ | Cada forma inválida, tipo de contenido y variante de configuración tiene su corrida; "no abrir sesión", "no usar el código" y "no poner cookie" se comprueban por separado |
| 12 | Capturas | ✅ | No aplica: el paso no toca pantallas |
| 13 | Tipos y lint | ✅ | `eslint tests` limpio; `tsc` solo con el `TS2307` del módulo que falta |
| 14 | Prueba del coder | ✅ | Todo sale de §5; la pregunta 1 es la única deducción. Nada afirma algo que P-8 o P-9 cambien |
| 15 | Prueba del saboteador | ✅ | TC-082: no marcar usado → entra dos veces. TC-083: quemar el pendiente al fallar → filas distintas. TC-084: `<=` en el vencimiento → entra a los 10 min. TC-085: otra respuesta si no hay pendiente → cuerpo distinto. TC-086: no recortar tabuladores → 400. TC-087: `trim()` o `String(code)` → entra con salto de línea o con número. TC-094: guardar el token también en otra tabla → búsqueda. TC-099: `includes("application/json")` → `text/plain; application/json`. TC-100: quitar encabezados solo en los errores → falta `x-frame-options`. TC-068: ignorar `voided_at` → A entra. TC-107: ignorar `voided_at` → A entra tras la falla |

STATUS: DONE

# Lote 8
**Trabajo A — VS-002, paso P-8 (panel con sesión y retiro de la clave temporal) · 2026-12-11 · base `ff1dec9` · sin commits**

## Resumen
Escritas las pruebas nuevas de P-8, pasadas a la sesión las que entraban con usuario y clave, y las capturas de F-004. Antes del código: integración 160 en rojo; E2E del lote 94 en rojo y 6 en verde justificadas. Un punto del plan §5.4 no se puede cumplir con Next (pregunta 1).

## Archivos que cambié (en `web/tests/acceptance/`)
- **Nuevos:** `integration/session-access.test.ts` · `e2e/session-access.spec.ts` · `e2e/session-access-checks.ts` · `e2e/session-access.captures.spec.ts` · `e2e/session-support.ts`
- **Integración cambiada:** `create-link-support.ts`, `create-link-cases.ts`, `create-link.test.ts`, `duplicates-cases.ts`, `open-link-cases.ts`, `review-round-2-cases.ts`, `short-code-cases.ts`
- **E2E cambiado:** `access-support.ts`, `admin-access-form.spec.ts`, `open-link-checks.ts`, `published-journey-checks.ts`, `published-journey.spec.ts`, `review-round-1-checks.ts`, `review-round-2-checks.ts`, `shorten-checks.ts`, `shorten-form-checks.ts`, `shorten-form.spec.ts`, `shorten.spec.ts`, `shorten.captures.spec.ts`
- **DBG-003 (arreglo A, encargo del Manager):** `e2e/access-support.ts` línea 26 (`CONNECT_TIMEOUT_MS = 10_000`) y línea 32 (`connectionTimeoutMillis` en el `Client` de `withDb`). El mismo límite en el `Pool` de `e2e/session-support.ts` línea 34. Motivo: sin límite, un corte de red era un "Test timeout of 30000ms exceeded" sin causa. Ninguna aserción cambió.

## Para el Manager: borrar con `git rm` al cerrar el lote
- `web/tests/acceptance/e2e/admin-access.spec.ts`
- `web/tests/acceptance/e2e/admin-access-checks.ts`
- `web/tests/acceptance/e2e/admin-access.captures.spec.ts`
- Del coder, según el plan: `web/src/server/admin-auth.ts` y `web/src/server/admin-auth.test.ts`

Ningún archivo mío vigente los importa. Mientras existan, `e2e/admin-access*` fallará con el código nuevo y TC-095 no dará 0. En `web/tests/`, los nombres de las variables viejas solo quedan en esos archivos.

## Cobertura
| Caso | Prueba (archivo) | Tipo | Restricción | Resultado antes del código y razón |
|---|---|---|---|---|
| TC-077 | `session-access.spec.ts` | E2E | C-011, C-012 | Rojo: `h1` "Acceso restringido" en vez de "Entrar al panel" |
| TC-078 | `session-access.spec.ts` | E2E | C-012 | Rojo: 401 en vez de 307; mismo `h1` viejo |
| TC-079 | `session-access.test.ts` | Integración | C-012 | Rojo: trae `WWW-Authenticate`; los controles, 401 en vez de 201 |
| TC-080 | `session-access.test.ts` | Integración | C-012 | Rojo: igual |
| TC-081 | `session-access.test.ts` y `.spec.ts` | Integración y E2E | C-012 | Rojo: igual; en `/admin`, 401 en vez de 307 |
| TC-091 | `session-access.spec.ts` | E2E | A-008 | Rojo: "Entrar" no hace nada. Solo código no válido y forma inválida: el bloqueo es de P-9 |
| TC-092 | `session-access.test.ts` | Integración | C-012, A-007 | Rojo: 401 en vez de 201 y `WWW-Authenticate` |
| TC-093 | `session-access.spec.ts` | E2E | C-012, A-007 | Rojo: 401 en vez de 307; el control, 401 en vez de 200 |
| TC-096 | `session-access.spec.ts` | E2E | C-012 | Rojo: crear con la sesión da 401 |
| TC-097 | `session-access.spec.ts` | E2E | C-012, C-018 | **Verde (justificada en el plan):** la redirección ya ignora las sesiones |
| TC-098 | `session-access.spec.ts` | E2E | C-012 | Rojo: la sesión no abre el panel (precondición) |
| TC-100 | `session-access.spec.ts` | E2E | — | Rojo: `/admin` sin sesión responde 401 |
| TC-106 | `session-access.test.ts` | Integración | C-012, A-007 | Rojo: 401 en vez de 201 |
| TC-095 | La corre el Manager | — | C-013 | — |
| TC-005, TC-006 | `admin-access-form.spec.ts` (TC-006 con sesión) | E2E | C-012 | Rojo: 401. El resto de TC-005 y TC-006 lo releva TC-078 y TC-081 |
| Estados 2, 5, 7 y 8 de F-004 | `session-access.spec.ts` | E2E | — | Rojo: no aparece el estado, el aviso ni la navegación |

**Pruebas viejas que cambian de resultado y qué vigila ahora su borde:**
- TC-007, TC-008 y los dos casos de `isAuthorized` (`create-link-cases.ts`): retirados. "Falla cerrado sin configuración" → TC-079 con secreto ausente, vacío y de 31; "el acceso va antes que el cuerpo" → TC-079 (orden).
- Los 3 casos con la base cerrada ahora borran solo la tabla `links` (la sesión se sigue leyendo): 500 con sesión, 401 sin ella y 400 con campos inválidos.
- BRK-U-2: el formulario de otro sitio ahora da 401; su borde (`text/plain` no se acepta) lo vigila un envío `text/plain` con sesión → 400 `INVALID_BODY` y 0 enlaces.
- "Recargar el panel lo sigue mostrando" (E2E de acceso viejo) → TC-093 (control).
- `published-journey` entra con sesión puesta por la prueba y se salta con `BASE_URL` hasta JOURNEY-2 (P-10).

## Resultados de la ejecución
- Pruebas del coder: no las corrí.
- Mías, integración: **160 en rojo**. Siguen en verde, en los archivos que cambié, 11 que no crean nada: 9 del generador de códigos y 2 que abren un código sin guardar antes.
- Mías, E2E del lote: `session-access` 31 en rojo y 1 en verde (TC-097); los 7 archivos cambiados, 63 en rojo y 5 en verde (3 de encabezados: `/`, 401 sin sesión y 404; 2 de enlace no encontrado). Todas protegen algo que ya existía.
- Regresión de lo anterior que usa `access-support` (`request-code`, `verify-code`, `login`): 100 de 101; ver "Fallo sin explicar".
- **No corridas:** las 48 capturas nuevas (solo listadas) y las de `shorten.captures.spec.ts` con los estados 4, 11, 12 y 13 por teclado (DT-004). Sin el código no llegan a sus estados.
- Regresión: la CI (la verifica el Manager).
- Evidencia: ninguna en `evidence/` (trabajo A).

## Capturas
`session-access.captures.spec.ts`: estados 2, 3, 4, 5, 7 y 8 de F-004 en 1366, 1024, 640 y 320, claro y oscuro (48), a `_project/slices/VS-002/evidence/capturas/lote-8/`. Con `CAPTURES=1` y `CI=true`. El 8 usa la base de pruebas. Las capturas del panel que cambian por la cookie siguen saliendo donde salían.

## Fallos
Ninguno de la app: son rojos esperados.

## Preguntas para el usuario o el Manager
1. **Plan §5.4, `GET /admin`:** pide `Location` absoluto y cuerpo vacío. Next 16.4.5 convierte a relativa la redirección del proxy al mismo origen y escribe el destino como cuerpo (`next/dist/server/lib/router-utils/resolve-routes.js` 487-502 y `router-server.js` 453-461), así que `proxy.ts` no puede cumplirlo. **Hice:** la prueba resuelve el `Location` contra la petición y acepta cuerpo vacío o `/login`. **Recomiendo** ajustar el texto del plan.
2. `POST /api/links` **con** cookie cuando la base falla al buscar la sesión: el plan no fija la respuesta. No lo probé. **Recomiendo** 500 `INTERNAL_ERROR`.
3. TC-098 va solo con formulario: Chrome bloquea un `fetch` desde un sitio simulado hacia `localhost`, y esa variante nunca habría pasado.
4. El bloqueo de TC-091 y el estado 6 de F-004 son de P-9: no escribí nada de ellos, así que no hay archivo `-later`.

## Fallo sin explicar
`request-code.spec.ts` › "TC-058 — Entrar (click) no recarga…": `timeout expired` de `pg` al conectar (`pg/lib/client.js:170`). Falló **1 de 101** en `npx playwright test tests/acceptance/e2e/request-code.spec.ts tests/acceptance/e2e/verify-code.spec.ts tests/acceptance/e2e/login.spec.ts`; repetida sola, pasó. Es el corte que investiga DBG-003: con el límite nuevo falló con su causa y no con un corte de 30 s. La carpeta de la traza la reemplazó la repetición. Los otros cortes de tiempo que vi fueron errores de mis pruebas o de mi referencia, ya corregidos (navegación pendiente en el estado 8 y `fetch` bloqueado en TC-098).

## Lecciones propuestas
- No servir con `route.fulfill` un documento de `localhost` en desarrollo: Chrome bloquea el WebSocket de Next y la página no carga su JavaScript; usar `route.continue`.
- Un envío "desde otro sitio" se simula con un formulario, no con `fetch`: Chrome lo bloquea hacia `localhost`.
- Con una navegación pendiente no se puede leer la página: que ella anote su estado en `pagehide`.
- Una redirección desde `proxy.ts` sale con `Location` relativo y el destino como cuerpo: no fijar lo contrario en un contrato.

## Autorrevisión
**Trabajo A — Rondas:** 2 · **Ronda 1:** 4 ❌ → punto 14 (TC-098 con `fetch` no podía pasar; el cuerpo vacío del 307 no se puede cumplir), punto 6 (faltaba relevar "recargar el panel"), punto 13 (una función con complejidad 17) y punto 7 (el estado 8 fallaba contra la referencia por leer la página durante una navegación) · **Ronda 2:** 0 ❌

| # | Punto | Resultado | Evidencia |
|---|---|---|---|
| 1 | TC con su prueba | ✅ | Los 13 TC del paquete en los nombres (tabla de cobertura). C-011, C-012 y C-018 con prueba; C-013 la verifica el Manager (TC-095) |
| 2 | Solo pruebas del lote | ✅ | `git status`: 19 cambiados y 5 nuevos, listados arriba. Nada de P-9 |
| 3 | Aserciones apoyadas en el contrato | ✅ | Plan §5.1, §5.4, §5.8 a §5.10 y §6.2; F-004 §5 y §6. Lo que me aparté: pregunta 1 |
| 4 | Textos y caracteres | ✅ | Textos de §6.2; "…" de "Entrando" con `String.fromCharCode`. Búsqueda de invisibles: 0 |
| 5 | Rechazos exactos y sin guardar | ✅ | 401 con cuerpo exacto, sin `WWW-Authenticate` ni cookie, y conteo de enlaces o sesiones después |
| 6 | Bordes | ✅ | T + 7 días − 1 ms, exacto y + 1 ms; secreto de 31 y 32; token con un carácter de más, de menos o cambiado; 200 dígitos. Viejas reescritas: lista de arriba |
| 7 | Rojo por la razón correcta | ✅ | Tabla de cobertura, leída en las corridas por archivo y por grupo |
| 8 | Ninguna pasa antes del código sin motivo | ✅ | Integración 11 y E2E 6 en verde, justificadas arriba |
| 9 | Prueba de las pruebas | ✅ | Integración (`session-access`): referencia 31 de 31 y 17 daños en rojo. Pantalla: referencia 24 de 24 y 13 daños en rojo, cada uno por su aserción. Las de solo servidor no pasan por la referencia (TC-098 comprobada hasta la respuesta del servidor). Después cambié el lector de la pantalla: verificado en verde con el DOM armado a mano. Todo lo temporal retirado (búsqueda: 0) |
| 10 | Medidas | ✅ | Estado 5 en 4 anchos: `scrollWidth` ≤ ventana y campo igual al ancho útil (tolerancia 0,5 px), en verde con la referencia |
| 11 | Variantes y verbos | ✅ | Clic, Enter y teclado; 500, 400 `INVALID_BODY`, 503 y sin conexión; segundo clic, Enter y "Cambiar correo" durante el envío |
| 12 | Capturas | ✅ | Estados 2, 3, 4, 5, 7 y 8; el 1 sale de `request-code.captures.spec.ts`; el 6 es de P-9. Cada una fija su foco. Sin correr |
| 13 | Tipos y lint | ✅ | `eslint tests` limpio; `tsc` con 7 errores, todos esperados: la firma vieja de `createLinkHandler` (6) y falta `findValidSession` (1) |
| 14 | Prueba del coder | ✅ | Todo sale del plan, salvo lo dicho en la pregunta 1. Nada afirma algo que P-9 o P-10 cambien, excepto `published-journey`, que P-10 reemplaza |
| 15 | Prueba del saboteador | ✅ | TC-077: no abrir sesión → no llega al panel. TC-078: dejar pasar cualquier cookie → el token inventado. TC-079: aceptar si hay alguna sesión en la base. TC-080: comparar sin mayúsculas o aceptar la huella. TC-081: dejar vivo Basic. TC-091: un solo mensaje para todo. TC-092: `<=` o alargar con el uso. TC-093: no mirar el vencimiento en el proxy. TC-096: proteger `/{shortCode}`. TC-097: que la redirección toque `sessions`. TC-098: `SameSite=None` → la cookie viaja. TC-100: quitar encabezados en la redirección. TC-106: una sola sesión a la vez |

STATUS: DONE

# Lote 9
**Trabajo A — VS-002 (P-9 y P-10)** · **Fecha:** 2026-12-11

## Resumen
P-9 queda en rojo: 27 pruebas de integración y 7 E2E, todas porque no hay bloqueo. P-10: `JOURNEY-2` reemplaza a `JOURNEY-1` y **pasa en local** (todo lo que recorre ya existe; su rojo es el de control, del Manager). No corrí nada contra la previsualización ni contra Resend.

## Archivos (en `web/tests/acceptance/`)
| Archivo | Cambio |
|---|---|
| `integration/login-lockout.test.ts` | Nuevo, 27 pruebas |
| `e2e/session-access.spec.ts` | 7 pruebas nuevas (una es el caso "bloqueo" del ciclo de "Cambiar correo"); `afterAll` que vacía las tablas para no dejar la base `dev` bloqueada |
| `e2e/session-access-checks.ts` | Texto, respuesta simulada, estado y dibujo del bloqueo |
| `e2e/request-code-limit-checks.ts` | Solo `export` en `WARNING_COLORS` |
| `e2e/login-lockout.captures.spec.ts` | Nuevo, estado 6 |
| `e2e/published-journey.spec.ts` y `published-journey-checks.ts` | `JOURNEY-2` |

`resetAccessTables` ya vacía `login_lockout` cuando la tabla existe (§5.8); no lo hice obligatorio para que el rojo no sea "no existe la tabla" en todas las E2E.

## Cobertura
| Caso | Prueba (archivo) | Tipo | Restricción | Rojo |
|---|---|---|---|---|
| TC-083 | `login-lockout.test.ts` (2) | Integración | A-008, C-011 | No existe la tabla |
| TC-085 | `login-lockout.test.ts` (7: otro correo, sin pedido, usado, anulado, vencido) | Integración | C-011, C-016 | 5 sin tabla; 2 con 400 donde va 429 |
| TC-087 | `login-lockout.test.ts` (2) | Integración | A-005, A-008 | 1 sin tabla; 1 400 por 429 |
| TC-088 | `login-lockout.test.ts` (2) | Integración | A-008 | 1 sin tabla; 1 400 por 429 |
| TC-089 | `login-lockout.test.ts` (7: línea de tiempo, borde de 1 ms, no se alarga, días entre intentos, pedir durante el bloqueo, pedir no reinicia, 4 a la vez) | Integración | A-008, C-020 | 400 por 429 |
| TC-090 | `login-lockout.test.ts` (1) | Integración | A-008, C-011 | 400 por 429 |
| TC-091 | `session-access.spec.ts` (5 de bloqueo y "Cambiar correo tras bloqueo") | E2E | A-008 | 2 con el servidor real: 400 por 429. 4 simuladas: sale el aviso general en vez del de bloqueo |
| TC-099 | `login-lockout.test.ts` (3) | Integración | C-011 | 1 sin tabla; 2 400 por 429 |
| TC-100 | `session-access.spec.ts` (429) | E2E | — | 400 por 429 |
| TC-101 | `login-lockout.test.ts` (3) | Integración | A-008 | 400 por 429 |
| TC-077, TC-078, TC-096 | `JOURNEY-2` | E2E | C-012, C-018 | Pasa en local (justificado) |

## Resultados de la ejecución
- `login-lockout.test.ts`: **27 en rojo** de 27 (10 por la tabla que no existe, 17 por 400 donde va 429).
- `session-access.spec.ts` + `published-journey.spec.ts` + capturas: **7 en rojo, 33 en verde** (32 que ya existían y `JOURNEY-2`), 8 omitidas (capturas).
- Rama publicada de `JOURNEY-2`, simulada en local con `fetch` falso (temporal, ya retirada): sin clave falla en "3. leer el código" con `RESEND_READ_API_KEY_MISSING`; con clave falsa completa el recorrido; el lector elige el correo más nuevo del autorizado, ignora los de antes, de otro destino y de otro asunto, reintenta un 429 y para con un 401.
- `tsc --noEmit` y `eslint tests`: limpios.
- Regresión: la CI (la verifica el Manager).

## Capturas
`login-lockout.captures.spec.ts`: estado 6 en 1366, 1024, 640 y 320, claro y oscuro (8), a `evidence/capturas/lote-9/`. **No las corrí** (piden `CAPTURES=1` y `CI=true`, y la pantalla aún no existe): las corre el coder en su cierre.

## Para el Manager y el coder
- **Coder:** aplicar la migración `create_login_lockout` a la rama `dev` antes de correr las E2E.
- **Lint:** dejé una E2E en rojo, así que `web/playwright-report/` puede romper `npm run lint` (L-088). No puedo borrarla.
- **Control en rojo de P-10:** en PowerShell, `$env:RESEND_READ_API_KEY = ""` **borra** la variable y la prueba tomaría la clave real de `.env.local`. Poner un espacio (`" "`): la prueba lo trata como vacía. No verifiqué la precedencia de `.env.local` con una variable ya puesta; el criterio es que falle con `RESEND_READ_API_KEY_MISSING`.
- **Entre corridas publicadas:** más de 1 minuto (cada una envía un correo, también la de control) y más de 15 minutos después de la prueba a mano del bloqueo; si no, falla en el paso 4 con 429.
- Si `.env.local` define `VERCEL_AUTOMATION_BYPASS_SECRET`, la redirección puede traer cookies de Vercel y fallar el paso 6 (no verificado).

## No probado
- Una forma inválida **durante** el bloqueo (resultado provisional, R-12).
- `JOURNEY-2` contra la previsualización y la lectura real de Resend.
- `JOURNEY-2` ya no copia al portapapeles (el plan no lo pide); TC-004 sigue en `shorten.spec.ts`.

## Fallos
Ninguno de la app (trabajo A).

## Preguntas para el usuario o el Manager
Ninguna.

## Fallo sin explicar
Ninguno.

## Lecciones propuestas
- Para dejar una variable "vacía" desde PowerShell no sirve `""` (la borra): si hay un `.env.local` detrás, el control en rojo pasaría a usar el valor real.
- En una referencia que envuelve `fetch`, reiniciar el estado antes de cada llamada: un fallo de red hereda la respuesta anterior y da un rojo falso.

## Autorrevisión
**Trabajo A — Rondas:** 2 · **Ronda 1:** 1 ❌ → punto 13 (`readCodeFromResend` con complejidad 12; la partí en dos y volví a probar el lector) · **Ronda 2:** 0 ❌

| # | Punto | Resultado | Evidencia |
|---|---|---|---|
| 1 | TC con su prueba | ✅ | Los 10 TC de P-9 en los nombres; TC-077, TC-078 y TC-096 en `JOURNEY-2` (nombrados en sus pasos; el título es el del plan). C-011, C-016 y C-020 con prueba |
| 2 | Solo pruebas del lote | ✅ | `git status`: 5 cambiados y 2 nuevos, listados arriba |
| 3 | Aserciones apoyadas en el contrato | ✅ | Plan §5.1, §5.4, §5.5, §5.7, §6.2; F-004 §5.2 y CA-36 |
| 4 | Textos y caracteres | ✅ | Texto de bloqueo copiado de §6.2; dígitos de ancho completo con `String.fromCharCode`; búsqueda de invisibles: 0 |
| 5 | Rechazos exactos y sin guardar | ✅ | 429 con cuerpo, `no-store` y sin cookie; sesiones y códigos iguales antes y después |
| 6 | Bordes | ✅ | 4.º, 5.º y 6.º intento; B + 15 min − 1 ms y exacto; intentos a días de distancia; 4 a la vez. `JOURNEY-1` reescrita: sesión → pasos 1 y 4; redirección igual con y sin sesión → paso 6; copiar → TC-004 |
| 7 | Rojo por la razón correcta | ✅ | Tabla de cobertura, leída en las corridas |
| 8 | Ninguna pasa antes del código sin motivo | ✅ | Solo `JOURNEY-2` (rojo de control, plan §3 P-10) |
| 9 | Prueba de las pruebas | ✅ | Integración: referencia 27 de 27 y **12 daños** en rojo (5.º→6.º, suma no atómica, `<=` en el borde, no reinicia al terminar ni al entrar, alarga, cuenta la forma o el cuerpo, no cuenta sin pendiente, bloqueo después del código, por navegador, pedir reinicia). Pantalla: referencia 8 de 8 y **8 daños** en rojo (rol, `aria-invalid`, foco, texto, color, posición, borde, icono); el de foco lo atrapa solo la prueba "sigue al escribir". TC-100 no pasa por la referencia (usa `request`). `JOURNEY-2`: solo las variantes de clave. Todo retirado (búsqueda: 0) |
| 10 | Medidas | ✅ | Dibujo a 1366 claro y 320 oscuro: ancho con tolerancia 0,5 px, sin desplazamiento horizontal, en verde con la referencia |
| 11 | Variantes y verbos | ✅ | Clic, Enter y teclado; escribir, borrar, reenviar y "Cambiar correo"; usado, anulado, vencido, sin pendiente |
| 12 | Capturas | ✅ | El lote solo agrega el estado 6; foco fijo en Entrar. Sin correr |
| 13 | Tipos y lint | ✅ | `tsc --noEmit` y `eslint tests` sin salida |
| 14 | Prueba del coder | ✅ | Todo sale del plan. Ningún paso posterior cambia estas aserciones |
| 15 | Prueba del saboteador | ✅ | TC-083: no guardar el conteo → conteo 1. TC-085: contar solo con pendiente. TC-087: contar la forma. TC-088: no reiniciar al entrar. TC-089: alargar o `<=`. TC-090: contar por navegador. TC-091: marcar el campo en rojo o avisar como error. TC-099: contar el cuerpo rechazado. TC-100: 429 sin `no-store` o con cookie. TC-101: dejar el conteo en 5 al terminar. TC-077: no poner la cookie → no llega al panel. TC-078: panel abierto sin sesión → paso 1. TC-096: proteger la redirección → paso 6 |

STATUS: DONE

# Ronda 1 - P-11
**Fecha:** 2026-12-11 · **Trabajo:** A (pruebas de los hallazgos A, B y C, en rojo) · **Commit base:** 6a69f48

## Resumen
17 pruebas nuevas en el grupo `pg`: **13 en rojo** (A, B y C) y **4 en verde**, que son los controles de "una petición a la vez". Los mismos resultados en 3 de 3 corridas de los archivos entregados. Ninguna variante de A, B o C pasa antes del código.
Archivos nuevos en `web/tests/acceptance/concurrency/`: `support.ts`, `request-code-burst.test.ts` (B y C) y `verify-code-burst.test.ts` (A). No toqué otros archivos de pruebas ni hice commits.

**Cómo están armadas:** grupo propio de 20 conexiones abiertas antes de cada ráfaga, `connectionTimeoutMillis` de 20 s (límite de la prueba: 60 s), las 4 tablas vacías antes de cada caso y al final, y guarda contra un `BASE_URL` que empiece por `http`. **Cada consulta lleva una demora de 50 ms** puesta por la prueba, para que las peticiones se crucen también con una base rápida.

## Cobertura
Archivo `R` = `request-code-burst.test.ts`; `V` = `verify-code-burst.test.ts`.

| Hallazgo | Prueba (archivo) | Tipo | Restricción | Resultado y razón del rojo |
|---|---|---|---|---|
| B · BRK-U-6/BRK-C-2 | 20 pedidos del autorizado, envío de 300 ms (R) | Concurrencia | C-020, A-012 | Rojo: 20 × 200; esperado 1 × 200 y 19 × 429 `CODE_REQUEST_TOO_SOON` |
| B · BRK-U-6/BRK-C-2 | Igual, envío de 0 ms (R) | Concurrencia | C-020, A-012 | Rojo: 20 × 200 |
| B · BRK-C-2 | 20 pedidos de otro correo (R) | Concurrencia | C-020 | Rojo: 20 × 200 |
| B · BRK-U-6 | 10 del autorizado y 10 de otro a la vez (R) | Concurrencia | C-020 (un solo conteo) | Rojo: 20 aceptados, esperado 1 |
| B · BRK-U-6 | El primer envío de la ráfaga falla (R) | Concurrencia | C-020 (el fallido no cuenta) | Rojo: 1 × 503 y 19 × 200; esperado 1 × 503, 1 × 200 y 18 × 429 |
| B · BRK-U-6 | 9 pedidos antes (hora − 1) + 20 a la vez (R) | Concurrencia, borde | C-020, A-012 | Rojo: 20 × 200; esperado 19 × `HOURLY_CODE_LIMIT` |
| B · BRK-U-6 | 19 pedidos antes (día − 1) + 20 a la vez (R) | Concurrencia, borde | C-020, A-013 | Rojo: 20 × 200; esperado 19 × `DAILY_CODE_LIMIT` |
| C · BRK-U-7/BRK-C-3 | 2 pedidos a la vez con un código anterior (R) | Concurrencia | C-016 | Rojo: 2 pendientes, esperado 1 |
| C · BRK-U-7/BRK-C-3 | 20 pedidos a la vez con un código anterior (R) | Concurrencia | C-016 | Rojo: 20 pendientes, esperado 1 |
| A · BRK-C-1 | 20 equivocados a la vez, contra `verifyAccessCode` (V) | Concurrencia | C-011, A-008 | Rojo: `failed_attempts` 20, esperado 5 |
| A · BRK-U-8/BRK-C-1 | El bueno detrás de 5 equivocados (V) | Concurrencia, borde | C-011, A-008 | Rojo: 200 `SIGNED_IN`, esperado 429 `LOGIN_LOCKED` |
| A · BRK-U-8/BRK-C-1 | El bueno detrás de 19 equivocados (V) | Concurrencia | C-011, A-008 | Rojo: 200 `SIGNED_IN` |
| A · BRK-C-1 | 4 ya contados + 20 a la vez (V) | Concurrencia, borde | C-011, A-008 | Rojo: `failed_attempts` 24, esperado 5 |
| CONTROL | Pedir, repetir a 60 s − 1 ms y a 60 s (R) | Una a la vez | C-016, C-020 | Verde (vigila que nada cambie) |
| CONTROL | Envío que falla y nuevo pedido (R) | Una a la vez | C-016, C-020 | Verde |
| CONTROL | 4 inválidos, 5.º bloquea, a los 15 min exactos se entra (V) | Una a la vez | A-008 | Verde |
| CONTROL | El bueno detrás de 4 equivocados todavía entra (V) | Borde (límite − 1) | A-008 | Verde (vigila que el candado no bloquee de más) |

## Resultados de la ejecución
Comando, dentro de `web/`: `npx vitest run --project pg` (rama `dev` de Neon).

| Corrida (archivos entregados) | Hora | En rojo | En verde |
|---|---|---|---|
| 1 | 12:38:13 | 13 | 4 |
| 2 | 12:39:19 | 13 | 4 |
| 3 | 12:40:21 | 13 | 4 |

- Antes hubo otras 3 corridas iguales (12:33:25, 12:34:27, 12:35:28), previas a agregar 3 aserciones de "lo guardado".
- Pruebas del coder: no hay todavía en el grupo `pg`. Grupo `unit` y E2E: no los corrí (no cambian).
- Regresión: la CI (la verifica el Manager). Evidencia: sin capturas; es esta tabla.

### Prueba de las pruebas (candado temporal puesto desde la prueba, ya retirado)
- Con un `pg_advisory_xact_lock` alrededor de cada llamada: **17 de 17 en verde** (12:28:52). Las 3 aserciones agregadas después: las 2 de las ráfagas pasaron con una referencia en serie y la del control pasa en las corridas en rojo.
- Daño "un candado por correo": rojo en el caso mixto (2 aceptados, esperado 1).
- Daño "consulta por fuera con las conexiones agotadas" (lo que P-11 prohíbe: usar `db` en vez de `tx`): rojo con 1 × 500 `INTERNAL_ERROR`.
- Sin candado: el rojo de la tabla de arriba.

## Fallos
| # | Caso | Clasificación | Cómo reproducirlo | Evidencia |
|---|---|---|---|---|
| 1 | "19 equivocados y el bueno de último, todos a la vez" | **Error de mi prueba** (retirada antes de entregar) | Con el candado de referencia, el bueno respondió `signedIn` | Corrida de las 12:24:41: 17 verdes y 1 rojo |

**Antes y después:** la variante afirmaba que el último de la lista queda `locked`, pero lanzarlos juntos no garantiza que llegue de último a la base (causa muy probable; no medí el orden). El borde sigue vigilado por "el bueno detrás de 19 equivocados", donde el bueno sale cuando los 19 ya recibieron su primera respuesta. Eso es más fuerte que la espera fija de 100 ms del breaker-user.

## Preguntas para el usuario o el Manager
- **No vuelva a correr las reproducciones de los breakers como criterio de "corregido".** (a) `BRK-C-3b` (5 `createAccessCode` a la vez) **seguirá en rojo con P-11**: el plan dice que `createAccessCode` no cambia y que el candado va en el manejador; por eso no la copié. (b) `BRK-C-1b` (todo a la vez, el bueno de último) puede fallar con el código correcto, como mi variante retirada. (c) `BRK-U-8` depende de una espera de 100 ms: por el mismo motivo podría fallar a veces (razonado, no lo corrí). Recomendación: el criterio es el grupo `pg`.
- **Sin prueba desde afuera:** "el candado es uno solo para pedir y para comprobar". No encontré un resultado de §5 que cambie con dos candados distintos. Recomendación: que lo verifiquen el coder y el reviewer en el código.
- **Aviso para el coder:** con la corrección, cada ráfaga tarda 10–15 s en el portátil (medido con la referencia) y el grupo completo unos 3 min. El límite por prueba es 60 s. En la CI debería ser más rápido, pero **no está verificado**, y tampoco está verificado allí el rojo.
- El grupo `pg` vacía las tablas de acceso de la rama `dev`: no correrlo a la vez que las E2E.

## Fallo sin explicar
Ninguno.

## Lecciones propuestas
- En una prueba de concurrencia, "lanzado de último" no es "llegó de último": para exigir un orden, lanzar la petición cuando las anteriores ya recibieron su primera respuesta. — Una variante mía (y `BRK-C-1b`) fallaba con una implementación correcta.
- Una prueba de carrera puede poner una demora fija a cada consulta desde la prueba, para que el rojo no dependa de lo lenta que sea la base. — El breaker-user avisó que con una base rápida la ventana se achica.
- Una prueba de carrera se prueba con un candado de referencia puesto desde la prueba antes de entregarla. — Fue lo único que mostró el error anterior; en rojo se veía bien.

## Autorrevisión
**Trabajo A — Rondas:** 2 · **Ronda 1:** 2 ❌ → punto 3 (la variante "todos a la vez" exigía un orden que nadie promete; retirada) y punto 5 (2 ráfagas y 1 control no comprobaban todo lo guardado; agregado) · **Ronda 2:** 0 ❌

| # | Punto | Resultado | Evidencia |
|---|---|---|---|
| 1 | TC o hallazgo con su prueba | ✅ | Cada nombre lleva A, B o C, su BRK y la restricción, como pidió el Manager; C-011, C-016 y C-020 con prueba |
| 2 | Solo pruebas del lote | ✅ | `git status`: solo `tests/acceptance/concurrency/` |
| 3 | Aserciones apoyadas en el contrato | ✅ | P-11 "Resultado esperado", §5.1 (4 `invalidCode` y el 5.º `locked`), §5.3 (orden de límites), §5.4, §5.5 |
| 4 | Textos y caracteres | ✅ | Códigos de error copiados de §5.4; sin texto de pantalla ni caracteres que escapar |
| 5 | Rechazos exactos y sin guardar | ✅ | Estado y cuerpo exactos; filas de pedidos, códigos, pendientes y sesiones |
| 6 | Bordes | ✅ | Límite − 1 de minuto, hora, día y bloqueo; 60 s − 1 ms; 15 min exactos; 2 y 20 pedidos; 5 y 19 equivocados. Sin pruebas viejas reescritas |
| 7 | Rojo por la razón correcta | ✅ | Tabla de cobertura, leída en las corridas (los 5 casos recortados, aparte con `-t`) |
| 8 | Ninguna pasa antes del código sin motivo | ✅ | Solo los 4 controles, pedidos por el Manager |
| 9 | Prueba de las pruebas | ✅ | Referencia 17 de 17 y 2 daños en rojo; todo retirado (búsqueda de `TMPREF`, `refLock`, `lockPool`, `pg_advisory`: 0) |
| 10 | Medidas | ✅ | Tiempos medidos: máximo 15 s de 60 s. No hay medidas de pantalla |
| 11 | Variantes y verbos | ✅ | Pedir (autorizado, otro, mezclados, envío fallido) y comprobar (equivocado, bueno detrás, conteo previo) |
| 12 | Capturas | ✅ | No aplica: P-11 no cambia pantallas |
| 13 | Tipos y lint | ✅ | `npx tsc --noEmit` y `npx eslint tests` sin salida |
| 14 | Prueba del coder | ✅ | La referencia, hecha solo con P-11, las pone en verde |
| 15 | Prueba del saboteador | ✅ | A: candado solo alrededor de la revisión → 20 contados. B: candado solo para el autorizado o por correo → caso de otro correo o mixto; anotar antes de enviar sin deshacer → caso del envío fallido (0 × 200); revisar solo el límite del minuto → casos de hora y día. C: anular sin candado → 2 y 20 pendientes. Candado que usa `db` → 500 |

STATUS: DONE
