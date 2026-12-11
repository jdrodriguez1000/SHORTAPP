# Lote 1 — VS-002
**Fecha:** 2026-12-10 · **Rama:** feature/VS-002-entrar-con-codigo

## Pasos construidos
| Paso | Commits (test → feat → refactor) | Casos de prueba cubiertos | Razón del rojo |
|---|---|---|---|
| P-1 | `9cbf4b0` test(acceptance) y `d0d5599` test(P-1) → `19b3e68` feat(P-1) → sin refactor (no había qué limpiar) | `LOGIN-1` (16 pruebas, F-003 estado 1); 4 unitarias de `TextField` | `LOGIN-1`, corrida antes de editar: 16/16 con `GET /login responde 200… Expected: 200, Received: 404`. Unitaria, con el esqueleto: 4/4 con `expected '' to contain 'data-testid="email-input"'` |

**Por qué hay una unitaria propia:** `LOGIN-1` no cubre un campo sin ayuda **y con error**. P-1 pide que en ese caso `aria-describedby` apunte solo al error. La prueba está en `web/src/ui/TextField.test.ts`.

## Explicación para el usuario
### P-1 — Pantalla para pedir el código
Ahora existe la dirección `/login`, con el título "Entrar al panel", el campo "Correo" y el botón **Enviar código**. Todavía **no envía nada**: al pulsar el botón o la tecla Enter, la app solo evita que la página se recargue (`preventDefault`). El panel sigue protegido con la clave temporal.

Paso a paso:
1. `web/src/app/login/page.tsx` es la página. En Next.js, la carpeta `login` crea la dirección `/login`. Pone el título de la pestaña, la barra "ShortApp" y la columna angosta.
2. `web/src/ui/LoginScreen.tsx` es el contenido: título, texto de apoyo, formulario y botón. Dice `"use client"` porque reacciona en el navegador (al envío del formulario).
3. `web/src/ui/TextField.tsx` es el campo con etiqueta, que antes vivía dentro del formulario de acortar. Se movió a su propio archivo para que las dos pantallas usen el mismo. Cambió una cosa: la ayuda bajo el campo ahora es opcional, porque "Correo" no tiene.
4. `aria-describedby` es la lista de textos que un lector de pantalla lee junto al campo. Solo nombra los textos que de verdad están en la página.
5. Los textos están en `web/src/ui/texts.ts`. En `web/public/styles.css` se agregó una sola regla, que hace la columna de 480 px. El botón a todo el ancho en el celular ya existía.

Para verlo: `cd web`, `npm run dev` y abrir `http://localhost:3000/login`.

## Estado de las pruebas
- **Cierre del lote:** revisión estática ok (`npm run lint`, `npm run typecheck`) · unitarias e integración **con `npx vitest run`: FALLA** (271/275 en la última corrida); **de a un archivo (`npx vitest run --no-file-parallelism`): 275/275** · E2E del lote 16/16 (`login.spec.ts`) · E2E afectadas 50/50 (`shorten-form.spec.ts` y `shorten.spec.ts`).
- La corrida de 275/275 se hizo con el mismo código que quedó en `19b3e68`.
- Capturas: no las corrí (las corre el Manager desde la app compilada, D-019).

## Variables de entorno nuevas
- Ninguna.

## Desviaciones del plan
- **Ninguna en el código.** La columna usa la clase `app-main app-main-narrow` (la columna del panel con otro ancho máximo) en vez de la `.login-main` de la maqueta: se ve igual y no repite los márgenes. Los nombres de clase no son parte del contrato.
- En `texts.ts` entraron solo los textos de §6.1 que P-1 muestra. `Enviando…`, los errores y el mensaje neutro llegan con P-4.
- **Cierre incompleto:** `npx vitest run` no queda en verde en este portátil (ver abajo).

## Fallo con `npx vitest run` (necesita decisión del Manager)
- **Qué falla:** el **primer caso** de cada uno de estos archivos del tester, siempre por tiempo agotado y nunca por una aserción: `create-link.test.ts` (TC-002), `duplicates.test.ts` (TC-024), `open-link.test.ts` (TC-042) y `short-code.test.ts` (TC-036 servidor), con límite propio de 20 s. En una corrida falló además `review-round-2.test.ts` (REV-1), con límite de 30 s.
- **Cuántas veces:** con archivos en paralelo, falló **5 de 5** corridas (4 o 5 pruebas). La primera coincidió con Playwright, que lancé al tiempo por error; las otras 4 corrieron solas. De a un archivo, pasó 1 de 1.
- **No lo causa este lote (control):** con `--exclude src/ui/TextField.test.ts`, es decir sin mi archivo de prueba, fallan los mismos 4. El lote no toca código del servidor.
- **Causa probable (no demostrada):** esos casos tardan de 25 a 36 s porque ahí arranca la base en memoria (PGlite) y varios archivos arrancan a la vez (L-059). Su límite propio ignora la configuración: es **DT-016**. No sé por qué este portátil está hoy más lento; mi terminal no permite ver los procesos.
- **Evidencia:** la salida está resumida aquí; no copié archivos a `evidence/`.
- **Opciones:**
  1. El Manager repite `npx vitest run` con el portátil descansado y se apoya además en la CI. Costo: cero, pero puede repetirse.
  2. El tester quita ya el límite propio de esos archivos (lo de DT-016, que el plan puso en P-8). Costo: un trabajo corto del tester. **Es la que recomiendo**, aunque no está probado que baste: depende de cuál sea el límite configurado para cada prueba.

## Fallo sin explicar
Ninguno aparte del anterior.

## Notas para el Manager
- Este reporte queda sin commit. No borré `web/README.md` (DT-013) ni hice push.
- Líneas de código de la app del lote: **121 agregadas y 44 quitadas** (neto 77), contra la estimación de ~120. De las agregadas, buena parte es `TextField` movido desde `ShortenForm.tsx`.

## Lecciones propuestas
- No lanzar Vitest y Playwright al tiempo en el portátil: los límites por prueba se agotan y el rojo confunde. — Me pasó en la primera corrida (ya apunta L-059).

## Autorrevisión
**Rondas:** 1 · **Ronda 1:** 0 ❌ de código (no hubo commits de corrección, así que no hubo ronda 2) · **Líneas en la carpeta del código:** 121 agregadas sin pruebas; 150 con la unitaria (estimación del plan: ~120)

| # | Punto | Resultado | Evidencia |
|---|---|---|---|
| 1 | TDD visible | ✅ | `git log --oneline main..HEAD`: `9cbf4b0` test(acceptance) → `d0d5599` test(P-1) → `19b3e68` feat(P-1) |
| 2 | Rojo leído | ✅ | `login.spec.ts` y la unitaria corridas antes del código; razones en la tabla de pasos |
| 3 | Verde fresco | ✅ | Playwright levantó `npm run dev` con el código actual; las E2E del cierre son posteriores al commit `feat`. El verde de Vitest es el de a un archivo (ver el fallo de arriba) |
| 4 | Ninguna prueba ablandada | ✅ | `git diff --stat d0d5599..HEAD`: 6 archivos, ninguno de prueba |
| 5 | Sin `only`, `skip` ni comentadas | ✅ | Búsqueda en `web/src`: 0 resultados |
| 6 | Alcance | ✅ | Los 6 archivos de P-1 del plan, más `TextField.test.ts` (unitaria que permite el paquete) |
| 7 | Configuración sin tocar | ✅ | Ningún archivo de configuración en el diff. `--no-file-parallelism` y `--exclude` fueron opciones de una corrida |
| 8 | Interfaces exactas | ✅ | `request-code-form`, `email-input`, `request-code-button`, `login-lead` y los textos de §6.1, comprobados por `LOGIN-1` 16/16 |
| 9 | Caracteres especiales | ✅ | "·" copiado como el carácter, igual que el resto de `texts.ts`; `LOGIN-1` compara el título con U+00B7. Búsqueda de escapes `\u` en `web/src`: 0 |
| 10 | Pantalla (filas 1 a 7) | ✅ | 1: orden título, apoyo, tarjeta (E2E de medidas) · 2: textos exactos · 3: P-1 solo tiene el estado 1 · 4: campo de correo con los atributos de design-system §6 · 5: solo tokens (`--width-message`) · 6: etiqueta visible y 44 px (E2E) · 7: 1366, 1024, 640, 639 y 320 sin desborde (E2E). El modo oscuro no lo miré: queda para las capturas |
| 11 | Refactor acotado | ✅ | No aplica: sin commit de refactor |
| 12 | Sin depuración ni código muerto | ✅ | Búsqueda de `console.`, `debugger`, `TODO`, `FIXME`: 0; `npm run lint` limpio |
| 13 | Tamaño | ✅ | `git diff --numstat 9cbf4b0..HEAD -- src public` sin pruebas: +121 / −44 |
| 14 | Prueba del saboteador (por razonamiento, sin ejecutar el daño) | ✅ | P-1: sin `event.preventDefault()` fallan las 6 de "Enter / clic no envía nada"; si la ayuda volviera a ser obligatoria en `describedBy`, falla "no help, error" de `TextField.test.ts` |
| 15 | Prueba del usuario | ✅ | "Explicación para el usuario" |

STATUS: BLOCKED — P-1 está construido y con commit, pero el cierre no queda en verde: `npx vitest run` agota el tiempo en 4 o 5 pruebas del tester de VS-001 (DT-016); de a un archivo pasan 275/275. Necesito que el Manager decida si acepta ese verde (con la CI) o manda al tester a quitar esos límites.

---

# Lote 2 — VS-002
**Fecha:** 2026-12-10 · **Rama:** feature/VS-002-entrar-con-codigo

## Pasos construidos
| Paso | Commits (test → feat → refactor) | Casos de prueba cubiertos | Razón del rojo |
|---|---|---|---|
| P-2 | `3d3195e` test(P-2) → `5074b65` feat(P-2) → sin refactor (no había qué limpiar) | Base de TC-073 y TC-094; 15 pruebas nuevas | Dos rojos, ver abajo |

