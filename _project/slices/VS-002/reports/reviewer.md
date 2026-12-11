# VS-002 ronda 1

# Revisión de calidad — VS-002 — ronda 1
**Fecha:** 2026-12-11 · **Rama revisada:** `feature/VS-002-entrar-con-codigo` (`641e00d`) vs. `main` (`git diff main...HEAD`) · **Nivel de riesgo:** Alto (aprobado por el usuario)

## Resumen
La slice está en buen estado: **0 Bloqueantes**. Las herramientas salen limpias: complejidad ≤ 10, tipos sin errores, 600 de 600 pruebas unitarias, sin duplicación en el código de la app y el TDD visible en los 11 pasos. Hallazgos: **5 Refactor futuro** (4 del cambio y 1 preexistente) y **1 Deuda técnica del cambio** (P-11 cambia lo que describe DT-023). Además hay **1 revisión incompleta**: 33 mutantes "estáticos" que Stryker no llegó a activar (detalle en Mutación).
**Pregunta abierta del tester, verificada en el código:**
- Hay **un solo candado**: la constante `ACCESS_LOCK_KEY` está en `access-lock.ts:5` y se usa en un solo `pg_advisory_xact_lock` (`access-lock.ts:14`). La búsqueda de `pg_advisory|withAccessLock` en `src` da 2 usos: `request-access-code-handler.ts:49` y `verify-access-code.ts:32`.
- **Dentro de `withAccessLock` toda consulta usa `tx`:** `checkCodeRequestLimits(tx)`, `createAccessCode(tx)` (que abre una subtransacción sobre `tx`), `voidAccessCode(tx)`, `recordCodeRequest(tx)`, `checkLockout(tx)`, `tx.update(accessCodes)`, `registerFailedAttempt(tx)`, `resetFailedAttempts(tx)` y `createSession(tx)`.
- Ninguna usa `db`. Hay un riesgo latente: el hallazgo 1.

## Resultado de las herramientas
Todas corrieron dentro de `web/`, sin escribir archivos.

