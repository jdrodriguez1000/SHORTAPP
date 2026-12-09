# Definicion VS-002

# Reporte del architect — VS-002
**Fecha:** 2026-12-09

## Resumen
Definí VS-002 "Entrar con código por correo" con 2 features. **F-003 Pedir el código de acceso:** respuesta neutra para cualquier correo con formato válido, límite de envíos y código guardado solo como huella. **F-004 Entrar con el código:** sesión de 7 días, bloqueo por 5 equivocados en total, panel y acción de crear con sesión, retiro de la clave temporal y redirección pública. Son 23 criterios (CA-19 a CA-41), 44 casos de prueba (TC-058 a TC-101) y un esbozo de 10 pasos. Quedan **7 preguntas** para el usuario; los criterios que dependen de ellas llevan la marca "propuesta" y la recomendación ya escrita.

## Archivos creados o modificados
- `_project/slices/VS-002.md` — objetivo, features, reglas, dependencias, fuera de alcance, riesgos, 13 bordes que esperan, esbozo de 10 pasos y nivel de riesgo.
- `_project/features/F-003.md` — Pedir el código de acceso: CA-19 a CA-28, TC-058 a TC-076; diseño `Pendiente — designer`, con necesidades y textos propuestos.
- `_project/features/F-004.md` — Entrar con el código: CA-29 a CA-41, TC-077 a TC-101; diseño `Pendiente — designer`, con necesidades y textos propuestos.
- `_project/slices/VS-002/reports/architect.md` — este reporte.

## Esbozo de pasos (resumen)
**10 pasos.** El primero con valor funcional es **P-4**: el código llega al Gmail desde la previsualización. P-1 deja ya una pantalla visible, pero todavía no envía nada.

Para caber en 10 pasos:
- **P-2 prepara en un solo paso el almacén de códigos y el de sesiones** (misma naturaleza: datos). La parte de sesiones llega 5 pasos antes de usarse. Si el usuario prefiere partirlo, mi recomendación es sacar el límite de envíos (P-5) a la siguiente slice; no lo hice porque el usuario lo pidió para esta.
- **P-8 cambia la protección en un solo paso:** entra la sesión y sale la clave temporal, con sus variables. Así el panel nunca queda sin protección ni con las dos a la vez.
- Recortado: cerrar sesión (P-1) y lo listado en "Fuera de alcance".

## Trazabilidad de restricciones duras
| Restricción | Feature | Casos de prueba |
|---|---|---|
| C-011 (un correo autorizado, código de un solo uso) | F-003 | TC-058, TC-059, TC-060, TC-061, TC-062, TC-063, TC-064, TC-065, TC-070, TC-074 |
| C-011 | F-004 | TC-077, TC-082, TC-083, TC-084, TC-085, TC-090, TC-099 |
| C-012 (redirección pública, lo demás con sesión) | F-003 | TC-058 (la entrada se abre sin sesión) |
| C-012 | F-004 | TC-077, TC-078, TC-079, TC-080, TC-081, TC-092, TC-093, TC-096, TC-097, TC-098 |
| C-013 (sin secretos en el repositorio) | F-003 | TC-076 |
| C-013 | F-004 | TC-095 |
| C-016 (solo vale el último código; usado no sirve) | F-003 | TC-068 |
| C-016 | F-004 | TC-082 |
| C-018 (redirección temporal; solo se comprueba que no cambia) | F-004 | TC-097 |
| C-019 propuesta (códigos y sesiones solo como huella) | F-003 · F-004 | TC-073 · TC-094 |
| C-020 propuesta (límite de envíos) | F-003 · F-004 | TC-065, TC-069, TC-070, TC-071, TC-072 · TC-089 |

Valores del dominio: A-005 (TC-059, TC-086, TC-087), A-006 (TC-059, TC-084), A-007 (TC-092, TC-093), A-008 (TC-083, TC-087 a TC-091, TC-101), A-011 propuesto (TC-066) y A-012 propuesto (TC-069, TC-071).