**Razón del rojo, en dos tiempos:**
1. **Sin tablas** (antes del commit `test`): 15 fallan y 3 pasan (las 3 de la tabla `links`, que ya existían). Fallaban porque `accessCodes` y `sessions` no existían (`delete from ` sin nombre de tabla) y porque `hashSecret` lanzaba `NOT_IMPLEMENTED`.
2. **Con tablas y migración, funciones todavía vacías** (`hashSecret` devolviendo `""`): 14 fallan, por el valor. Por ejemplo `expected '' to be 'ee0411d8…'` (huella), `expected '' to be '012345'`, `expected [] to have a length of 1 but got +0` (1 fila), `expected '' to match /^[A-Za-z0-9_-]{43}$/` (token) y, en `voidAccessCode`, `voidedAt: null` donde se esperaba la fecha.

La prueba del índice único (`schema.test.ts`) pasó en el segundo tiempo: su comportamiento **es** la tabla, así que su rojo es el del primer tiempo.

## Explicación para el usuario
### P-2 — Lugar donde se guardan los códigos y las sesiones
Ahora la base de datos tiene dónde anotar los códigos de acceso y las sesiones. Ninguna pantalla los usa todavía.

La idea central es la **huella**: un resumen de 64 caracteres que se calcula con un secreto y que no se puede devolver al valor original. En la base se guarda la huella, **nunca** el código ni el token. Si alguien copiara la base, no podría entrar, porque el secreto no está allí.

1. `web/src/db/schema.ts` describe las dos tablas nuevas, `access_codes` y `sessions`. La **migración** (`web/drizzle/0001_…sql`) es la instrucción que las crea en PostgreSQL; la generó la herramienta y no la edité.
2. `web/src/server/auth/secret-hash.ts` calcula la huella (`hashSecret`).
3. `web/src/server/auth/access-code.ts` inventa un código de 6 números, que puede empezar por cero. Al crear uno, anula el anterior pendiente: solo vale el último. Las dos cosas van en una **transacción**, es decir, o pasan las dos o ninguna. El código vence a los 10 minutos.
4. `web/src/server/auth/session.ts` abre una sesión de 7 días. Genera un **token** (una llave larga al azar que irá en el navegador) y guarda solo su huella.

## Estado de las pruebas
- **Cierre del lote:** revisión estática ok (`npm run lint`, `npm run typecheck`) · unitarias e integración **290/290** en 17 archivos (`npx vitest run`, dos corridas seguidas, en paralelo) · E2E del lote: no hay · E2E afectadas: ninguna indicada.
- El fallo por tiempo del lote 1 **no se repitió**.
- **Migración:** `npm run db:migrate` aplicó `create_access_codes_and_sessions` a la rama `dev` sin errores. Mostró una advertencia de `pg` sobre el modo SSL de la cadena de conexión (viene de la librería, no de este lote; no se mostró la cadena).
- Pendiente del Manager: subir la rama, ver la CI y comprobar las tablas en la consola de Neon.

## Variables de entorno nuevas
- Ninguna. El secreto llega a las funciones como parámetro; `AUTH_HASH_SECRET` entra en P-4.

## Desviaciones del plan
- Ninguna.
- La prueba del índice único quedó en `web/src/db/schema.test.ts` (los "casos nuevos" que pide el plan), no en `session.test.ts`.
- Pruebas de más sobre lo que enumera el plan, todas del contrato §5.1 y §5.5: un código nuevo no toca uno usado, uno ya anulado ni uno que vence justo en `now`; sin `generateCode` se usa `generateAccessCode`; dos sesiones tienen tokens distintos.

## Fallo sin explicar
Ninguno.

## Notas para el Manager
- Este reporte queda sin commit.
- `_project/slices/VS-002/reports/designer.md` aparece modificado en `git status`. **No lo toqué** ni lo incluí en mis commits.
- La transacción de `createAccessCode` no tiene prueba propia (lo dice el plan): en la mutación puede quedar un superviviente allí.

## Lecciones propuestas
- En un paso de datos, el rojo "por el valor" se consigue en dos tiempos: commit de pruebas con funciones vacías, luego tablas y migración, y se vuelve a correr antes de escribir las funciones. — Sin el segundo tiempo, el único rojo es "la tabla no existe", que no prueba las aserciones. → VEGU

## Autorrevisión
**Rondas:** 1 · **Ronda 1:** 0 ❌ (no hubo commits de corrección, así que no hubo ronda 2) · **Líneas en la carpeta del código:** 93 agregadas sin pruebas (estimación del plan: ~100; límite 200)

| # | Punto | Resultado | Evidencia |
|---|---|---|---|
| 1 | TDD visible | ✅ | `git log --stat e0baced..HEAD`: `3d3195e` test(P-2) → `5074b65` feat(P-2) |
| 2 | Rojo leído | ✅ | Los dos rojos de arriba, corridos antes de escribir las funciones |
| 3 | Verde fresco | ✅ | Vitest corre el código fuente actual; la última corrida (290/290) es posterior al commit `feat` |
| 4 | Ninguna prueba ablandada | ✅ | El `feat` cambió 7 archivos (`schema.ts`, 3 de `drizzle/`, 3 de `server/auth/`), ninguno de prueba |
| 5 | Sin `only`, `skip` ni comentadas | ✅ | Búsqueda en `web/src`: 0 resultados |
| 6 | Alcance | ✅ | Los archivos de P-2 del plan; ni `access_code_requests`, ni `login_lockout`, ni `findValidSession` |
| 7 | Configuración sin tocar | ✅ | `git diff --numstat e0baced..HEAD`: ningún archivo de configuración |
| 8 | Interfaces exactas | ✅ | `hashSecret`, `generateAccessCode`, `createAccessCode`, `voidAccessCode`, `createSession` con las firmas de §5.1; columnas e índice de §5.5, comprobados en el SQL generado |
| 9 | Caracteres especiales | ✅ | Sin escapes `\u` ni expresiones regulares en el código de la app |
| 10 | Pantalla (filas 1 a 7) | ✅ | No aplica: el lote no toca pantallas |
| 11 | Refactor acotado | ✅ | No aplica: sin commit de refactor |
| 12 | Sin depuración ni código muerto | ✅ | Búsqueda de `console.`, `debugger`, `TODO`, `FIXME`: 0; `npm run lint` limpio. Las funciones nuevas todavía no las usa la app: las llaman P-3 y P-7 |
| 13 | Tamaño | ✅ | `git diff --numstat e0baced..HEAD`: `schema.ts` 21 + `access-code.ts` 42 + `secret-hash.ts` 9 + `session.ts` 21 = 93 |
| 14 | Prueba del saboteador (por razonamiento, sin ejecutar el daño) | ✅ | Sin la anulación falla "a new code voids the pending one"; sin el `insert` del código falla "saves one pending code"; sin `gt(expiresAt)` falla "expires exactly now"; sin el `insert` de la sesión falla "returns a 43 character token"; sin `createHmac` falla "is the HMAC-SHA256" |
| 15 | Prueba del usuario | ✅ | "Explicación para el usuario" |

STATUS: DONE

# Lote 3 — VS-002
**Fecha:** 2026-12-10 · **Rama:** feature/VS-002-entrar-con-codigo

## Pasos construidos
| Paso | Commits (test → feat → refactor) | Casos de prueba cubiertos | Razón del rojo |
|---|---|---|---|
| P-3 | `6343e53` test(P-3) → `681284e` feat(P-3) → sin refactor | TC-059, TC-060, TC-062 a TC-066 (de TC-065, los formatos), TC-073, TC-074, TC-104 | Ver abajo |

**Razón del rojo** (antes de escribir las funciones):
1. **Sin módulos:** los 4 archivos fallaban por `Cannot find module`.
2. **Con esqueletos vacíos:** los **83** casos del tester fallaban; mis 5 del manejador, con `expected 501 to be 500`; el del correo, por asunto y cuerpo; en `email.test.ts`, 25 de 37 (p. ej. `expected { ok: true, email: 'null' } to strictly equal { ok: false }` y `expected false to be true`).
3. Las 12 que pasaban con ese esqueleto se comprobaron con el esqueleto invertido (sin commit): las 12 fallaron.

## Explicación para el usuario
### P-3 — Pedir un código
Es la lógica que atiende "Enviar código". Todavía no la llama la pantalla y no sale ningún correo real: eso es P-4.

1. `web/src/server/auth/email.ts` revisa que lo escrito tenga forma de correo y lo compara con el autorizado sin distinguir mayúsculas.
2. `web/src/server/auth/request-access-code-handler.ts` decide qué responder. Solo al correo autorizado le crea y le envía un código. A cualquier otro le responde **exactamente igual**, para que nadie pueda averiguar cuál es el autorizado. Si el envío falla, anula el código y avisa del error.
3. Si falta la configuración, nadie recibe códigos. A esto se le llama **fallar cerrado**.
4. `web/src/server/auth/access-code-email.ts` arma el correo, con el código en su propia línea; los textos están en `texts.ts`.
5. `web/src/server/http/json.ts` junta en un solo sitio cómo se lee y se responde JSON; antes vivía dentro del código de crear enlaces.

El envío es una pieza que se le entrega al manejador desde afuera: por eso las pruebas usan un envío falso, y P-4 pondrá el de verdad.

## Estado de las pruebas
- Revisión estática: **ok** (`npm run lint`, `npm run typecheck`).
- E2E afectadas: **14/14** (`npx playwright test tests/acceptance/e2e/shorten-form.spec.ts`). Ojo: estas pruebas no crean enlaces; lo que cubre el cambio en `create-link-handler.ts` son sus pruebas de integración, en verde.
- Unitarias e integración: **no queda estable en verde** con `npm test`.

| Corrida | Comando | Resultado |
|---|---|---|
| 1 | `npm test` | 333 pasan, 83 saltadas: corte por tiempo |
| 2 | `npm test` | **416/416** |
| 3 (cierre) | `npm test` | 333 pasan, 83 saltadas: corte por tiempo |
| 4 (diagnóstico) | `npx vitest run --maxWorkers=4` | **416/416** |

El archivo del tester, solo: **83/83** en 16 s. Ninguna aserción falló en ninguna corrida. La corrida 1 fue antes de un cambio de forma del manejador (complejidad del lint); las demás son sobre el código del commit `feat`.

## Variables de entorno nuevas
- Ninguna. `AUTHORIZED_EMAIL` y `AUTH_HASH_SECRET` llegan como parámetros; entran en P-4.

## Desviaciones del plan
- `web/src/server/email/email-sender.ts` se creó ya en P-3, **solo con los dos tipos** (`EmailMessage`, `EmailSender`), porque §5.1 los pone allí y el manejador los necesita. P-4 le agrega las funciones.
- `request-access-code-handler.test.ts` no está en la lista de "Archivos" de P-3, pero lo piden sus condiciones defensivas (c) y (d).