| Revisión | Comando | Resultado |
|---|---|---|
| 1 Duplicación | `npx -y jscpd@5.4.3 src --min-lines 10`. También `… src tests --min-lines 10 --reporters console`, que solo escribe en la consola | `src`: 2 clones. `schema.test.ts:20-32` ↔ `create-link.test.ts:10-22` es preexistente (**DT-012**). `session.test.ts:13-26` ↔ `:59-72` es del cambio (hallazgo 5). Con `tests` se suman 9 clones de 11 a 16 líneas en las pruebas del tester (hallazgo 5). **0 clones en el código de la app** |
| 2 Complejidad | `npx eslint src --rule "complexity: [error, 10]"` | 0 errores. 1 aviso: `LoginScreen.tsx:194` `window.location.assign("/admin")` (`no-location-assign-relative-destination`). El plan §5.10 punto 6 pide esa llamada y el estado 8 de las E2E la comprueba: **no es hallazgo**. La regla de complejidad ya está en `eslint.config.mjs` (DT-009, `a4147e7`) |
| 3 Código sin uso | `npx -y knip@6.53.0` y `npx -y knip@6.53.0 --production` | `--production`: los 28 "archivos sin uso" son ayudas de prueba (esperado). Las exportaciones `generateAccessCode`, `createOutboxSender` y `createResendSender` las exige el contrato §5.1 para sus pruebas: no es hallazgo. `Link` (`create-link.ts:8`) es preexistente (hallazgo 7). `LinkInputErrors` es **DT-010**. En modo normal salen 44 exportaciones de ayudas de prueba; revisé una muestra de 5 (`sleep`, `emptyAccessTables`, `outboxDir`, `readCodeFromResend`, `readCodeScreen`) y todas se usan dentro de su propio archivo, así que solo sobra la palabra `export`: no es hallazgo |
| 4 Fuera de alcance | Mapa de archivos (abajo), cruzado con `git log --name-only main..HEAD` | Cada archivo tiene su paso o su dueño. Ningún archivo sin paso agrega comportamiento |
| 5 Tipos | `npx tsc --noEmit` | Sin errores |
| 6 Calidad de las pruebas | `npx vitest run --project unit`, más lectura | **600/600** (33 archivos, 34,7 s). Grupo `pg` no corrido, por instrucción (base compartida); la CI 48844093646 lo da 19/19. La trazabilidad TC-058 a TC-108 está completa: cada TC tiene una prueba con su ID, salvo TC-095, que es la búsqueda del Manager (§7.2). Sin `.only`; los `test.skip` son condicionales y justificados (capturas, `BASE_URL`). Sin aserciones débiles (`toBeTruthy`, `toBeDefined`, snapshots: 0) |
| 7 TDD visible | `git log --oneline main..HEAD` y `git show --stat` de los commits `test` | P-1 a P-9 y P-11 tienen `test(acceptance)` y/o `test(P-X)` antes de `feat(P-X)`. Los `test(P-X)` solo tocan pruebas, más el esqueleto vacío (en P-2 y P-9 también la tabla y la migración: es la forma de tener el rojo por el valor y no por la importación). Ningún `feat` cambia aserciones (lo confirman las autorrevisiones del coder; revisé el stat de `bd2ffac`, `1539651`, `3d3195e`, `6343e53`, `b589bb8`, `69a56bd`, `978a628`, `ac757d4` y `d0d5599`). P-6 y el segundo `feat(P-11)` (`de756b6`) usan como rojo el `test(acceptance)` del tester, como dice el plan |
| 8 Reglas del proyecto | Lectura | Inglés en el código, nombres del glosario (`accessCode`, `authorizedEmail`, `session`); `adminUser`/`adminKey` retirados; textos en `texts.ts`; fechas en UTC; secretos solo en variables de entorno. Las interfaces de §5.1 tienen los nombres y firmas exactos. Los valores del dominio están en constantes con nombre, una por archivo; la excepción es A-007 (hallazgo 4) |
| 9 Legibilidad | Lectura | Funciones cortas y comentarios que explican el porqué; ninguno contradice el código. 3 pegas menores, abajo |
| 10 Mutación | `node …/stryker.js run --testRunner vitest --reporters clear-text,progress --concurrency 2 --mutate <14 archivos> --testFiles "src/**/*[!g].test.ts","tests/acceptance/integration/*.test.ts"` | **Completa**: 330 mutantes, 286 muertos, 44 sobrevivientes, 23 min 45 s. `--testFiles` deja fuera los `*.pg.test.ts` y `tests/acceptance/concurrency/` (33 archivos, los mismos del grupo `unit`), para no tocar la base `dev` compartida. Hubo 1 caída de un proceso hijo (fallo de V8 con PGlite); Stryker lo reinició y siguió. **Revisión incompleta en 33 mutantes estáticos** (ver Mutación) |

## Mapa de archivos
Leyenda de la columna "¿En el plan?": **Sí**, el archivo está en el plan; **No**, no está en la lista del paso; **Tester**, **Manager** o **Generado**, según quién lo produce.