## Pruebas que cambian (búsqueda en el código, 2026-12-09)
Búsqueda: `Grep "ADMIN_USER|ADMIN_KEY|adminUser|adminKey|Basic |authorization|httpCredentials|WWW-Authenticate|admin-auth|UNAUTHORIZED"` en `web/` (sin `node_modules`): **26 archivos**. Fuera de `web/src` y `web/tests` aparecen además `.github/workflows/ci.yml:58-59` y `web/.env.example:4-6`.

**Se retiran con la clave temporal** (prueban solo la autenticación básica):
- `web/src/server/admin-auth.test.ts`: todo el archivo, junto con `admin-auth.ts`.
- `web/tests/acceptance/e2e/admin-access.spec.ts`: TC-005, TC-006 y los encabezados mal formados (líneas 50-175). Los reemplazan TC-078 y TC-081.
- `web/tests/acceptance/e2e/admin-access-checks.ts`: líneas 10-14, 20 y 44-63 (401 con `WWW-Authenticate`).
- `web/tests/acceptance/e2e/admin-access.captures.spec.ts`: capturas de la ventana y de "Acceso restringido".
- `web/tests/acceptance/integration/create-link-cases.ts`: TC-007 y TC-008 con sus variantes (líneas 363-417). Los reemplazan TC-079 a TC-081.

**Cambian su forma de entrar** (usaban el usuario y la clave para llegar al panel o crear; pasan a entrar con una sesión):
- `web/src/server/links/create-link-handler.test.ts`: líneas 9, 28, 81 y 92 (encabezado básico, dependencias `adminUser`/`adminKey`, 401 `UNAUTHORIZED` con `WWW-Authenticate`).
- `web/tests/acceptance/integration/create-link-support.ts`: líneas 19-20, 38-39, 48, 58, 87 y 160-161.
- `create-link-cases.ts` (53-54, 235-236), `duplicates-cases.ts` (12-13, 41-42, 285), `open-link-cases.ts` (11-12, 45-46), `review-round-2-cases.ts` (10-11, 34-35) y `short-code-cases.ts` (8-9, 71-72), todos en `web/tests/acceptance/integration/`.
- En `web/tests/acceptance/e2e/`:
  - `admin-access-form.spec.ts`, `shorten.spec.ts`, `shorten-form.spec.ts` y `shorten-form-checks.ts`;
  - `shorten-checks.ts`, líneas 593-598: el contrato 401 cambia al que fije el plan;
  - `review-round-1-checks.ts`, línea 132 (`httpCredentials`), y `review-round-2-checks.ts`;
  - `published-journey.spec.ts` (3-4) y `published-journey-checks.ts` (7-9, 45-66): JOURNEY-1, pasos 1 y 2.

**Siguen valiendo sin cambio:** `open-link-checks.ts:111` y `published-journey-checks.ts:135` ("ninguna respuesta 401 ni `WWW-Authenticate`" en la redirección).

**Algo nuevo que el navegador guarda (la sesión).** Busqué `cookie|storageState|localStorage|sessionStorage|indexedDB|caches|set-cookie` en `web/src`, `web/tests` y la configuración de las E2E: **0 resultados**. Ninguna ayuda de prueba exige hoy "nada guardado en el navegador". Hay dos afirmaciones afectadas: `open-link-checks.ts:87` y `published-journey-checks.ts:133` comprueban que el navegador no manda credenciales a la dirección corta. Con la sesión guardada, el navegador la mandará también a la dirección corta, porque es el mismo dominio. Lo que pasan a exigir va como pregunta P-7.

**Configuración:**
- `.github/workflows/ci.yml:58-59` (`ADMIN_USER`, `ADMIN_KEY` de la CI) y `web/.env.example:4-6`: se borran.
- Las variables nuevas, con los nombres que fije el planner: el correo autorizado y la clave del servicio de correo. En la CI, con valores de prueba.