## Fallo sin explicar
- **Qué:** `tests/acceptance/integration/request-code.test.ts` → `Error: Hook timed out in 60000ms` en `beforeAll(prepareDbs)` (línea 10). Los 83 casos quedan saltados.
- **Cuántas veces:** 2 de 3 corridas de `npm test`; 0 de 1 con `--maxWorkers=4`; 0 de 1 con el archivo solo. La evidencia es la tabla de arriba (no guardé archivos).
- **Causa que sospecho (no probada):** `prepareDbs` crea **3** bases PGlite seguidas dentro de un solo `beforeAll`; con la suite en paralelo cada una tarda mucho (L-059) y entre las tres pasan de 60 s. Mi `request-access-code-handler.test.ts` suma 2 bases a esa carga, así que pudo contribuir.

**Opciones para el Manager** (no toqué ni la configuración ni el archivo del tester):
| Opción | Quién | Costo |
|---|---|---|
| A (recomendada): repartir las 3 bases en `beforeAll` separados, cada uno con su límite de 60 s, o usar menos bases | Tester | Una ronda corta. Ataca la causa sospechada sin tocar la configuración |
| B: limitar los procesos en paralelo en `vitest.config.mts` | Manager | Cambio de configuración (cadena de entrega). Solo lo probé 1 vez, con 4 |
| C: subir `hookTimeout` | Manager | Tarda más en notarse un cuelgue de verdad |
| D: aceptar el verde con la CI | Usuario | El portátil seguiría fallando a ratos |

## Lecciones propuestas
- Un `beforeAll` que crea varias bases PGlite suma sus arranques contra un solo `hookTimeout`: una base por hook. — Es lo que sugiere este fallo; confirmarlo antes de registrarla.

## Notas para el Manager
- Este reporte queda sin commit. No subí la rama.

## Autorrevisión
**Rondas:** 1 · **Ronda 1:** 0 ❌ del código (el exceso de complejidad se corrigió antes del commit `feat`) · **Líneas en la carpeta del código:** 115 agregadas y 16 quitadas, sin pruebas (estimación del plan: ~130; límite 200)

| # | Punto | Resultado | Evidencia |
|---|---|---|---|
| 1 | TDD visible | ✅ | `git log 41385e9..HEAD`: `6343e53` test(P-3) → `681284e` feat(P-3) |
| 2 | Rojo leído | ✅ | "Razón del rojo" |
| 3 | Verde fresco | ✅ con una salvedad | Vitest corre el código fuente actual. En la E2E, la configuración permite reutilizar un servidor ya abierto; no abrí ninguno, pero no comprobé si Playwright reutilizó uno |
| 4 | Ninguna prueba ablandada | ✅ | El `feat` no cambió ningún archivo de prueba |
| 5 | Sin `only`, `skip` ni comentadas | ✅ | Búsqueda en `web/src`: 0 resultados |
| 6 | Alcance | ✅ | `git diff --numstat 41385e9..HEAD`: archivos de P-3 más los dos de "Desviaciones". Sin límites de envío ni `access_code_requests` (P-5) |
| 7 | Configuración sin tocar | ✅ | El mismo diff: ningún archivo de configuración |
| 8 | Interfaces exactas | ✅ | `parseEmail`, `isAuthorizedEmail`, `buildAccessCodeEmail`, `requestAccessCodeHandler`, `jsonResponse` y `readJsonBody` como en §5.1; códigos y cuerpos de §5.4 y textos de §6.3, exigidos por las pruebas |
| 9 | Caracteres especiales | ✅ | Sin escapes `\u` en `web/src`; las expresiones regulares no usan la bandera `i` |
| 10 | Pantalla (filas 1 a 7) | ✅ | No aplica: el lote no toca pantallas |
| 11 | Refactor acotado | ✅ | No aplica: sin commit de refactor |
| 12 | Sin depuración ni código muerto | ✅ | Búsqueda de `console.`, `debugger`, `TODO`, `FIXME`: 0; lint limpio. El manejador todavía no tiene ruta (P-4) |
| 13 | Tamaño | ✅ | handler 62 + `email.ts` 19 + `json.ts` 15 + `access-code-email.ts` 8 + `email-sender.ts` 5 + `texts.ts` 5 + `create-link-handler.ts` 1 = 115 |
| 14 | Prueba del saboteador (por razonamiento) | ✅ | Sin `voidAccessCode` falla "TC-104 — falla el envío al autorizado"; sin `isOwner` fallan los TC-060 y TC-064; sin la revisión de configuración falla "answers 500 and saves nothing" |
| 15 | Prueba del usuario | ✅ | "Explicación para el usuario" |

STATUS: BLOCKED — P-3 está construido y con commit, pero `npm test` no cierra estable en verde: en 2 de 3 corridas el `beforeAll` de `request-code.test.ts` (tester) pasó de 60 s. Necesito que el Manager elija una de las opciones de "Fallo sin explicar" (recomiendo la A, con el tester).

# Lote 3 - tiempo
**Fecha:** 2026-12-10 · **Rama:** feature/VS-002-entrar-con-codigo · **Decisión del usuario:** opción A

## Qué se hizo
- Commit `2c47a32` `refactor(P-3)`, con un solo archivo: `web/src/server/auth/request-access-code-handler.test.ts` (4 líneas agregadas). Sus 2 bases de pruebas se crean ahora en 2 `beforeAll` separados, una por hook.
- Sin límites propios, sin tocar `vitest.config.mts` y sin cambiar ninguna aserción. El código de la app no cambió.

**En sencillo:** cada preparación tiene su propio tope de 60 s. Antes las dos bases compartían uno; ahora cada una tiene el suyo.

## Estado de las pruebas
- `npx vitest run src/server/auth/request-access-code-handler.test.ts`: **5/5** (26,5 s).
- `npm run lint` y `npm run typecheck`: **ok**. En ese momento los dos archivos del tester (`request-code.test.ts` y `request-code-cases.ts`) tenían cambios suyos sin commit, así que la revisión también los incluyó en ese estado.
- `npm test` completo: **no lo corrí**, por indicación del Manager. Sigue **sin comprobar** que el corte por tiempo quedó resuelto: lo verifica el Manager cuando el tester termine.

## Autorrevisión (solo este cambio)
- Alcance: `git log --stat -1` muestra 1 archivo. Los cambios del tester y este reporte quedan fuera del commit.
- Prueba no ablandada: el diff solo agrega el cierre de un hook, la apertura del otro y un comentario.

STATUS: DONE

# Lote 4 — VS-002
**Fecha:** 2026-12-10 · **Rama:** feature/VS-002-entrar-con-codigo

## Pasos construidos
| Paso | Commits (test → feat → refactor) | Casos de prueba cubiertos | Razón del rojo |
|---|---|---|---|
| P-4 | `b589bb8` test(P-4) → `0f39e59` feat(P-4) → sin refactor | TC-058 (parte de P-4), TC-067, TC-075 (sin el 429, que es de P-5), TC-105. Estados 2, 3, 4, 8 y 9 en parte. TC-076 lo corre el Manager | Ver abajo |

**Razón del rojo, prueba del coder** (`email-sender.test.ts`, con esqueletos vacíos sin commit): **8 de 8** en rojo.
- La carpeta no se creaba (`ENOENT … scandir`).
- `send` no se llamaba (`expected [] to strictly equal [ [ … ] ]`).
- El error de Resend y la falta de configuración no rechazaban (`promise resolved "undefined" instead of rejecting`).
- Con carpeta no había archivo (`length of 1 but got +0`) y con clave no se creaba el cliente (`expected [] to deeply equal [ 're_test' ]`).

**Razón del rojo de la E2E del tester (L-041):** corrida después del commit `test` y **antes** de crear `route.ts`: **35 en rojo y 11 en verde** (46).
- La ruta no existía: `POST /api/login/code responde 200 … Expected: 200, Received: 404`.
- El botón no hacía nada: `Enviar saca POST /api/login/code … Expected: 1, Received: 0`. En el estado 3 simulado no aparecían `email-error` ni el foco en "Correo".
- Leí la razón en esos ejemplos, no una por una en los 35.

## Explicación para el usuario
### P-4 — El código llega al Gmail
Ahora **Enviar código** sí funciona.

1. La pantalla (`web/src/ui/LoginScreen.tsx`) manda el correo escrito al servidor y muestra "Enviando…". Mientras espera, otro clic u otro Enter no mandan nada.
2. La **ruta** `web/src/app/api/login/code/route.ts` es la puerta del servidor: recibe el pedido y se lo entrega a la lógica del lote 3.
3. `web/src/server/email/email-sender.ts` es el "cartero". En Vercel usa **Resend**; si Resend no responde en 10 segundos, se corta y la pantalla avisa del error.
4. En las pruebas el cartero es otro: en vez de enviar, guarda cada correo como un archivo en una carpeta. Así se prueba todo sin gastar correos reales.
5. Si todo sale bien, la pantalla muestra el mensaje "Si el correo está autorizado…" (el aviso nuevo, con un sobre). El campo para escribir el código llega en P-6.

## Estado de las pruebas
| Prueba | Antes | Después (cierre, sobre `0f39e59`) |
|---|---|---|
| `npm run lint` · `npm run typecheck` | — | ok · ok |
| `npm test` | 416/416 (21 archivos) | **424/424** (22 archivos; +8 de `email-sender.test.ts`) |
| `npx playwright test request-code.spec.ts login.spec.ts` | 11 en verde, 35 en rojo | **46/46** |
| `npx playwright test shorten-form.spec.ts` (afectada) | no la corrí antes | **14/14** |

- Las E2E del cierre se corrieron en un solo comando: **60/60**.
- Además corrí `npm run build`: compila sin avisos y lista `/api/login/code` como ruta dinámica.
- No corrí las capturas. No dejé servidores abiertos por mi cuenta (el de las E2E lo abre y lo cierra Playwright).

**Un fallo intermedio, ya corregido antes del commit `feat`:** la primera corrida en verde dio 57/60. Los 3 de "correo autorizado" por pantalla se quedaban esperando en `response.json()` (30 s). La pantalla, con 200, no leía el cuerpo de la respuesta. Ahora lo lee siempre; un solo intento y 60/60.