| Archivo | Paso(s) según los commits | ¿En el plan? | Nota |
|---|---|---|---|
| `web/src/app/login/page.tsx` | P-1 | Sí | — |
| `web/src/ui/LoginScreen.tsx` | P-1, P-4, P-5, P-6, P-8, P-9 | Sí | — |
| `web/src/ui/TextField.tsx`, `TextField.test.ts` | P-1 | Sí | — |
| `web/src/ui/ShortenForm.tsx` | P-1 | Sí | Importa `TextField` |
| `web/src/ui/texts.ts` | P-1, P-3, P-4, P-5, P-6, P-8, P-9 | Sí | — |
| `web/public/styles.css` | P-1, P-4, P-6 | Sí | P-5 y P-9 sin cambios ("si hace falta") |
| `web/src/db/schema.ts`, `schema.test.ts` | P-2, P-5, P-9 | Sí | — |
| `web/drizzle/0001…`, `0002…`, `0003…`, `meta/*` | P-2, P-5, P-9 | Generado | Etiquetas iguales a las del plan |
| `web/src/server/auth/secret-hash.ts`, `access-code.ts`, `session.ts` y sus pruebas | P-2 (`session.ts` también P-8) | Sí | — |
| `web/src/server/http/json.ts` | P-3 | Sí | — |
| `web/src/server/auth/email.ts` | P-3, P-7 | Sí / No en P-7 | En P-7 solo agrega `export` a `OUTER_BLANKS`: soporte, sin comportamiento (desviación 1 del coder) |
| `web/src/server/auth/request-access-code-handler.ts` | P-3, P-5, P-7, P-11 | Sí / No en P-7 | En P-7 solo `export MIN_SECRET_LENGTH` (ver hallazgo 2) |
| `web/src/server/auth/access-code-email.ts`, `request-access-code-handler.test.ts`, `email.test.ts`, `access-code-email.test.ts` | P-3 | Sí | — |
| `web/src/server/email/email-sender.ts`, `email-sender.test.ts` | P-3 (tipos), P-4 | Sí | — |
| `web/src/app/api/login/code/route.ts`, `web/src/ui/Alert.tsx`, `web/.env.example` | P-4 (`.env.example` también P-8) | Sí | — |
| `web/src/server/auth/code-request-limits.ts` y su prueba | P-5 | Sí | — |
| `web/src/ui/SentToEmail.tsx` | P-6, P-8 | Sí / No en P-8 | En P-8 recibe `busy` (§5.10 punto 6, desviación 1 del lote 8) |
| `web/src/server/auth/verify-access-code.ts`, `session-cookie.ts`, `verify-access-code-handler.ts`, `web/src/app/api/login/verify/route.ts` y pruebas | P-7 (`verify-access-code*` también P-9 y P-11) | Sí | — |
| `web/src/proxy.ts`, `create-link-handler.ts`, `api/links/route.ts`, `[shortCode]/route.ts` | P-8 | Sí | — |
| `proxy.test.ts`, `api/links/route.test.ts`, `[shortCode]/route.test.ts`, `open-short-link-handler.test.ts`, `create-link.test.ts`, `create-link-handler.test.ts` | P-8 | No (pruebas del coder no nombradas) | Soporte: DT-005, DT-015 y "falla cerrado" del §5.4 |
| `web/src/server/links/open-short-link-handler.ts` | P-8 | No | Solo `export messagePageResponse` para la página 500 de DT-005: soporte |
| `web/src/server/admin-auth.ts`, `admin-auth.test.ts` (borrados) | P-8 (`35b3d4d`) | Manager | Lista de retiro de P-8 |
| `web/src/server/auth/login-lockout.ts` y su prueba | P-9 | Sí | — |
| `web/src/server/auth/access-lock.ts`, `access-lock.pg.test.ts` | P-11 | Sí | — |
| `web/tests/acceptance/integration/*` (13 archivos) | `test(acceptance)` de los lotes 1, 3, 5, 7, 8 y 9 | Tester | — |
| `web/tests/acceptance/e2e/*` (35 archivos; 3 borrados de `admin-access*` por el Manager) | `test(acceptance)` de los lotes 1 y 4 a 9 | Tester / Manager | — |
| `web/tests/acceptance/concurrency/*` (3) | `a74a017` | Tester | P-11 |
| `web/tests/pg-env.setup.ts`, `web/vitest.config.mts` | `6a69f48` | Manager | §5.8, grupo `pg` |
| `web/package.json` | `034e7ca` (`resend` 6.43.1), `6a69f48` (`test:pg`) | Manager | Dependencia en §2.2, aprobada |
| `web/package-lock.json` | `034e7ca` | Generado | — |
| `.github/workflows/ci.yml` | `034e7ca`, `35b3d4d`, `6a69f48` | Manager | §2.3, §2.4, §5.8 |
| `web/playwright.config.ts` | `034e7ca`, `515a861` | Manager | §5.8 |
| `web/eslint.config.mjs` | `a4147e7` | Manager | DT-009 |
| `web/README.md` (borrado) | `e0baced` | Manager | DT-013 |
| `_project/…` (plan, slice, reportes, evidencia) | `docs(VS-002)` | Manager / agentes | Documentos |

**Archivos del plan que no aparecen en el diff:** ninguno.