**Documentos de VS-001 que quedan superados** (no los edito, PI-3): en F-001, CA-1, CA-2, CA-13, TC-005 a TC-008 y TC-039, y los estados 1 y 2 de la sección 5 ("Acceso restringido"). Los reemplazan CA-29, CA-30 y CA-38 de F-004. Pido al Manager anotarlo en F-001 al cerrar VS-002.

## Preguntas para el usuario
- **P-1 — Cerrar sesión.** La fila del roadmap no lo nombra, pero la definición de VS-001 lo había mandado a VS-002 ("Fuera de alcance" de VS-001 y de F-001). No lo agregué. Sin él, una sesión abierta en un equipo prestado dura 7 días. **Recomendación:** llevarlo a VS-003, que ya trae la cabecera del panel con el listado. Agregarlo aquí sería un paso 11 y obligaría a recortar otro.
- **P-2 — Formas equivalentes y caracteres del correo** (D-029).
  - (a) **Recomendación:** quitar los espacios y tabuladores del inicio y del final, y comparar sin distinguir mayúsculas ni minúsculas (CA-21).
  - (b) **Recomendación:** las variantes que Gmail entrega en el mismo buzón (`due.no@`, `dueno+algo@`, `@googlemail.com`) cuentan como otro correo. Es lo más simple, y el servicio de correo solo entrega al correo exacto de la cuenta.
  - (c) **Caracteres permitidos. Recomendación:** antes del `@`, letras a-z y A-Z, dígitos y `. _ % + -`; después del `@`, letras, dígitos, `-` y `.`. Con esto, tildes, `ñ`, comillas y `<` son formato inválido (TC-065 usa `dueño@gmail.com`).
- **P-3 — Límite de envíos.**
  - (a) **¿Qué pedidos cuentan? Recomendación:** todo pedido aceptado con un correo de formato válido, autorizado o no, en un solo conteo global. Así el aviso de espera sale igual para cualquier correo y no revela cuál es el autorizado. La contra: alguien de afuera puede gastar los 10 envíos de la hora. Contar solo los del autorizado revelaría cuál es (el aviso saldría solo con él).
  - (b) **Cupo diario.** Con 10 por hora caben 240 envíos al día, y el plan gratuito da 100 (compartidos entre producción, previsualizaciones y portátil). **Recomendación:** agregar un máximo de 20 por día (supuesto nuevo). Si no se agrega, el límite por hora no protege del todo el cupo diario.
  - (c) **Límites exactos. Recomendación:** a los 60 s exactos ya se puede pedir otro; la hora es una ventana móvil de los últimos 60 minutos (CA-24, CA-25).
- **P-4 — Forma del código y conteo del bloqueo.**
  - (a) **Recomendación:** quitar los espacios y tabuladores del inicio y del final; lo que no sea exactamente 6 dígitos 0-9 da "forma inválida" y **no cuenta** como intento (CA-33). Con eso nadie adivina nada.
  - (b) **Recomendación:** el conteo de equivocados vuelve a 0 al entrar con éxito y al terminar un bloqueo. Sin esto, 4 errores de hoy y 1 de dentro de un mes bloquearían.
  - (c) **Recomendación:** durante el bloqueo se puede pedir un código nuevo, con el límite de envíos (CA-36).
  - (d) **Confirmar:** un código escrito después de pedir con un correo no autorizado cuenta como equivocado (CA-32). Es necesario para no revelar cuál es el autorizado.
- **P-5 — Tiempos exactos y sesiones a la vez.**
  - (a) **Recomendación:** a los 10 minutos exactos el código ya venció; a los 7 días exactos la sesión ya venció; a los 15 minutos exactos el bloqueo ya terminó.
  - (b) **Recomendación:** la sesión dura 7 días fijos desde que se entra; usar el panel no la alarga (CA-35).
  - (c) **Recomendación:** se permiten varias sesiones a la vez (portátil y celular), cada una con sus 7 días.