## Variables de entorno nuevas
Agregadas **sin valor** a `web/.env.example`:
- `AUTHORIZED_EMAIL`: el único correo que recibe códigos.
- `RESEND_API_KEY`: clave de Resend, solo envío.
- `AUTH_HASH_SECRET`: secreto de las huellas.
- `EMAIL_OUTBOX_DIR`: solo pruebas; **nunca en Vercel**.

No leí ni edité `web/.env.local`.

## Desviaciones del plan
- En `route.ts`, en vez de `getEmailSender(process.env)` paso las dos variables por su nombre (`EMAIL_OUTBOX_DIR`, `RESEND_API_KEY`). `npm run typecheck` rechaza la forma literal (`TS2559: Type 'ProcessEnv' has no properties in common…`). La firma de `getEmailSender` es la de §5.1, y el comportamiento es el mismo. Requiere tu visto bueno.

## Fallo sin explicar
Ninguno.

## Lecciones propuestas
- En el navegador, leer siempre el cuerpo de un `fetch`, también cuando solo importa el código: si no, Playwright se queda esperando en `response.json()`. — Costó una corrida.
- `npm run lint` también revisa `web/playwright-report/`: después de una E2E en rojo falla con cientos de errores ajenos al código. Una corrida con `--reporter=dot` no reescribe ese reporte. — Conviene ignorar la carpeta en ESLint (configuración: Manager).

## Notas para el Manager
- **Pendiente tuyo:** subir la rama, la entrega real desde la previsualización, TC-076, `evidence/lote-4/` y las capturas.
- Si en la previsualización sale "No se pudo enviar el código", la app no registra la causa: revisar el panel de Resend y las variables de Vercel.
- El botón con la rueda de "enviando" quedó repetido en `ShortenForm.tsx` y `LoginScreen.tsx`. No lo moví porque P-4 no toca `ShortenForm`. P-6 y P-8 agregan "Entrar": conviene decidir ahí si se vuelve un componente.
- Observación que **no probé**: si se pulsa Enter antes de que cargue el JavaScript, el navegador envía el formulario por su cuenta y el correo queda en la dirección (`/login?email=…`). Viene de P-1 y el plan no lo cubre.
- Este reporte queda sin commit.

## Autorrevisión
**Rondas:** 2 · **Ronda 1:** 0 ❌ (los errores de tipos y el 57/60 se corrigieron antes del commit `feat`) · **Ronda 2:** 0 ❌ · **Líneas en la carpeta del código:** 166 agregadas y 20 quitadas, sin pruebas (estimación del plan: ~165; límite 200)

| # | Punto | Resultado | Evidencia |
|---|---|---|---|
| 1 | TDD visible | ✅ | `git log 3d46570..HEAD`: `b589bb8` test(P-4) → `0f39e59` feat(P-4); la pantalla usa el `test(acceptance)` `3d46570` |
| 2 | Rojo leído | ✅ | "Razón del rojo" |
| 3 | Verde fresco | ✅ | Cierre sobre `0f39e59` con la carpeta limpia; `reuseExistingServer: false` |
| 4 | Ninguna prueba ablandada | ✅ | `0f39e59` no toca ningún archivo de prueba |
| 5 | Sin `only`, `skip` ni comentadas | ✅ | Búsqueda en `web/src`: 0 resultados |
| 6 | Alcance | ✅ | `git diff --numstat 3d46570..HEAD`: 8 archivos, todos de P-4. Sin límites de envío (P-5) ni paso 2 completo (P-6) |
| 7 | Configuración sin tocar | ✅ | El mismo diff: solo `.env.example`, que lo pide el plan |
| 8 | Interfaces exactas | ✅ | `createResendSender`, `createOutboxSender`, `getEmailSender`, identificadores de §5.9 y textos de §6.1, exigidos por las pruebas. Única salvedad en "Desviaciones" |
| 9 | Caracteres especiales | ✅ | "…" es el carácter real (la prueba lo compara con U+2026); sin escapes `\u` en `web/src` |
| 10 | Pantalla (filas 1 a 7) | ✅ | Orden, textos, estados, colores y anchos (1366 y 320, claro y oscuro) los miden las E2E; `.alert-info` usa solo tokens; el icono es `aria-hidden` y el aviso lleva texto. La revisión visual con capturas está pendiente |
| 11 | Refactor acotado | ✅ | No aplica: sin commit de refactor |
| 12 | Sin depuración ni código muerto | ✅ | Búsqueda de `console.`, `debugger`, `TODO`, `FIXME`: 0; lint limpio |
| 13 | Tamaño | ✅ | `LoginScreen.tsx` 80 + `email-sender.ts` 40 + `route.ts` 22 + `Alert.tsx` 17 + `texts.ts` 5 + `styles.css` 2 = 166 |
| 14 | Prueba del saboteador (por razonamiento) | ✅ | Sin `if (error) throw` falla "rejects when the email is refused by Resend"; sin el `signal`, "cuts the request after 10 seconds"; sin `if (sending) return`, el "estado 2"; sin `onRequested()`, TC-058; sin leer el cuerpo, TC-058 por pantalla. **Sin prueba:** el `catch` de `route.ts` (falta `DATABASE_URL`) |
| 15 | Prueba del usuario | ✅ | "Explicación para el usuario" |

STATUS: DONE

# Lote 5 — VS-002
**Fecha:** 2026-12-10 · **Rama:** feature/VS-002-entrar-con-codigo

## Pasos construidos
| Paso | Commits (test → feat → refactor) | Casos de prueba cubiertos | Razón del rojo |
|---|---|---|---|
| P-5 | `b3e2cf2` (tester) y `69a56bd` → `a29ee04` · sin refactor | TC-065 (límite), TC-069 a TC-072, TC-075 (429), TC-102, TC-103, TC-108 | Prueba propia: primero `Cannot find module './code-request-limits'`; con funciones vacías, 5 de 11 en rojo (`expected null to be 'CODE_REQUEST_TOO_SOON'`, `'HOURLY_CODE_LIMIT'`, `'DAILY_CODE_LIMIT'` ×2 y `expected []` al registrar). E2E con la migración ya aplicada y la app sin límite: `Expected: 429 · Received: 200` (TC-072 y TC-075) y `code-wait-alert` no existe |

Los 6 casos propios que pasaban en el rojo son los que esperan `null` (justo fuera de cada límite).

## Explicación para el usuario
### P-5 — Límite de envíos
Cada vez que la app acepta un pedido de código, anota la hora en una tabla nueva (`access_code_requests`). Antes de atender el siguiente, cuenta esas anotaciones: máximo 20 en el día (contado en hora UTC, que empieza a las 19:00 de Colombia), 10 en los últimos 60 minutos y 1 en los últimos 60 segundos. Si se llegó al máximo, no genera ni envía nada y la pantalla muestra un aviso amarillo. El conteo es uno solo para cualquier correo, así nadie descubre cuál es el autorizado. Los correos mal escritos y los envíos que fallan no se anotan. Archivos principales: `code-request-limits.ts` (la regla), `request-access-code-handler.ts` (cuándo se aplica) y `LoginScreen.tsx` (el aviso).

## Estado de las pruebas
- Cierre del lote, sobre el código final: `npm run lint` ok · `npm run typecheck` ok · `npm test` 459/459 en 24 archivos (unitarias e integración juntas; 11 son nuevas, de `code-request-limits.test.ts`) · `npx playwright test tests/acceptance/e2e/request-code.spec.ts tests/acceptance/e2e/login.spec.ts` 75/75.
- No corrí las capturas (las corre el Manager).
- Migración `0002_create_access_code_requests` aplicada a la base `dev` con `npm run db:migrate`.
- Servidores: solo los que levanta Playwright, que los cierra al terminar. No lo comprobé con una consulta del puerto 3000.

## Líneas de código de la app
105 agregadas y 17 quitadas (`git diff --shortstat 69a56bd~1..HEAD -- src public ":(exclude)src/**/*.test.ts"`); estimación del plan ~95. `styles.css` no cambió: `.alert-warning` ya existía.

## Variables de entorno nuevas
- Ninguna.

## Desviaciones del plan
- Ninguna. Para saber: en el manejador, el límite, el envío y el registro quedaron en una función aparte (`acceptCodeRequest`), porque la regla de complejidad (máximo 10) marcaba 11. El comportamiento y las interfaces públicas son los del plan.
- Como dice R-12, no hay prueba de qué aviso manda cuando se cumplen dos límites a la vez; el código sigue el orden de §5.3 (día, hora, minuto).

## Fallo sin explicar
Ninguno. El `beforeEach` lento de TC-072 que vio el tester no apareció en la corrida de cierre (75/75).

## Lecciones propuestas
- Después de un Edit cuyo texto nuevo termina en espacio, revisar la unión — el espacio se perdió y quedó `returnresponse`; lo atrapó `npm run typecheck` (`npm test` pasó igual, porque ninguna unitaria carga la pantalla).

## Autorrevisión
**Rondas:** 1 · **Ronda 1:** 0 ❌ (sin correcciones, así que el cierre corrido es el del código final) · **Líneas en la carpeta del código:** 105 (estimación del plan: ~95)

| # | Punto | Resultado | Evidencia |
|---|---|---|---|
| 1 | TDD visible | ✅ | `git log`: `b3e2cf2` test(acceptance) → `69a56bd` test(P-5) → `a29ee04` feat(P-5) |
| 2 | Rojo leído | ✅ | Aserciones copiadas en "Razón del rojo" |
| 3 | Verde fresco | ✅ | `npm test` y E2E corridos después de la última edición; Playwright levanta su propio servidor (`reuseExistingServer: false`) |
| 4 | Ninguna prueba ablandada | ✅ | `a29ee04` no toca archivos de prueba; `web/tests/acceptance/` sin cambios míos |
| 5 | Sin `only`, `skip` ni comentadas | ✅ | Búsqueda en `web/src`: 0 resultados |
| 6 | Alcance | ✅ | `git diff --stat 69a56bd~1..HEAD`: 9 archivos, todos de P-5 (esquema, migración, límites y su prueba, manejador, pantalla, textos) |
| 7 | Configuración sin tocar | ✅ | El mismo diff: de `drizzle/`, solo la migración generada |
| 8 | Interfaces exactas | ✅ | `checkCodeRequestLimits`, `recordCodeRequest`, columnas e índice de §5.5, identificadores de §5.9 y textos de §6.1 |
| 9 | Caracteres especiales | ✅ | Los tres avisos no llevan "…" ni "·"; sin escapes ni expresiones regulares nuevas |
| 10 | Pantalla (filas 1 a 7) | ✅ | Estados 5, 6 y 7: orden, textos, `role="status"`, icono `aria-hidden`, colores y anchos (1366 y 320, claro y oscuro) los miden las E2E; sin estilos nuevos. La forma del icono la revisa el designer en las capturas |
| 11 | Refactor acotado | ✅ | No aplica: sin commit de refactor |
| 12 | Sin depuración ni código muerto | ✅ | Búsqueda de `console.`, `debugger`, `TODO`, `FIXME`: 0; lint limpio |
| 13 | Tamaño | ✅ | 105 líneas, bajo el límite de ~200 |
| 14 | Prueba del saboteador (por razonamiento) | ✅ | Sin `if (limit) return`, TC-069 "a los 59 s" y TC-072; sin la llamada a `recordCodeRequest` en el manejador, TC-065 "los inválidos no se registran"; sin la línea del día, "20 are in the UTC day"; sin la línea 429 de la pantalla, TC-072 estado 5 |
| 15 | Prueba del usuario | ✅ | "Explicación para el usuario" |