## Hallazgos
| # | Tipo | Origen | Archivo:línea | Qué pasa (tipo de fallo) | Por qué importa | Sugerencia |
|---|---|---|---|---|---|---|
| 1 | Refactor futuro (paso 3) | Del cambio (`de756b6`) | `web/src/server/auth/request-access-code-handler.ts:29` y `:54` | **Dependencia peligrosa al alcance dentro del candado.** `sendNewCode(tx, to, secret, now, deps)` recibe todo `deps`, que trae `deps.db`, aunque solo usa `deps.sendEmail` y `deps.generateCode`. Además tiene 5 parámetros sueltos | P-11 prohíbe usar `db` dentro de `withAccessLock`: si alguien lo hace, con ráfagas la petición se queda esperando una conexión y responde 500 (el tester lo mostró con su "daño"). Hoy está bien, pero tener `deps.db` a mano facilita ese error en un cambio futuro | Pasarle a `sendNewCode` solo `{ sendEmail, generateCode }` (o un objeto `{ tx, to, secret, now }`), para que dentro del candado no exista otra base que `tx` |
| 2 | Refactor futuro (paso 3) | Del cambio (`2194da9`, `e532a2a`) | `web/src/server/auth/session.ts:5` y `verify-access-code-handler.ts:3` → `request-access-code-handler.ts:10` | **Dependencia al revés entre módulos.** `MIN_SECRET_LENGTH` vive en el manejador de "pedir código", y el módulo de sesiones (de más bajo nivel, que `proxy.ts` carga en cada `/admin`) lo importa de ahí | Un módulo básico depende de uno que arma respuestas HTTP: cargar `session.ts` arrastra el manejador y sus importaciones, y un cambio en el manejador puede romper la sesión sin que nadie lo espere | Mover `MIN_SECRET_LENGTH` a `secret-hash.ts`, que es la regla de la huella con secreto, e importarlo de ahí en los tres archivos |
| 3 | Refactor futuro (paso 3) | Del cambio (`2194da9`) | `web/src/server/auth/access-code.ts:30` y `verify-access-code.ts:42-44` | **Regla del dominio copiada en dos sitios.** La condición de "código pendiente" (`used_at` nulo, `voided_at` nulo, `now < expires_at`, §5.5) está escrita dos veces (el coder lo avisó en el lote 7) | Si la definición de pendiente cambia (p. ej. C-016), hay que acordarse de los dos lugares; si solo se cambia uno, anular y comprobar dejarían de coincidir | Una función `pendingCode(now)` en `access-code.ts`, usada por los dos |
| 4 | Refactor futuro (paso 3) | Del cambio (`5074b65`, `2194da9`) | `web/src/server/auth/session.ts:8` y `session-cookie.ts:8` | **Valor del dominio repetido (A-007, 7 días).** `SESSION_LIFETIME_MS` y el literal `Max-Age=604800` dicen lo mismo en dos archivos. El texto exacto de la cookie lo fija el contrato §5.1, así que no rompe ninguna regla | Si el usuario cambia A-007, la sesión en la base y la cookie del navegador podrían durar distinto | Calcular `Max-Age` a partir de la misma constante (`SESSION_LIFETIME_MS / 1000`) y mantener la cadena exacta del contrato |
| 5 | Refactor futuro (paso 3) | Del cambio | `web/src/server/auth/session.test.ts:13-26` ↔ `:59-72`; tester: `request-code-cases.ts` ↔ `request-code-limits-cases.ts` (4 clones), ↔ `verify-code-cases.ts` (2), `login-lockout.test.ts:88-98` ↔ `verify-code-cases.ts:88-98`, `request-code-checks.ts` ↔ `request-code-limit-checks.ts` (2), `request-code-limit-checks.ts:113-126` ↔ `session-access-checks.ts:146-159` | **Ayudas de prueba copiadas** (11 a 16 líneas): pedir un código, vaciar tablas, preparar la base | En las pruebas pesa menos que en el código, pero si cambia el contrato (p. ej. una tabla nueva que hay que vaciar) se olvida una copia y una prueba arranca con datos sucios | Un `access-cases-support.ts` común para integración, y un `describe` con la preparación compartida en `session.test.ts` |
| 6 | Deuda técnica (paso 2; ya aceptada como **DT-023**, cambia su texto) | Del cambio (`de756b6`) | `web/src/server/auth/request-access-code-handler.ts:49-58` y `verify-access-code.ts:32-55` | **Fallo a mitad de una transacción, ahora con otro efecto.** Con P-11, pedir y comprobar corren en una sola transacción. (a) Si la base falla en `recordCodeRequest` **después** de enviar el correo, se deshace todo: el código nuevo desaparece y el anterior deja de estar anulado. El dueño recibe un código que **no sirve** (DT-023 dice "le llegó y sirve") y el anterior vuelve a servir. (b) Si falla `createSession`, se deshace la marca de "usado": el código **no** queda gastado (DT-023 dice que sí). Leído en el código, no provocado | DT-023 describe un comportamiento que ya no es el real. Si aparece el error general, el usuario o el debugger buscarían la causa equivocada. Lo de (b) mejora; lo de (a) es distinto, no peor en riesgo | Que el Manager actualice el texto de DT-023 en `main` con (a) y (b). Sin cambio de código ahora |
| 7 | Refactor futuro (paso 3) | Preexistente | `web/src/server/links/create-link.ts:8` | **Exportación sin uso:** el tipo `Link` se exporta y nadie lo importa (knip) | Código que parece público sin serlo confunde al leer qué usa cada archivo | `DT-propuesta`: quitar `export` cuando una slice toque `create-link.ts` |
| 8 | Revisión incompleta (informa, no bloquea) | — | Los 33 mutantes "Ran all tests" de la sección Mutación | **Mutantes estáticos no activados por la herramienta.** Stryker marcó como sobrevivientes 33 cambios a constantes de nivel de módulo, aunque hay pruebas que los matarían. Ejemplo: sin `^` en `EMAIL_SHAPE`, `email.test.ts` "two at signs" (`a@b@gmail.com`) daría `{ ok: true }` y fallaría; y `CODE_LIFETIME_MS = 10/60*1000` rompería `access-code.test.ts:62` (`expiresAt` = 15:10:00 exacto) | El puntaje de mutación de esas líneas no mide nada: no sabemos con la herramienta si las pruebas atrapan esos cambios. Por lectura sí los atrapan (prueba citada por fila) | Lección propuesta (abajo). Para medirlos de verdad: correr Stryker de a un archivo, solo con su prueba, y ver si el estático muere. Decide el Manager |

