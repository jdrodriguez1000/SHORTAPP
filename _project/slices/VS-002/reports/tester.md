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