STATUS: DONE

# Lote 6 — VS-002
**Fecha:** 2026-12-11 · **Rama:** feature/VS-002-entrar-con-codigo

## Pasos construidos
| Paso | Commits (test → feat → refactor) | Casos de prueba cubiertos | Razón del rojo |
|---|---|---|---|
| P-6 | `93b71b5` (test(acceptance), del tester) → `4ed28c5` → `6495f0d` | TC-058 (completo), TC-061; F-003 estados 9, 10 y 11; F-004 estado 1 | Antes de editar, 22 de 22 en rojo. Las que alcancé a leer (la salida salió recortada) fallan en `existe el correo escrito (plan §5.9)`: `sent-to-email-value`, esperaba 1, recibió 0 |

Sin prueba E2E ni unitaria propia: las del tester cubren el paso.

## Explicación para el usuario
### P-6 — Pantalla para escribir el código
Después de pedir el código, la pantalla muestra el mensaje neutro y una tarjeta con el correo al que se pidió, el campo "Código de acceso" (con el cursor ya puesto) y el botón **Entrar**. El correo que se muestra es el que devuelve el servidor, sin los espacios sobrantes. Si usted se equivocó de correo, **Cambiar correo** lo devuelve al paso 1 con lo que había escrito, sin pedir nada al servidor, y el código escrito se descarta. **Entrar** todavía no hace nada: eso llega en P-8. Archivos principales: `web/src/ui/SentToEmail.tsx` (el correo y su botón), `web/src/ui/LoginScreen.tsx` (los dos pasos), `texts.ts` y `styles.css`.

## Estado de las pruebas
- Cierre del lote (sobre `6495f0d`): `npm run lint` ok · `npm run typecheck` ok · `npx vitest run` 459/459 · `npx playwright test tests/acceptance/e2e/request-code.spec.ts tests/acceptance/e2e/login.spec.ts tests/acceptance/e2e/shorten-form.spec.ts` 111/111.
- No corridas: capturas (las corre el Manager) y suite E2E completa (la corre la CI).
- **Líneas de la app:** `git diff --shortstat 93b71b5..HEAD -- src public/styles.css`: 4 archivos, 100 agregadas, 15 quitadas.

## Variables de entorno nuevas
- Ninguna.

## Desviaciones del plan
- Ninguna.
- **Aviso:** la línea `setSelectionRange` (cursor al final, plan §3 P-6) no la protege ninguna prueba en Chromium: la quité por un momento y los 3 casos de "cursor al final" siguieron pasando, porque este navegador ya deja el cursor ahí. La dejé porque el plan la pide, y quedó restaurada antes del cierre. No probé otros navegadores.

## Fallo sin explicar
- **Qué:** `TC-058 — estado 11: Cambiar correo no anula el código pendiente ni envía otro` falló 1 vez en `mensaje neutro (plan §6.1)`: `code-requested-alert` no apareció en 5 s y la pantalla seguía en "Enviando…".
- **Comando:** `npx playwright test tests/acceptance/e2e/request-code.spec.ts -g "estado 11"`, durante la prueba del saboteador (código con el cambio temporal del cursor, que no toca el envío).
- **Cuántas:** falló 1 de 4 corridas en verde de esa prueba (el grupo P-6, las dos del estado 11 y el cierre).
- **Causa que sospecho (sin comprobar):** era la primera petición real de un servidor recién arrancado (las 4 anteriores son simuladas), y compilar la ruta más despertar la base `dev` pasó de los 5 s. El intento de investigación fue repetir el mismo comando con el código restaurado: 5/5.
- **Evidencia:** solo esta transcripción. No copié `error-context.md` ni el `trace.zip` al repositorio porque pueden llevar el correo autorizado real, y la corrida del cierre ya los limpió.

## Lecciones propuestas
- En Chromium, un campo con valor que recibe el foco al aparecer ya deja el cursor al final: una prueba de "cursor al final" en ese caso no distingue si la app lo puso — conviene saberlo al hacer la mutación o la revisión.

## Autorrevisión
**Rondas:** 2 · **Ronda 1:** 1 ❌ (punto 15: `typed` y `sentTo` repetidos como parámetros que tapaban las variables de fuera) → `6495f0d` · **Ronda 2:** 0 ❌ · **Líneas en la carpeta del código:** 100 agregadas (estimación del plan: ~140)

| # | Punto | Resultado | Evidencia |
|---|---|---|---|
| 1 | TDD visible | ✅ | `git log`: `93b71b5` test(acceptance) → `4ed28c5` feat(P-6) → `6495f0d` refactor(P-6) |
| 2 | Rojo leído | ✅ | 22 fallidas en `.last-run.json`; aserción en "Razón del rojo" |
| 3 | Verde fresco | ✅ | Cierre corrido después del último commit; Playwright levanta su propio servidor (`reuseExistingServer: false`) |
| 4 | Ninguna prueba ablandada | ✅ | `git diff --stat 93b71b5..HEAD -- tests`: vacío |
| 5 | Sin `only`, `skip` ni comentadas | ✅ | Búsqueda en `web/src`: 0 resultados |
| 6 | Alcance | ✅ | 4 archivos, los de P-6 en §3: `SentToEmail.tsx`, `LoginScreen.tsx`, `texts.ts`, `styles.css` |
| 7 | Configuración sin tocar | ✅ | Diff de `.github`, `eslint.config.mjs`, `playwright.config.ts` y `package.json`: vacío |
| 8 | Interfaces exactas | ✅ | Identificadores y atributos de §5.9 y textos de §6.2, afirmados por las E2E |
| 9 | Caracteres especiales | ✅ | Los 4 textos nuevos no llevan "…" ni "·"; sin escapes ni expresiones regulares nuevas |
| 10 | Pantalla (filas 1 a 7) | ✅ | Orden, textos y estados (E2E); CSS nuevo con tokens (aparte de `0` y `none`); 44 px, etiquetas y foco; 1366, 640, 639 y 320 px, claro y oscuro. El ancho 1024 y la vista final quedan para las capturas |
| 11 | Refactor acotado | ✅ | `6495f0d` solo toca `LoginScreen.tsx`, en código de P-6 |
| 12 | Sin depuración ni código muerto | ✅ | Búsqueda de `console.`, `debugger`, `TODO`: 0; lint limpio |
| 13 | Tamaño | ✅ | 100 líneas, bajo la estimación y el límite de ~200 |
| 14 | Prueba del saboteador (por razonamiento, salvo el cursor) | ✅ | Sin `<SentToEmail>`, "el correo que se muestra es el de la respuesta 200"; sin `preventDefault`, "Entrar no recarga"; sin `onChangeEmail`, "estado 11, Cambiar correo"; excepción comprobada: `setSelectionRange` (ver "Desviaciones del plan") |
| 15 | Prueba del usuario | ✅ | "Explicación para el usuario"; nombres claros tras `6495f0d` |

STATUS: DONE

# Lote 7 — VS-002
**Fecha:** 2026-12-11 · **Rama:** feature/VS-002-entrar-con-codigo

## Pasos construidos
| Paso | Commits (test → feat → refactor) | Casos de prueba cubiertos | Razón del rojo |
|---|---|---|---|
| P-7 | `978a628` → `2194da9` → `c7b9a96` (tester: `3348756`) | TC-082 a TC-087, TC-094, TC-099, TC-100 (respuestas de la ruta), TC-068, TC-107 | Ver abajo |

**Razón de cada rojo:**
- **Mis pruebas, primera corrida:** `Cannot find module './verify-access-code'` y `'./session-cookie'`.
- **Mis pruebas, con esqueletos vacíos (28 de 28 en rojo):** `expected { kind: 'locked' } to strictly equal { kind: 'invalidCode' }` (e `invalidFormat`), `expected 'locked' to be 'signedIn'`, `expected [ 'locked', 'locked' ] to strictly equal [ 'invalidCode', 'signedIn' ]` y `expected '' to be 'shortapp_session…'`. Los esqueletos no van en el commit `test`.
- **E2E del tester, después del commit `test` y antes de crear `route.ts` (L-041), 4 de 4:** `POST /api/login/verify responde 200` (o `400`), `Received: 404`. La ruta no existía; la preparación (pedir el código y leerlo de la carpeta de correos) sí pasaba.
- **Integración del tester:** `Cannot find package '@/server/auth/verify-access-code-handler'`, 0 pruebas cargadas. La comprobé **después** del `feat`, parado en `3348756` con `git switch --detach`, y volví a la rama.

## Explicación para el usuario
### P-7 — Validar el código e iniciar sesión
Cuando llega un código, el servidor primero mira que sean 6 números (perdona espacios y tabuladores al principio y al final). Luego busca el código pendiente y lo marca como usado en una sola instrucción a la base, así que aunque llegue dos veces al mismo tiempo, solo una abre sesión. Si sirve, crea una sesión de 7 días y le entrega al navegador una **cookie**: un dato que el navegador guarda y devuelve solo en cada visita, y que el JavaScript de la página no puede leer. Si el código está mal, usado, anulado o vencido, responde que no es válido y no guarda nada. **La pantalla todavía no cambia:** el botón **Entrar** se conecta en P-8, y el bloqueo por 5 intentos llega en P-9. Archivos principales, en `web/src/server/auth/`: `verify-access-code.ts` (la regla), `session-cookie.ts` (arma y lee la cookie) y `verify-access-code-handler.ts` (las respuestas); más `web/src/app/api/login/verify/route.ts` (la dirección nueva).