## Sugerencias de estilo (máx. 3, solo en la ronda 1)
- `web/src/db/schema.ts:1` — `pgTable,timestamp`: falta el espacio después de la coma (otra vez L-082). Ayuda a que el import se lea como lista y a que un formateador no lo marque.
- `web/src/server/links/create-link.test.ts:74` — `"https:///ejemplo.com/a","https://…`: falta el espacio después de la coma, igual que arriba.
- `web/src/ui/LoginScreen.tsx:143` y `:194` — `return onRequested(…)` y `return window.location.assign(…)` devuelven una llamada que no devuelve nada, como atajo para "llamar y salir". Ayuda escribirlo en dos líneas (llamar; `return;`), para que un principiante no crea que la función devuelve algo.

Se omitieron 2 sugerencias de estilo.

## Pruebas de mutación
Archivos mutados (los 14 que el plan marca "Entra en la mutación: sí"): `secret-hash`, `access-code`, `session`, `email`, `request-access-code-handler`, `access-code-email`, `code-request-limits`, `verify-access-code`, `session-cookie`, `verify-access-code-handler`, `login-lockout` y `access-lock` (en `src/server/auth/`), más `src/server/http/json.ts` y `src/server/email/email-sender.ts`. Duración: 23 min 45 s. El dry run corrió 507 pruebas: Stryker agrupa por nombre de prueba, y las 600 de Vitest incluyen nombres repetidos de `it.each`.