- **P-6 — Falla el servicio de correo** (cupo agotado o servicio caído) al pedir con el correo autorizado. **Recomendación:** mostrar el error general "No se pudo enviar el código…". Solo revela el correo autorizado si el servicio falla justo en ese pedido, y el límite de envíos hace difícil provocarlo. La otra opción, el mensaje neutro, deja al dueño esperando un correo que no llega.
- **P-7 — Pruebas de la redirección con la sesión guardada.** `open-link-checks.ts:87` y `published-journey-checks.ts:133` exigen que el navegador no mande credenciales a la dirección corta. **Recomendación:** pasan a exigir lo de CA-39: la respuesta de la redirección es la misma con sesión y sin ella, y abrirla no crea ni alarga una sesión. Si se prefiere que el navegador no mande la sesión a la dirección corta, eso lo diseña el planner.

## Supuestos, decisiones o lecciones propuestas
- **C-019 (Dura, Acceso):** "Los códigos de acceso y las sesiones se guardan solo como huella (resumen de una sola vía), nunca en texto. La huella de un código no debe poder calcularse solo con los datos guardados." Es la decisión del usuario del 2026-12-09 (T-005). La segunda frase cubre el riesgo de que alguien pruebe los 1.000.000 de códigos posibles con los datos de una previsualización copiada (D-020).
- **C-020 (Dura, Acceso):** "Hay un límite de envíos de códigos de acceso; un pedido por encima del límite no genera ni envía código y muestra un aviso." Números en A-012. Decisión del usuario del 2026-12-09.
- **A-011 (Acceso, Propuesto):** largo máximo del correo, **254** caracteres. Fuente: el máximo práctico de una dirección de correo en los estándares de internet.
- **A-012 (Acceso, Validado):** límite de envíos de **1 por minuto y 10 por hora** (usuario, 2026-12-09). Si se acepta P-3 (b), se agrega **A-013**: máximo de 20 por día.
- **A-008:** agregar la precisión del usuario "5 equivocados **en total**, no por origen" (2026-12-09).
- **A-010:** pasa a Obsoleto al cerrar VS-002 (se retira la clave temporal). **D-003 y D-005:** marcarlas reemplazadas por una decisión nueva "Acceso por código de correo en VS-002, clave temporal retirada".
- **Deuda:**
  - DT-006 (sin límite de intentos con la clave temporal) se cierra con F-004.
  - DT-011 (`Basic realm` repetido) desaparece al borrar la clave temporal.
  - DT-005 y DT-015 tienen como disparador "al tocar `api/links`": P-8 toca esa ruta, así que el planner debe decidir si entran.
- **Glosario** (proponer a `project-context`):
  - Pantalla de entrada → `login`;
  - Intento fallido → `failedAttempt`;
  - Bloqueo de entrada → `loginLockout`;
  - Límite de envíos → `codeSendLimit`;
  - Huella → `hash`.
- **Lección (Proceso y memoria):** "Contar el cupo por día del servicio externo, no solo por hora". Un límite por hora que parece seguro (10) puede superar el cupo diario del plan gratuito (100) en 10 horas.

## Sugerencias fuera de alcance
- Botón "pedir otro código" en la pantalla del código — VS-003 o mantenimiento.
- Mostrar cuánto falta para que termine el bloqueo — mantenimiento.
- Aviso por correo al dueño cuando hay muchos intentos equivocados — slice de seguridad.
- Igualar el tiempo de respuesta entre el correo autorizado y otro — slice de seguridad.
- Completar el código automáticamente desde el correo en el celular — designer, VS-003.