## Estado de las pruebas
- Cierre del lote (sobre `c7b9a96`): `npm run lint` ok · `npm run typecheck` ok, sin errores · `npx vitest run` 558/558 (27 archivos) · `npx playwright test tests/acceptance/e2e/verify-code.spec.ts tests/acceptance/e2e/request-code.spec.ts` 85/85 (4 de `verify-code` y 81 de `request-code`).
- De esas, la integración del tester (`npx vitest run tests/acceptance/integration/verify-code.test.ts`): 71/71.
- No corrida: la suite E2E completa (la corre la CI). No hay capturas en este lote.
- **Líneas de la app:** `git diff --shortstat 3348756..HEAD -- src public/styles.css ":(exclude)*.test.ts"`: 6 archivos, 112 agregadas, 2 quitadas.

## Variables de entorno nuevas
- Ninguna.

## Desviaciones del plan
Para aprobación del Manager:
1. **Dos archivos fuera del mapa de P-7, solo con la palabra `export`:** `email.ts` (`OUTER_BLANKS`) y `request-access-code-handler.ts` (`MIN_SECRET_LENGTH`). Así la limpieza de espacios y el largo mínimo del secreto no quedan copiados en dos sitios. Su comportamiento no cambia.
2. **El resultado de `verifyAccessCode` todavía no incluye `{ kind: "locked" }`** (§5.1): nada lo produce hasta P-9, que lo agrega junto con el 429.

## Fallo sin explicar
Ninguno.

## Notas para el Manager
- **`npm run lint` falla si queda el reporte de una E2E en rojo:** ESLint revisa `web/playwright-report/` (archivos minificados del visor de trazas) y da cientos de avisos. Pasó una vez, después de mi rojo de la E2E; tras la corrida en verde, `lint` quedó limpio. No toqué `eslint.config.mjs`; se arreglaría agregando `playwright-report/**` a lo que ignora.
- La condición de "código pendiente" (sin usar, sin anular y sin vencer) está escrita en `access-code.ts` y ahora también en `verify-access-code.ts`, como la deletrea §5.1. No la uní para no cambiar código de P-2.
- La prueba del mismo código dos veces a la vez (`Promise.all`) corre sobre PGlite, que atiende en serie: prueba la regla, no la carrera real.

## Lecciones propuestas
- Las carpetas generadas por las pruebas se excluyen también en ESLint, no solo en git — si no, un rojo de E2E deja `lint` en rojo por archivos ajenos al código.

## Autorrevisión
**Rondas:** 2 · **Ronda 1:** 1 ❌ (punto 6, depende del Manager); además, el `refactor` `c7b9a96` quitó una repetición en mi prueba · **Ronda 2:** 1 ❌ (punto 6) · **Líneas en la carpeta del código:** 112 agregadas (estimación del plan: ~145)

| # | Punto | Resultado | Evidencia |
|---|---|---|---|
| 1 | TDD visible | ✅ | `git log`: `3348756` test(acceptance) → `978a628` test(P-7) → `2194da9` feat(P-7) → `c7b9a96` refactor(P-7) |
| 2 | Rojo leído | ✅ | "Razón de cada rojo"; la integración del tester se comprobó después, en el commit anterior al código |
| 3 | Verde fresco | ✅ | Cierre corrido después de `c7b9a96`; Playwright levanta su propio servidor |
| 4 | Ninguna prueba ablandada | ✅ | `git diff --stat 978a628..2194da9 -- "*.test.ts" tests`: vacío. El `refactor` mueve las mismas dos aserciones a una función |
| 5 | Sin `only`, `skip` ni comentadas | ✅ | Búsqueda en `web/src`: 0 resultados |
| 6 | Alcance | ❌ | 2 archivos fuera del mapa de P-7 (desviación 1) |
| 7 | Configuración sin tocar | ✅ | `git diff --stat 3348756..HEAD`: solo archivos de `web/src` |
| 8 | Interfaces exactas | ✅ | Nombres, parámetros, cuerpos y cookie de §5.1 y §5.4, afirmados por las pruebas del tester; salvo `locked`, que es de P-9 (desviación 2) |
| 9 | Caracteres especiales | ✅ | `\t` quedó como escape (búsqueda de tabuladores reales: 0); expresiones sin la bandera `i`; tras editar `email.ts` se había perdido un espacio y se corrigió antes del commit (L-082) |
| 10 | Pantalla | ✅ | No aplica: P-7 no tiene pantalla |
| 11 | Refactor acotado | ✅ | `c7b9a96` solo toca `verify-access-code.test.ts`, creado en este paso |
| 12 | Sin depuración ni código muerto | ✅ | Búsqueda de `console.`, `debugger`, `TODO`: 0; lint limpio. `readSessionToken` la pide el plan en P-7 y la usa la app desde P-8 |
| 13 | Tamaño | ✅ | 112 líneas, bajo la estimación y el límite de ~200 |
| 14 | Prueba del saboteador (por razonamiento, no ejecutada) | ✅ | Sin `isNull(usedAt)`: "a used code is invalid" y "the same code sent twice at once". Sin `createSession`: "TC-082: … opens one session". Sin `Set-Cookie`: E2E "TC-100 — sesión abierta" |
| 15 | Prueba del usuario | ✅ | "Explicación para el usuario" |

STATUS: DONE

# Lote 8 — VS-002
**Fecha:** 2026-12-11 · **Rama:** feature/VS-002-entrar-con-codigo

## Pasos construidos
| Paso | Commits (test → feat → refactor) | Casos de prueba cubiertos | Razón del rojo |
|---|---|---|---|
| P-8 | `5ff0509` test(acceptance) → `ac757d4` test(P-8) → `e532a2a` feat(P-8) → `0bbf43a` refactor(P-8) | TC-077 a TC-081, TC-091 (código no válido y forma), TC-092, TC-093, TC-096 a TC-098, TC-100, TC-106; estados 2, 3, 4, 5, 7 y 8 de F-004; DT-005 y DT-015 | Ver abajo |

### Razón de cada rojo (mis pruebas: 16 en rojo de 244 en `src`)
| Prueba | Aserción que falló |
|---|---|
| `findValidSession` (con un esqueleto que devolvía `false`) | `expected false to be true` en la sesión que vence 1 ms después |
| `create-link-handler.test.ts` (12) | Con la cookie respondía 401 en lugar de 400 o 201; sin sesión traía `WWW-Authenticate`; con la tabla `sessions` borrada daba 401 en lugar de 500 |
| `proxy.test.ts` (base caída) | `expected 401 to be 307` |
| DT-005, las dos rutas | La ruta lanzaba `DATABASE_URL_MISSING` en lugar de responder 500 |

- **DT-015 pasa antes del código** (el comportamiento ya existía). Para comprobar que vigila, quité un momento el filtro de forma y el `target` de `onConflictDoNothing`: 5 pruebas dieron `expected 500 to be 404` y 1 dio `['fulfilled','fulfilled']` en lugar de `['fulfilled','rejected']`. Devolví las dos líneas antes del commit.
- **E2E del tester antes de tocar `proxy.ts` (L-041):** `session-access.spec.ts` contra `ac757d4`. `/admin` respondía 401 con la página "Acceso restringido" (TC-077 y TC-078: `Expected 307, Received 401`; `h1` "Acceso restringido" en lugar de "Entrar al panel"). En el estado 7, **Entrar** no hacía nada (no aparecía el aviso). TC-097 pasa antes del código, como dice el plan (1 de 1 corrida sola). La salida de la corrida completa se recortó: no tengo su cifra exacta de rojos.

## Explicación para el usuario
### P-8 — El panel se abre con la sesión
Ahora el panel ya no pide usuario y clave. Antes de mostrarlo, la app mira la cookie del navegador y busca en la base una sesión con esa huella que no haya vencido (`findValidSession`, en `server/auth/session.ts`). Si no la encuentra, o si no puede preguntar a la base, le lleva a "Entrar al panel" (`proxy.ts`); crear un enlace sin sesión responde "no autorizado". El botón **Entrar** ya envía el código: si sirve, abre el panel; si no, muestra el mensaje que corresponde (`ui/LoginScreen.tsx`). Los enlaces cortos siguen abriendo para cualquiera, sin sesión. Además, si faltara la conexión a la base, las rutas ahora responden con un mensaje propio en lugar de la página de error genérica (DT-005).

## Estado de las pruebas
- Cierre del lote: revisión estática ok (`npm run lint`: 0 errores, 1 advertencia; `npm run typecheck` ok) · unitarias e integración 593/593 (`npx vitest run`) · E2E del lote y afectadas 200/200 (`npx playwright test` con los 10 archivos del paquete, 5,8 min).
- La advertencia de lint es de `window.location.assign("/admin")` en `LoginScreen.tsx` (`@next/next/no-location-assign-relative-destination`). La dejo porque el plan §5.10 pide esa llamada y el estado 8 del tester la comprueba.
- `lint` falló mientras existía el `web/playwright-report/` de la E2E en rojo; al regenerarlo la corrida verde del cierre, quedó limpio. No toqué `eslint.config.mjs`.
- `admin-access.spec.ts` no se corrió (se retira). Las capturas las corre el Manager. No dejé servidores vivos.

## Variables de entorno nuevas
- Ninguna. Quité `ADMIN_USER` y `ADMIN_KEY` de `web/.env.example`.

## Pendiente del Manager (cierre del lote 8)
- `git rm` de `web/src/server/admin-auth.ts`, `admin-auth.test.ts` y de las E2E `admin-access.spec.ts`, `admin-access-checks.ts` y `admin-access.captures.spec.ts`. En `web/src`, solo su propia prueba importa `admin-auth`.
- Quitar `ADMIN_USER` y `ADMIN_KEY` de `ci.yml`, `web/.env.local` y Vercel Preview; búsqueda de TC-095.