| Archivo | Puntaje | Muertos | Sobrevivientes | Sin cobertura |
|---|---|---|---|---|
| access-code-email.ts | 100,00 | 3 | 0 | 0 |
| access-code.ts | 85,71 | 12 | 2 | 0 |
| access-lock.ts | 66,67 | 2 | 1 | 0 |
| code-request-limits.ts | 91,30 | 21 | 2 | 0 |
| email.ts | 58,54 | 24 | 17 | 0 |
| login-lockout.ts | 88,00 | 22 | 3 | 0 |
| request-access-code-handler.ts | 96,30 | 52 | 2 | 0 |
| secret-hash.ts | 100,00 | 3 | 0 | 0 |
| session-cookie.ts | 92,86 | 13 | 1 | 0 |
| session.ts | 76,00 | 19 | 6 | 0 |
| verify-access-code-handler.ts | 97,87 | 46 | 1 | 0 |
| verify-access-code.ts | 86,49 | 32 | 5 | 0 |
| email-sender.ts | 91,30 | 21 | 2 | 0 |
| json.ts | 88,89 | 16 | 2 | 0 |
| **Total** | 86,67 | 286 | 44 | 0 |

Las filas de la tabla siguiente se clasifican con los pasos de review-checklist §10: paso 0 (cubierto por integración), paso 1 (equivalente) y "Artefacto" (hallazgo 8).

| Mutante (archivo:línea) | Cambio | Clasificación | Por qué |
|---|---|---|---|
| `access-lock.ts:14` | `select pg_advisory_xact_lock(…)` → consulta vacía | **Cubierto por integración (grupo `pg`)**, paso 0 | PGlite atiende en serie y nunca muestra el solape. Lo mata `access-lock.pg.test.ts` "two locked tasks launched at once never overlap" (el coder vio ese rojo con el esqueleto sin candado) y las 13 ráfagas de `tests/acceptance/concurrency/`, en verde en la CI 48844093646. No lo corrí aquí, por la base compartida |
| `email.ts:11` | `: ""` → `: "Stryker was here!"` | Equivalente, paso 1 | Ese texto tampoco cumple `EMAIL_SHAPE`: `{ ok: false }` igual |
| `verify-access-code.ts:28` | `: ""` → `: "Stryker was here!"` | Equivalente, paso 1 | Tampoco cumple `CODE_SHAPE`: `invalidFormat` igual |
| `request-access-code-handler.ts:24`, `session.ts:34`, `verify-access-code-handler.ts:19` | `?? ""` → `?? "Stryker was here!"` | Equivalente, paso 1 | 17 caracteres < `MIN_SECRET_LENGTH` (32): falla cerrado igual |
| `request-access-code-handler.ts:23` | `deps.authorizedEmail?.trim()` → `.trim()` | Equivalente, paso 1 | Sin correo lanza `TypeError`, que el `try` de la línea 67 convierte en el mismo 500 `INTERNAL_ERROR` sin guardar nada |
| `session.ts:38` | `.select({ id })` → `.select({})` | Equivalente, paso 1 | Solo se mira `found.length`; las filas vacías cuentan igual |
| `json.ts:8` | `?? ""` → `?? "Stryker was here!"` | Equivalente, paso 1 | Ese tipo tampoco es `application/json`: `null` igual |
| `json.ts:12` | `catch { return null }` → `catch {}` | Equivalente, paso 1 | Devuelve `undefined` en vez de `null`; los tres llamadores usan `if (!parsed)` |
| `email-sender.ts:21` | `"utf8"` → `""` | Equivalente, paso 1 | `writeFile` con codificación vacía usa UTF-8 por defecto; la prueba relee el JSON idéntico |
| `access-code.ts:7` (2) | `10 * 60 * 1000` con `/` | Artefacto (hallazgo 8) | Lo mataría `access-code.test.ts:62` (`expiresAt` = 15:10:00.000 exacto) |
| `code-request-limits.ts:5`, `:6` | `MINUTE_MS`, `HOUR_MS` con `/` | Artefacto (hallazgo 8) | Lo matarían `code-request-limits.test.ts` "one is exactly 60 s old" y "the 10th is exactly 60 min old" |
| `email.ts:4` (8) | `OUTER_BLANKS` sin `^`, sin `+`, sin `$`, con lookbehind o clase negados | Artefacto (hallazgo 8) | Los matarían `email.test.ts` "spaces and tabs at both ends" (`"  \tdueno…\t "`) y "254 characters plus spaces around" |
| `email.ts:7` (8) | `EMAIL_SHAPE` sin `^`/`$`, sin `+`/`*`, con clases negadas | Artefacto (hallazgo 8) | Los matarían `email.test.ts` "two at signs", "angle brackets", "a line break at the end", "nothing before the at sign" y "every allowed character" |
| `login-lockout.ts:6` (2), `:8` | `LOCK_MS` con `/`; `CLEAR = {}` | Artefacto (hallazgo 8) | Los matarían `login-lockout.test.ts` "the 5th wrong code locks until 900 000 ms later" y "at locked_until it is free and the count is back to 0" |
| `session-cookie.ts:1` | `SESSION_COOKIE_NAME = ""` | Artefacto (hallazgo 8) | Lo mataría `session-cookie.test.ts` "the cookie is called shortapp_session" |
| `session.ts:8` (4) | `SESSION_LIFETIME_MS` con `/` | Artefacto (hallazgo 8) | Lo mataría `session.test.ts` "expiring 7 days after now" (`SEVEN_DAYS_LATER` exacto) |
| `verify-access-code.ts:10` (4) | `CODE_SHAPE` sin `^`/`$`, sin `{6}`, clase negada | Artefacto (hallazgo 8) | Los matarían `verify-access-code.test.ts` TC-087 "7 digits" y "a letter", y TC-082 (signedIn) |
| `email-sender.ts:12` | `FROM = ""` | Artefacto (hallazgo 8) | Lo mataría `email-sender.test.ts` "sends the plain text as ShortApp…" (`from` exacto) |