## ¿Qué de esto puede esperar a la siguiente slice?
Ya salieron: cerrar sesión (P-1), "pedir otro código", intentos restantes, sesiones de otros dispositivos, avisos por correo, tiempo de respuesta igualado y los 13 bordes de la sección 7 de `VS-002.md`. Lo que queda es la fila del roadmap (C-011, C-012, C-016, A-005 a A-008) más lo que el usuario pidió el 2026-12-09 para esta slice: límite de envíos, huella y retiro de la clave temporal. Si el usuario quiere aligerar la slice, lo único que puede salir sin tocar la fila del roadmap es el **límite de envíos (P-5)**. Eso dejaría el cupo del correo sin protección hasta la siguiente slice.

## Autorrevisión
**Rondas:** 2 · **Ronda 1:** 3 ❌ → corregí lo siguiente:
- Punto 1: frases sueltas fuera de Dado/Cuando/Entonces en CA-23, CA-33, CA-35, CA-36, CA-38 y CA-39. Las reescribí.
- Punto 9: faltaba el caso "el conteo vuelve a 0 al terminar el bloqueo". Agregué TC-101.
- Punto 16: TC-086 mostraba el espacio dentro del código de ejemplo y no se distinguía. Lo reescribí con "pegado".

**Ronda 2:** 0 ❌.

| # | Punto | Resultado | Evidencia |
|---|---|---|---|
| 1 | CA en Dado/Cuando/Entonces | ✅ | Releí del disco CA-19 a CA-41: cada uno, y cada viñeta de CA-36, tiene Dado/Cuando/Entonces; las listas de CA-22, CA-30 y CA-32 detallan el "cuando" |
| 2 | Sin palabras vagas | ✅ | `Grep` de `rápid\|fácil\|adecuad\|correct\|bien\|intuitiv\|etc` en VS-002.md, F-003.md y F-004.md: 0 resultados |
| 3 | Cada restricción dura con al menos un TC | ✅ | Tabla de trazabilidad: C-011, C-012, C-013, C-016 y C-018, más C-019 y C-020 propuestas, con casos en cada feature que las cita en su sección 4 |
| 4 | Cada TC apunta a un CA que existe | ✅ | `Grep` de las tablas: TC-058 a TC-076 → CA-19 a CA-28; TC-077 a TC-101 → CA-29 a CA-41; los 23 CA tienen al menos un TC |
| 5 | IDs nuevos sin repetir | ✅ | Últimos usados: VS-001, F-002, CA-18, TC-057 (`Grep` en `_project`). Primeros nuevos: VS-002, F-003, CA-19, TC-058 |
| 6 | Sin tecnología | ✅ | `Grep` de los nombres del stack de project-context, del servicio de correo, de "cookie", "json" y extensiones de código en los 3 archivos de definición: 0 resultados. Los nombres de archivos de prueba van solo en este reporte |
| 7 | Nombres del glosario | ✅ | Usé `admin`, `redirect`, `accessCode`, `authorizedEmail`, `session`, `adminUser` y `adminKey`; los términos nuevos van como propuesta de glosario arriba |
| 8 | Valores con su supuesto vigente | ✅ | 6 dígitos A-005; 10 min A-006; 7 días A-007; 5 → 15 min A-008; 254 A-011 y 1/min + 10/h A-012, los dos propuestos en este reporte |
| 9 | Valores límite y formas equivalentes; reglas silenciosas con TC "pegado" | ✅ | Correo: mayúsculas (TC-062), espacios y tabulador pegados (TC-063), variantes de Gmail (TC-064), formatos (TC-065), 253, 254 y 255 (TC-066). Código: pegado (TC-086), formas (TC-087), 9:59, 10:00 y 10:01 (TC-084). Bloqueo: 4, 5 y 14:59 frente a 15:00 (TC-088, TC-089, TC-101). Sesión: 7 d − 1 min y 7 d (TC-092). Límites: 59 s y 60 s (TC-069), 10.º y 11.º pedido, 60 min (TC-071). Reglas silenciosas: "no cuenta para el límite" (TC-065) y "no cuenta para el bloqueo" (TC-087, TC-099). El resto va en "Bordes que esperan" |
| 10 | Bordes sin resultado definido, como preguntas | ✅ | P-2 a P-7; los criterios que dependen de ellas dicen "propuesta"; los bordes sin definir de la sección 7 dicen "Pregunta" |
| 11 | Esbozo de 8 a 10 pasos, una naturaleza, verificable, infraestructura justo a tiempo | ✅ | 10 pasos con naturaleza y valor. La excepción de P-2 (sesiones 5 pasos antes) está explicada, con la alternativa para el usuario |
| 12 | Pruebas afectadas por búsqueda; búsqueda de "nada guardado" | ✅ | Sección "Pruebas que cambian": 26 archivos y 2 de configuración. Búsqueda de almacenamiento del navegador: 0 resultados. Las 2 afirmaciones afectadas van en P-7 |
| 13 | Diseño `Pendiente — designer` | ✅ | F-003 §5 y F-004 §5 |
| 14 | Nivel de riesgo con su tipo | ✅ | VS-002.md §9: "Alto: (1) datos… (3)… (4)… (5)… (6)… (7)" |
| 15 | Alcance solo de la fila; "¿qué puede esperar?" respondido | ✅ | Sección "¿Qué de esto puede esperar a la siguiente slice?" de este reporte |
| 16 | Prueba del tester por CA | ✅ | Sí en los 23 CA. Los que dependen de una pregunta llevan el valor recomendado escrito; las respuestas exactas del servidor y la forma de la huella las fija el plan, como en VS-001 |