## Desviaciones del plan
1. `SentToEmail.tsx` y `open-short-link-handler.ts` no están en la lista de archivos de P-8, pero el paso los necesita: el primero recibe `busy` para que **Cambiar correo** no responda (§5.10, 6); el segundo ahora exporta `messagePageResponse` para que la ruta muestre la misma página 500 (DT-005).
2. Pruebas mías que el plan no nombra: `proxy.test.ts` (falla cerrado, §5.4), los dos `route.test.ts` (DT-005) y `open-short-link-handler.test.ts` (DT-015).
3. Tamaño: 193 líneas contra ~150 estimadas, bajo el límite de ~200.

## Fallo sin explicar
Ninguno. No vi cortes de conexión con la base en mis corridas.

## Lecciones propuestas
- Correr una E2E con `--reporter=dot` o `line` no regenera `web/playwright-report/`: para limpiar el lint después de un rojo hay que correrla sin esa opción — me costó una corrida de `lint` de más.

## Autorrevisión
**Rondas:** 2 · **Ronda 1:** 1 ❌ (punto 12: import sin usar) → `0bbf43a` · **Ronda 2:** 0 ❌ · **Líneas en la carpeta del código:** 193 agregadas y 81 quitadas (estimación del plan: ~150)

| # | Punto | Resultado | Evidencia |
|---|---|---|---|
| 1 | TDD visible | ✅ | `git log`: `5ff0509` → `ac757d4` → `e532a2a` → `0bbf43a` |
| 2 | Rojo leído | ✅ | "Razón de cada rojo" |
| 3 | Verde fresco | ✅ | Cierre corrido después de `0bbf43a`; Playwright levanta su propio servidor |
| 4 | Ninguna prueba ablandada | ✅ | `git diff --stat ac757d4..e532a2a -- "*.test.ts" tests`: vacío. En `ac757d4`, `create-link-handler.test.ts` pasa a la sesión y exige que no haya `WWW-Authenticate`, como pide el plan |
| 5 | Sin `only`, `skip` ni comentadas | ✅ | Búsqueda en `web/src`: 0 resultados |
| 6 | Alcance | ✅ | `git diff --name-only 59128e2..HEAD`: lo del plan más lo explicado en "Desviaciones" 1 y 2 |
| 7 | Configuración sin tocar | ✅ | Solo `web/.env.example`, que pide el plan |
| 8 | Interfaces exactas | ✅ | `findValidSession`, dependencias de `createLinkHandler`, identificadores y textos de §5.9 y §6.2, afirmados por las pruebas del tester |
| 9 | Caracteres especiales | ✅ | "Entrando…" con U+2026: lo compara el tester con `String.fromCharCode(0x2026)` |
| 10 | Pantalla | ✅ | Estructura y orden como la maqueta (aviso debajo del formulario); textos y estados en `session-access.spec.ts`; sin CSS nuevo; 320, 640, 1024 y 1366 px sin desborde (estado 5). La revisión visual con capturas está pendiente |
| 11 | Refactor acotado | ✅ | `0bbf43a`: una línea de una prueba creada en este paso |
| 12 | Sin depuración ni código muerto | ✅ | Búsqueda de `console.`, `TODO`, `accessDenied`, `adminUser`: 0 fuera de `admin-auth*`, que borra el Manager |
| 13 | Tamaño | ✅ | 193 líneas, bajo ~200 |
| 14 | Prueba del saboteador (por razonamiento, salvo DT-015, que sí ejecuté) | ✅ | Sin `gt(expiresAt)`: "TC-092: at the exact expiry instant". Sin el 401: "TC-079: without a session". Sin la redirección del proxy: `proxy.test.ts`. Sin los `try` de las rutas: los dos DT-005. Sin `window.location.assign`: E2E estado 8. Sin `busy` en **Cambiar correo**: E2E estado 2 |
| 15 | Prueba del usuario | ✅ | "Explicación para el usuario" |

STATUS: DONE

# Lote 9 — VS-002
**Fecha:** 2026-12-11 · **Rama:** feature/VS-002-entrar-con-codigo

## Pasos construidos
| Paso | Commits (test → feat → refactor) | Casos de prueba cubiertos | Razón del rojo |
|---|---|---|---|
| P-9 | `c7cfbee` test(acceptance) → `1539651` test(P-9) → `e4629c4` feat(P-9) → `d6bece3` refactor(P-9) | TC-083, TC-085, TC-087, TC-088, TC-089, TC-090, TC-091 (bloqueo), TC-099, TC-100 (429), TC-101; estado 6 de F-004 | Ver abajo |

P-10 no se tocó. `published-journey.spec.ts` se corrió solo en local, sin `BASE_URL`.

### Rojos vistos antes del código
- **Tester, integración** (`login-lockout.test.ts`): 27 de 27 en rojo. Se veía `sin tabla login_lockout` y `400 INVALID_CODE` donde se espera `429 LOGIN_LOCKED`.
- **Tester, E2E** (`session-access.spec.ts`, 39 pruebas): los 7 esperados (el 5.º equivocado respondía 400 y la pantalla no tenía aviso) y 1 más que no es del lote (ver "Fallo sin explicar").
- **Mía, primer tiempo** (funciones vacías, sin tabla): 6 de 6 con `syntax error` en `delete from`. No vale como rojo.
- **Mía, segundo tiempo** (con tabla y migración, funciones vacías): 6 de 6 por el valor: `expected [] to strictly equal [ { id: 1, failedAttempts: 4 … } ]`, `expected 'counted' to be 'locked'`, `expected false to be true`.

## Explicación para el usuario
### P-9 — Bloqueo tras 5 códigos equivocados
La app lleva la cuenta de los códigos equivocados en una tabla de una sola fila (`login_lockout`), así que cuentan en total, sin importar quién o desde dónde los escriba. Al quinto, anota "bloqueado hasta" 15 minutos después, y mientras tanto ningún código entra, ni el bueno. Cuando pasa ese tiempo, o cuando usted entra bien, la cuenta vuelve a cero. En la pantalla aparece un aviso amarillo y el campo no se marca en rojo, porque lo escrito puede ser correcto. Archivos: `server/auth/login-lockout.ts` (la regla), `verify-access-code.ts` (el orden: forma, bloqueo, código) y `ui/LoginScreen.tsx` (el aviso).

## Estado de las pruebas
- Cierre del lote, todo después de `d6bece3`: revisión estática ok (`npm run lint`: 0 errores, 1 advertencia, la misma del lote 8; `npm run typecheck` ok) · unitarias e integración 600/600 (`npm test`) · E2E del lote y afectadas 141/141 (`npx playwright test` con los 5 archivos del paquete y `--reporter=line`, 5,8 min).
- Migración `0003_create_login_lockout` aplicada a la rama `dev` (`npm run db:migrate`).
- `npm run build` ok. **Capturas del estado 6: no corridas** (ver "Pendiente del Manager").

## Líneas
- `git diff --shortstat c7cfbee -- src public/styles.css`: 8 archivos, 150 agregadas y 6 quitadas, **con** mis dos archivos de prueba.
- Código de la app (sin `*.test.ts`): 6 archivos, **68 agregadas y 5 quitadas** (estimación del plan: ~85). Sin cambios en `styles.css`: el aviso amarillo ya existía.

## Variables de entorno nuevas
- Ninguna.

## Pendiente del Manager
1. **Capturas del estado 6.** Mi guarda bloquea el comando por empezar con `CI=true CAPTURES=1`; no la rodeé. Desde `web/`, con `npm run build` ya hecho sobre `d6bece3`: `CI=true CAPTURES=1 npx playwright test tests/acceptance/e2e/login-lockout.captures.spec.ts`, y commit de las 8 imágenes de `_project/slices/VS-002/evidence/capturas/lote-9/`.
2. Push de la rama y CI. No quedó `web/playwright-report/`; `web/test-results/` puede borrarse.

## Desviaciones del plan
1. `verify-access-code.test.ts` (mía, de P-7) vacía también `login_lockout` antes de cada prueba: sin eso, los rechazos se sumaban de una prueba a otra. El cambio va en el commit `test(P-9)` y no toca ninguna aserción.
2. Agregué en mi prueba un caso de `resetFailedAttempts`, además de los 4 bordes del plan.
3. La migración la generé con `npm run db:generate -- --name=create_login_lockout`.

## Para revisión (no es una desviación; no lo cambié)
- Con el orden de §5.1 (mirar el bloqueo, probar el código, contar), muchos envíos **a la vez** pueden pasar la mirada del bloqueo antes de que se cuente el 5.º, y así probar más de 5 códigos en una ráfaga. La cuenta no pierde ninguno (TC-089) y después queda bloqueado. Lo deduzco leyendo el código; no lo reproduje contra PostgreSQL real. Conviene que lo miren breaker-code y security: cerrarlo cambia el contrato (contar el intento antes de probar el código).

## Fallo sin explicar
- `session-access.spec.ts` › "F-004 estado 7 — 400 INVALID_BODY con enter": `Test timeout of 30000ms exceeded` en `page.waitForLoadState("networkidle")` al abrir `/login` (`login-checks.ts:29`), antes de escribir nada. Corrida sobre `c7cfbee`, sin mis cambios. **Falló 1 de 3:** sola pasó (16,5 s) y pasó en la corrida del cierre. No es un timeout de `pg`. No copié la evidencia: la corrida siguiente reemplazó `test-results/`.

## Lecciones propuestas
- L-082 volvió a pasar, en otra forma: un Edit cuyo texto **viejo** termina en espacio (`verifyError: `) dejó `verifyError:"…`. `typecheck`, `lint` y las pruebas pasan igual; solo lo vi leyendo `git diff`. Conviene que la lección diga que el control es el diff, no el typecheck.
- Un comando con variables delante (`CI=true …`) no cabe en la guarda del coder: las capturas deben ir en el paquete como tarea del Manager.

## Autorrevisión
**Rondas:** 2 · **Ronda 1:** 1 ❌ (punto 11 y L-082: espacio perdido en `texts.ts`) → `d6bece3` · **Ronda 2:** 0 ❌ · **Líneas en la carpeta del código:** 68 (estimación del plan: ~85)