**Ningún sobreviviente "Sería bloqueante":** los 11 que no son estáticos están cubiertos por el grupo `pg` (1) o son equivalentes (10). Los 33 estáticos tienen una prueba que los mataría (citada por fila); falta la confirmación con la herramienta (hallazgo 8).

## Deuda técnica propuesta
- DT-propuesta — Actualizar el texto de **DT-023** con el comportamiento de P-11 (hallazgo 6) — DT-023 describe hoy un efecto que ya no ocurre — En el próximo commit de memoria en `main`.
- DT-propuesta — `sendNewCode` recibe todo `deps` (con `db`) dentro del candado (hallazgo 1) — riesgo de cuelgue y 500 si un cambio futuro usa `deps.db` — Cuando una slice toque `request-access-code-handler.ts`.
- DT-propuesta — Mover `MIN_SECRET_LENGTH` a `secret-hash.ts` (hallazgo 2) — dependencia al revés: sesión → manejador HTTP — Cuando una slice toque `session.ts` (VS-003, cerrar sesión).
- DT-propuesta — Una sola definición de "código pendiente" (hallazgo 3) — regla en dos sitios — Antes de cambiar C-016 o A-006.
- DT-propuesta — `Max-Age` de la cookie a partir de `SESSION_LIFETIME_MS` (hallazgo 4) — A-007 en dos sitios — Antes de cambiar A-007.
- DT-propuesta — Ayudas comunes para las pruebas de acceso (hallazgo 5) — 10 clones en pruebas — Próximo lote del tester que toque pedir o comprobar códigos.
- DT-propuesta — Quitar `export` del tipo `Link` (hallazgo 7, preexistente) — Cuando una slice toque `create-link.ts`.

## Lecciones propuestas
- Con Stryker + Vitest en este proyecto, los mutantes de constantes de módulo ("Ran all tests for this mutant") salen como sobrevivientes aunque haya pruebas exactas que los matarían (p. ej. `EMAIL_SHAPE` sin `^` frente a `a@b@gmail.com`). Hay que leer esos sobrevivientes aparte y no contarlos como pruebas débiles — porque si no, se piden pruebas que ya existen o se cree que hay un hueco donde no lo hay.
- Para mutar sin tocar la base compartida, `--testFiles "src/**/*[!g].test.ts","tests/acceptance/integration/*.test.ts"` deja fuera el grupo `pg` (Stryker 10.1.1 respeta `testFiles` con el runner de Vitest). Así la mutación puede correr a la vez que otras revisiones, sin vaciar las tablas de `dev`.