STATUS: DONE

# Respuesta del usuario VS-002

**Fecha:** 2026-12-09 · El usuario aprobó las 7 recomendaciones (P-1 a P-7) tal como estaban escritas, con **A-013 = máximo 20 envíos por día**, y aprobó el esbozo de 10 pasos y las features F-003 y F-004.

## Qué cambié
**`_project/slices/VS-002.md`**
- Estado: "Definida (features y esbozo aprobados 2026-12-09; falta el diseño)".
- §3: C-019 y C-020 pasan a "aprobadas, las registra el Manager". A-011, A-012 y A-013 quedan como "nuevos, por registrar". Nueva lista "Respuestas del usuario…" con las 7 decisiones.
- §5: "Cerrar sesión → VS-003".
- §6: el riesgo del cupo diario ahora cita A-013. El riesgo de los límites globales ya no está condicionado a una pregunta.
- §7: salen 3 bordes ya decididos: sesiones a la vez (P-5 c), caracteres del correo (P-2 c) y qué ve el dueño si falla el servicio (P-6). Entran 2 bordes nuevos sin definir (P-8 y P-9, abajo).
- §8: P-5 incluye las pruebas del máximo de 20 por día. Quité la recomendación de partir el esbozo. Línea final: **"Aprobación del usuario (features y esbozo de pasos): 2026-12-09"**.

**`_project/features/F-003.md`**
- Estado: aprobada.
- §2 y §4: un solo conteo global, 1 por minuto, 10 por hora y 20 por día; error general si falla el servicio.
- §5: estado y texto del aviso de máximo por día.
- Sin marca "propuesta": CA-21, CA-24, CA-26 y la lista de caracteres permitidos de CA-22 (ahora escrita en el criterio). CA-25 aclara "con cualquier correo de formato válido".
- **CA-42 nuevo** (máximo por día: 20.º aceptado, 21.º rechazado, el día siguiente vuelve a aceptar) y **CA-43 nuevo** (falla del servicio de correo → error general con el autorizado, mensaje neutro con otro correo).
- TC-065 suma `josé@gmail.com`, `dueno@gmáil.com`, `"dueno"@gmail.com`, `<dueno>@gmail.com` y `dueno@gmail.com>` como formato inválido (P-2 c).
- **TC-102 a TC-105 nuevos:** TC-102 es el valor límite 20/21, también con otro correo; TC-103, el cambio de día a 23:59:59 frente a 00:00:00 UTC; TC-104 y TC-105, la falla del servicio en integración y en pantalla.