| # | Punto | Resultado | Evidencia |
|---|---|---|---|
| 1 | TDD visible | ✅ | `git log c7cfbee..HEAD`: `1539651` test → `e4629c4` feat → `d6bece3` refactor |
| 2 | Rojo leído | ✅ | "Rojos vistos antes del código" |
| 3 | Verde fresco | ✅ | Cierre corrido después de `d6bece3`; Playwright levanta su propio servidor |
| 4 | Ninguna prueba ablandada | ✅ | `git diff --stat 1539651 e4629c4`: 5 archivos, ninguno de prueba |
| 5 | Sin `only`, `skip` ni comentadas | ✅ | Búsqueda en `web/src`: 0 resultados |
| 6 | Alcance | ✅ | `git diff --name-only c7cfbee..HEAD`: los archivos de P-9, la migración y "Desviaciones" 1 |
| 7 | Configuración sin tocar | ✅ | Ningún archivo de configuración en el diff |
| 8 | Interfaces exactas | ✅ | `checkLockout`, `registerFailedAttempt`, `resetFailedAttempts`, tabla y columnas de §5.5, `LOGIN_LOCKED`, `login-locked-alert`: los comprueban las pruebas del tester |
| 9 | Caracteres especiales | ✅ | El texto de §6.2 no tiene caracteres especiales fuera de las tildes; lo compara la E2E |
| 10 | Pantalla | ✅ | Filas 1 a 7: aviso debajo del formulario, texto exacto, estado 6, sin valores nuevos de dominio, `Alert warning` con tokens, `role="status"` con icono, 1366 y 320 px en claro y oscuro (E2E). La revisión visual con capturas está pendiente |
| 11 | Refactor acotado | ✅ | `d6bece3`: una línea de este paso |
| 12 | Sin depuración ni código muerto | ✅ | Búsqueda de `console.`, `TODO`, `debugger`: 0 resultados |
| 13 | Tamaño | ✅ | 68 líneas, bajo ~200 |
| 14 | Prueba del saboteador (por razonamiento) | ✅ | Sin `checkLockout` en la verificación: "TC-089 — 5.º en B…". Sin `registerFailedAttempt`: "TC-083 — un equivocado…". Sin `resetFailedAttempts`: "TC-088 — 4 equivocados y el pendiente entra". Sin el 429 del manejador: "TC-100 — bloqueo". Sin el aviso en pantalla: "TC-091 — estado 6" |
| 15 | Prueba del usuario | ✅ | "Explicación para el usuario" |

STATUS: BLOCKED — P-9 está construido y en verde; falta que el Manager corra las 8 capturas del estado 6 y haga su commit (mi guarda bloquea `CI=true CAPTURES=1`)

# Ronda 1 - P-11
**Fecha:** 2026-12-11 · **Rama:** feature/VS-002-entrar-con-codigo

## Pasos construidos
| Paso | Commits (test → feat → refactor) | Casos de prueba cubiertos | Razón del rojo |
|---|---|---|---|
| P-11 · `withAccessLock` | `bd2ffac` test(P-11) → `da2a53a` feat(P-11) → sin refactor | Coder: "dos tareas con candado lanzadas a la vez no se solapan" y "un error dentro de la tarea se propaga y suelta el candado" (`access-lock.pg.test.ts`) | Primero: `Cannot find module './access-lock'`. Con el esqueleto sin candado (solo llama a `fn`): `expected [ 'start', 'start', 'end', 'end' ] to deeply equal [ 'start', 'end', 'start', 'end' ]`. La prueba del error **pasaba** con el esqueleto (sin candado no hay nada que soltar): la reforcé antes del commit para que el siguiente `withAccessLock` use **otra conexión**, así un candado que se quedara puesto la colgaría |
| P-11 · envolver los dos flujos | (rojo = el `test(acceptance)` del tester, `a74a017`) → `de756b6` feat(P-11) → sin refactor | Hallazgos A, B y C: `tests/acceptance/concurrency/` | Corrida antes de editar: 13 en rojo y 4 en verde. Ejemplos: `200 …: 20` en vez de `1` y 19 `CODE_REQUEST_TOO_SOON`; `códigos pendientes: expected 20 to be 1`; `failed: 20` y `24` en vez de `5`; `el código bueno: expected '200 {"status":"SIGNED_IN"}' to be '429 {"error":"LOGIN_LOCKED"}'` |

## Explicación para el usuario
### P-11 — Peticiones a la vez
Antes, si llegaban muchas peticiones al mismo tiempo, cada una revisaba las reglas (límite de correos, bloqueo, un solo código pendiente) y todas veían "todo en orden" porque ninguna había anotado aún su resultado. Ahora hay un **candado** en la base de datos (`withAccessLock`, en `access-lock.ts`): quien pide un código o intenta entrar toma el candado, hace todo su trabajo y lo suelta; las demás esperan su turno y ven lo que anotó la anterior. El candado es uno solo para pedir y para comprobar, y se suelta solo al terminar, también si algo falla. Lo usan `request-access-code-handler.ts` (desde revisar el límite hasta anotar el pedido) y `verify-access-code.ts` (bloqueo, código y conteo). Las respuestas, los textos y las tablas no cambian.

## Estado de las pruebas
- Cierre del lote: revisión estática: `npm run lint` 0 errores y 1 aviso que ya existía (`LoginScreen.tsx` 194:40, `window.location.assign`), `npm run typecheck` ok · unitarias `npm test` 600/600 · grupo pg `npm run test:pg` 19/19 (2 de `access-lock.pg.test.ts` y 17 del tester, 13 antes en rojo) · E2E afectadas (`request-code`, `verify-code`, `session-access`, `login`): 140, primera corrida 137 pasan y 3 fallan por `timeout expired` de `pg` al conectar (`client.js:170`): `request-code.spec.ts:122` (TC-102), `request-code.spec.ts:257` (TC-075 formato inválido) y `session-access.spec.ts:656` (F-004 §5.1). Repetidas solas (una vez): 10/10 pasan.
- Intermitente (L-083): el timeout salió dentro de las pruebas del tester al conectar a la base, no en la app. La primera corrida de las E2E (con `--reporter=line`) salió truncada y no pude leer su resultado, por eso la repetí entera con `--reporter=dot`; las cifras de arriba son de esa segunda. Evidencia: salida de la consola de las dos corridas, sin archivo aparte.
- L-088: `npm run lint` no falló por `web/playwright-report`; no hizo falta la cifra de `npx eslint src tests`.
- No corrí capturas ni nada con `BASE_URL`. Dejé `web/playwright-report` y `web/test-results` para que los borre el Manager.
- No corrí aparte el reproductor BRK-C-3b (avisado como no criterio).

## Variables de entorno nuevas
- Ninguna.

## Desviaciones del plan
- Ninguna. Dos notas: (1) `access-lock.ts` tiene un esqueleto en el commit `test` (solo `fn(db)`, sin candado), como pide el ciclo TDD para ver la aserción en rojo. (2) La clave del candado es la constante `20_261_211` (el plan pide "una constante entera"; el valor lo elegí yo).

## Fallo sin explicar
Ninguno (el `timeout expired` de pg es el intermitente L-083 de arriba).

## Lecciones propuestas
- Una prueba de "suelta el candado" que sigue en la misma conexión no prueba nada: la misma sesión puede volver a tomar su propio candado. Hay que comprobarlo desde otra conexión — porque PostgreSQL deja que una sesión repita un candado que ya tiene.

## Autorrevisión
**Rondas:** 1 · **Ronda 1:** 0 ❌ · **Líneas en la carpeta del código:** 57 agregadas y 31 borradas (`git diff --shortstat a74a017 -- src` sin `*.test.ts`: 3 archivos; la estimación del plan: ~40). De las 57, unas 31 son las mismas líneas de `verify-access-code.ts` con otra sangría y 17 son `access-lock.ts` con sus comentarios; el neto es +26.

| # | Punto | Resultado | Evidencia |
|---|---|---|---|
| 1 | TDD visible | ✅ | `git log --oneline a74a017..HEAD`: `bd2ffac` test → `da2a53a` feat → `de756b6` feat. El segundo `feat` usa como rojo el `test(acceptance)` `a74a017` (13 en rojo vistos antes de editar) |
| 2 | Rojo leído | ✅ | Columna "Razón del rojo": aserciones exactas |
| 3 | Verde fresco | ✅ | Cada corrida de Vitest es de un proceso nuevo; Playwright arranca su servidor (`reuseExistingServer: false`) contra el código actual. `npm test` y `test:pg` corridos después del último cambio de código (el cambio de orden del import fue antes) |
| 4 | Ninguna prueba ablandada | ✅ | `git diff --stat bd2ffac da2a53a` y `da2a53a de756b6`: solo archivos de la app; ninguna prueba cambiada en los `feat` |
| 5 | Sin `.only` ni `.skip` | ✅ | Búsqueda en `src/server/auth`: 0 resultados |
| 6 | Alcance | ✅ | `git diff --stat a74a017..HEAD`: `access-lock.ts`, su `.pg.test.ts`, `request-access-code-handler.ts` y `verify-access-code.ts`, todos en el plan §3 P-11 |
| 7 | Configuración | ✅ | Ningún archivo de configuración en el diff (`vitest.config.mts`, `package.json`, `ci.yml` sin tocar) |
| 8 | Interfaces exactas | ✅ | `withAccessLock<T>(db: Db, fn: (tx: Db) => Promise<T>): Promise<T>` en `web/src/server/auth/access-lock.ts`; `pg_advisory_xact_lock` con una sola constante; las firmas de los demás no cambian (el privado `sendNewCode` recibe `tx` primero) |
| 9 | Caracteres especiales | ✅ | Sin escapes ni expresiones regulares nuevas |
| 10 | Pantalla | ✅ | No aplica (sin cambios de pantalla) |
| 11 | Refactor | ✅ | No hubo commit de refactor |
| 12 | Sin depuración ni código muerto | ✅ | Búsqueda de `console.`, `TODO`, `FIXME`: 0 resultados; `git diff` leído (L-082): sin espacios al final ni uniones rotas |
| 13 | Tamaño | ✅ | 57 agregadas (neto +26) frente a ~40 estimadas, y bajo ~200 |
| 14 | Prueba del saboteador | ✅ | Sin la línea `pg_advisory_xact_lock`: "P-11: two locked tasks launched at once never overlap" (visto con el esqueleto). Sin `withAccessLock` en `verifyAccessCode`: los rojos de `verify-code-burst.test.ts` (`failed: 20`, el bueno entra). Sin él en `requestAccessCodeHandler`: los rojos de `request-code-burst.test.ts` (20 aceptados, 20 pendientes). Visto en la corrida roja antes de editar (13 rojos en total entre los dos archivos) |
| 15 | Prueba del usuario | ✅ | "Explicación para el usuario" |

STATUS: DONE