## Autorrevisión
**Rondas:** 2 · **Ronda 1:** 2 ❌. (a) Punto 5: los 33 sobrevivientes estáticos estaban como "pruebas débiles" → reclasificados como artefacto, con la prueba que los mata por fila y como hallazgo 8 de revisión incompleta. (b) Punto 3: no había leído `create-link-handler.test.ts` → leído. · **Ronda 2:** 1 ❌ (punto 3, depende del Manager)

| # | Punto | Resultado | Evidencia |
|---|---|---|---|
| 1 | Las 10 revisiones | ✅ | Tabla de herramientas: 10 filas con comando y resultado; la mutación incompleta en estáticos es el hallazgo 8 |
| 2 | Mapa cubre el diff | ✅ | `git diff main...HEAD --stat` sin `evidence/` (131 archivos) contra el mapa; las filas agrupadas nombran cada carpeta o archivo |
| 3 | Leí todas las pruebas | ❌ (depende del Manager) | **Leídas completas:** las 24 del coder en `src` (incluido `access-lock.pg.test.ts`) y las 3 de `tests/acceptance/concurrency/` (P-11). **Del tester, lotes 1 a 9 (~9 900 líneas):** leídas en parte (`login-lockout.test.ts` 1-140, `verify-code-cases.ts` 1-120, `session-access-checks.ts` 1-110) y el resto revisado con búsquedas de señales de alerta (`.only`, `.skip`, aserciones débiles, snapshots, límites propios: 0 problemas), trazabilidad de TC completa y la mutación (286 muertos). El Manager ya verificó esos lotes uno por uno (etapa 7a). Si quiere la lectura completa, es otra pasada |
| 4 | Archivos de lógica en la mutación | ✅ | Los 14 marcados "sí" en el plan, incluido `access-lock.ts`. Lógica nueva no marcada y no mutada: `proxy.ts` y las 4 rutas (llaman y atrapan errores; los cubren `proxy.test.ts` y los `route.test.ts`) y `LoginScreen.tsx` (pantalla, la cubren las E2E). Queda dicho aquí |
| 5 | Sobrevivientes clasificados | ✅ | 44 de 44 en la tabla de mutantes, con su paso o como artefacto (hallazgo 8) |
| 6 | Contraste con el coder | ✅ | El ❌ del lote 7 (punto 6, alcance) queda como nota de soporte en el mapa. El ✅ "git diff leído (L-082)" de P-11 es cierto para los archivos de P-11; las dos pegas de coma sin espacio son de los lotes 5 y 8, sin ✅ de diff leído. El aviso de lint del lote 8 está confirmado y justificado. El aviso "para revisión" del lote 9 (ráfagas) quedó resuelto por P-11, verificado en el código |
| 7 | Rondas anteriores | ✅ | No aplica: es la primera revisión del reviewer en VS-002 |
| 8 | `archivo:línea` y origen | ✅ | Cada línea citada leída en esta sesión; el origen, comprobado con `git log --name-only` y `git diff a74a017..HEAD` |
| 9 | Paso del árbol por fila | ✅ | Columna Tipo (paso 2 o 3); la tabla de mutantes da el paso de §10 |
| 10 | Caso exacto de Bloqueantes y "Sería bloqueante" | ✅ | No hay ninguno; el hallazgo 8 trae igual el caso exacto (`a@b@gmail.com`, 15:10:00) |
| 11 | Sin repetir DT | ✅ | DT-010 y DT-012 citados; el hallazgo 6 cita DT-023 y pide actualizarlo, no lo repite. Revisado `tech-debt.md` en `main` (hasta DT-023) |
| 12 | "Qué pasa" con tipo de fallo; máx. 3 pegas | ✅ | Cada fila empieza en negrita con el tipo; 3 pegas |
| 13 | Prueba del coder | ✅ | Sin Bloqueantes; cada Refactor dice qué mover y adónde |
| 14 | Prueba del usuario | ✅ | Cada "Por qué importa" habla de lo que pasaría (cuelgue, regla en dos sitios, sesión que dura distinto) |

STATUS: DONE