**`_project/features/F-004.md`**
- Estado: aprobada.
- §3: cerrar sesión → VS-003.
- §4: A-006, A-007 y A-008 con las reglas decididas (límites exactos, 7 días fijos, varias sesiones, conteo a 0, pedir código durante el bloqueo).
- Sin marca "propuesta": CA-33, CA-34, CA-35, CA-36, CA-37 y CA-39.
- **CA-44 nuevo** (varias sesiones a la vez, cada una con su vencimiento; P-5 c) y **TC-106 nuevo**.

## Preguntas nuevas para el usuario
Salieron al escribir lo aprobado; no las decidí.
- **P-8 — ¿Cuándo empieza el "día" del máximo de 20 (A-013)?** **Recomendación:** a medianoche UTC (7:00 p. m. en Bogotá), igual que el cupo del servicio de correo, para que los dos conteos coincidan. La contra: para el dueño el día "cambia" a las 7 de la noche. Otras opciones: medianoche de Bogotá, o las últimas 24 horas (ventana móvil, como la hora). CA-42 y TC-103 llevan la recomendación marcada "propuesta"; el valor límite 20/21 (TC-102) no depende de esta respuesta.
- **P-9 — Pedido con falla del servicio de correo** (el error general ya está decidido). **Recomendación:** tratarlo como si no se hubiera hecho. No cuenta para los límites de minuto, hora y día, para que el dueño pueda reintentar enseguida. No deja un código pendiente nuevo. El código pendiente anterior sigue anulado, porque C-016 ya lo anuló al generar el nuevo. Está en "Bordes que esperan" de `VS-002.md`, sin caso de prueba hasta que se responda.
- **Corrección a mi primera entrega:** en la autorrevisión anterior, las búsquedas de los puntos 2 y 6 usaron un filtro de archivos que en esta herramienta no encuentra nada, así que su "0 resultados" no probaba nada. Las repetí archivo por archivo (comprobando que la búsqueda sí encuentra "huella") y dan 0 resultados en VS-002.md, F-003.md y F-004.md.

## Supuestos propuestos (para el Manager)
- **A-013 (Acceso, Validado):** máximo de envíos de códigos por día = **20** (usuario, 2026-12-09). Dónde se usa: C-020, F-003. El momento en que empieza el día depende de P-8.

## Autorrevisión corta (puntos 1, 4, 5, 8 y 9)
| # | Punto | Resultado | Evidencia |
|---|---|---|---|
| 1 | CA en Dado / Cuando / Entonces | ✅ | Releí desde el disco CA-42 (3 viñetas, cada una con Dado/Cuando/Entonces), CA-43 (Dado/Cuando/Entonces + Y cuando/entonces) y CA-44. En los CA a los que solo les quité la marca no cambió la estructura |
| 4 | Cada TC apunta a un CA que existe | ✅ | TC-102 y TC-103 → CA-42; TC-104 y TC-105 → CA-43; TC-106 → CA-44. Los tres CA nuevos tienen al menos un TC |
| 5 | IDs nuevos sin repetir | ✅ | Últimos de la entrega anterior: CA-41 y TC-101. Nuevos: CA-42 a CA-44 y TC-102 a TC-106; ningún ID anterior cambió de número |
| 8 | Valores con su supuesto | ✅ | 20 por día = A-013 (aprobado por el usuario); 1 por minuto y 10 por hora = A-012; 254 = A-011; 7 días = A-007; 15 min = A-008; 10 min = A-006 |
| 9 | Valores límite y formas equivalentes | ✅ | Día: 19, 20.º y 21.º (TC-102); 23:59:59 frente a 00:00:00 UTC (TC-103, propuesta P-8). Dos sesiones: T + 7 días − 1 min, T + 7 días, T + 8 días − 1 min y T + 8 días (TC-106). Caracteres del correo decididos: tilde antes y después del `@`, comillas y `<` `>` (TC-065). Forma equivalente del aviso diario: el 21.º con otro correo da la misma respuesta (TC-102). Sin reglas silenciosas nuevas |

STATUS: DONE

# Respuesta P-8 y P-9

**Fecha:** 2026-12-09 · El usuario aprobó P-8 (el día del máximo de 20 empieza a medianoche UTC, 7:00 p. m. en Bogotá) y P-9 (un pedido cuyo envío falla no cuenta para los límites de minuto, hora y día, no deja un código pendiente nuevo, y el anterior queda anulado por C-016), tal como las recomendé.

## Qué cambié
**`_project/features/F-003.md`**
- **CA-42:** la marca "propuesta" se reemplaza por la regla decidida: "El día empieza a las 00:00:00 UTC, 7:00 p. m. en Bogotá; usuario, 2026-12-09".
- **CA-43:** sin la marca de pregunta. Ahora dice que, si falla el envío con el correo autorizado: (1) se ve el error general; (2) no queda ningún código pendiente nuevo y el anterior A queda anulado (C-016), así que al escribirlo se rechaza como en CA-32 de F-004; (3) el pedido fallido no cuenta para los límites de minuto, hora y día. Sigue igual: con otro correo se ve el mensaje neutro.
- **TC-103:** sin la marca "propuesta".
- **TC-107 nuevo (CA-43, minuto y C-016):** A se pide en t = 0; el envío falla en t = 2 min. A queda rechazado, no hay ningún código pendiente, y un pedido en t = 2 min 1 s se acepta.
- **TC-108 nuevo (CA-43, hora y día):** 9 aceptados, falla y luego el 10.º de la hora se acepta. 19 aceptados en el día, falla y luego el 20.º se acepta; el siguiente da el aviso de máximo por día.
- **§4, fila C-020 · A-012 · A-013:** el día empieza a las 00:00:00 UTC y un pedido cuyo envío falla no cuenta.

**`_project/slices/VS-002.md`**
- §3, "Respuestas del usuario…": se agregan la regla de la falla del servicio (P-9) y la del día del máximo (P-8).
- §7, "Bordes que esperan": salen las dos filas (falla del servicio y cuándo empieza el día).
- Las "P-8" y "P-9" que siguen en el archivo son los **pasos** del esbozo, no las preguntas.

No quedan preguntas abiertas para el usuario en esta definición.

## Autorrevisión corta (puntos 1, 4, 5 y 9)
| # | Punto | Resultado | Evidencia |
|---|---|---|---|
| 1 | CA en Dado / Cuando / Entonces | ✅ | Releí desde el disco CA-42 (3 viñetas, cada una con Dado/Cuando/Entonces, y la regla del día como nota) y CA-43 (Dado/Cuando/Entonces con 3 viñetas de resultado + Y cuando/entonces para el otro correo) |
| 4 | Cada TC apunta a un CA que existe | ✅ | `Grep` desde el disco: TC-102 y TC-103 → CA-42; TC-104, TC-105, TC-107 y TC-108 → CA-43. CA-42 y CA-43 existen en F-003 (líneas 86 y 90) |
| 5 | IDs nuevos sin repetir | ✅ | El último usado era TC-106 (F-004). Nuevos: TC-107 y TC-108; no hay CA nuevos. `Grep` de `TC-109` o mayores: 0 resultados |
| 9 | Valores límite y reglas silenciosas | ✅ | Día: 23:59:59 frente a 00:00:00 UTC (TC-103). "El fallido no cuenta" (regla silenciosa) probado **pegado** a pedidos que sí cuentan, en los tres límites: minuto (falla en t = 2 min, aceptado en t = 2 min 1 s, TC-107); hora (9 + falla → el 10.º se acepta, TC-108); día (19 + falla → el 20.º se acepta y el 21.º no, TC-108). Anulación del anterior: A rechazado tras la falla (TC-107) |

STATUS: DONE
