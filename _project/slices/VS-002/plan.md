# Plan de trabajo — VS-002 "Entrar con código por correo"

**Aprobación del plan:** Aprobado 2026-12-10 (con las recomendaciones del Manager a las preguntas 1 a 10; `resend` 6.43.1)

**Fecha:** 2026-12-10 · **Autor:** planner · **Slice:** `_project/slices/VS-002.md` · **Features:** F-003, F-004 (aprobadas; diseño aprobado el 2026-12-10, DoR cumplido) · **Nivel de riesgo esperado:** Alto

---

## 1. Resumen

Se detallan los **10 pasos del esbozo aprobado** (P-1 a P-10), con el mismo número, nombre y naturaleza, en **9 lotes**. Ningún paso se parte. P-9 y P-10 comparten el último lote, porque P-10 no agrega código de la app.

El orden sigue la infraestructura **justo a tiempo**:
1. La pantalla de entrada, todavía sin enviar nada (P-1).
2. El almacén de códigos y de sesiones, que guarda solo la huella (P-2).
3. La lógica de pedir un código, sin salir a internet (P-3), y después el correo real con Resend (P-4).
4. El límite de envíos (P-5) y la pantalla para escribir el código (P-6).
5. La lógica de validar el código y abrir la sesión (P-7).
6. El cambio de protección en un solo paso: entra la sesión y sale la clave temporal (P-8).
7. El bloqueo por 5 códigos equivocados (P-9) y el recorrido completo publicado (P-10).

| Lote | Pasos | Qué deja | Riesgo esperado |
|---|---|---|---|
| 1 | P-1 | Pantalla "Entrar al panel" con "Correo" y "Enviar código" (no envía) | Normal (pantalla) |
| 2 | P-2 | Tablas de códigos y sesiones, solo con huellas | Alto (datos) |
| 3 | P-3 | Lógica de pedir un código, con un envío simulado | Alto (servidor, validación de entradas) |
| 4 | P-4 | El código llega al Gmail desde la previsualización | Alto (dependencia, secretos, servidor) |
| 5 | P-5 | Límite de 1 por minuto, 10 por hora y 20 por día | Alto (datos, regla de acceso) |
| 6 | P-6 | Pantalla para escribir el código (todavía no entra) | Normal (pantalla) |
| 7 | P-7 | Validar el código y abrir una sesión de 7 días | Alto (acceso, datos) |
| 8 | P-8 | Panel y acción de crear con sesión; clave temporal retirada | Alto (acceso, secretos, CI) |
| 9 | P-9, P-10 | Bloqueo tras 5 equivocados y recorrido publicado | Alto (acceso, datos) |

---

## 2. Preparación

### 2.1 Rama
`feature/VS-002-entrar-con-codigo`, en su propia carpeta (`git worktree`), creada desde `main` por el Manager al aprobar el plan. Cada lote termina en verde y con commit en esta rama. La slice llega a `main` con un PR (fusión con commit de fusión, `engineering-proyecto.md`).

### 2.2 Dependencia nueva (propuesta; la aprueba el usuario y la instala el Manager, D-015)
| Paquete | Versión | Tipo | Para qué | Cuándo |
|---|---|---|---|---|
| `resend` | **6.41.0** (la más nueva que lista Context7, `/resend/resend-node`, consultado el 2026-12-10) | producción | Enviar el correo del código con `resend.emails.send` | Lote 4, antes de P-4 |

- **Lo corre el Manager:** `cd web` y luego `npm view resend version`. Si npm muestra una 6.x más nueva que 6.41.0, el usuario aprueba esa. Después: `npm audit` (antes), `npm install resend@<versión aprobada>` y `npm audit` (después). Se registra como decisión (versión y resultado de la auditoría).
- **API verificada (Context7, 2026-12-10):** `new Resend(apiKey).emails.send({ from, to, subject, text }, { signal })` **no lanza**: devuelve `{ data: { id }, error: null }` o `{ data: null, error: { name, message, statusCode } }`. Una petición cortada por `signal` devuelve un error con `statusCode` nulo. El campo `from` acepta nombre visible: `"Nombre <correo>"`; la propia documentación de Resend usa `'Acme <onboarding@resend.dev>'`. **Por eso el remitente visible puede ser `ShortApp`**: `from = "ShortApp <onboarding@resend.dev>"`. Al pasar el cupo diario, Resend responde 429 `daily_quota_exceeded`, con el día en UTC (00:00–24:00). Las claves de API tienen dos permisos: `sending_access` (solo envía) y `full_access` (también lee los correos enviados con `GET /emails` y `GET /emails/{id}`, que devuelve `text`).
- Sin otras dependencias nuevas: la huella usa `node:crypto` y el correo de pruebas usa `node:fs`.

### 2.3 Variables de entorno (solo nombres; nunca valores en el repositorio, C-013)
| Nombre | Para qué | Dónde se define | Desde |
|---|---|---|---|
| `AUTHORIZED_EMAIL` | Correo autorizado (`authorizedEmail`, C-011). Es el mismo Gmail de la cuenta de Resend | Vercel (Preview y Production), `web/.env.local`, CI (valor de prueba) | P-4 |
| `RESEND_API_KEY` | Clave de Resend de la app, permiso **solo envío** (`sending_access`) | Vercel (Preview y Production), `web/.env.local`. **No** en la CI | P-4 |
| `AUTH_HASH_SECRET` | Secreto de la huella (§5.6): **al menos 32 caracteres** aleatorios. Se recomienda un valor distinto en cada entorno (pregunta 2) | Vercel (Preview y Production), `web/.env.local`, CI (valor de prueba) | P-4 |
| `EMAIL_OUTBOX_DIR` | **Solo pruebas.** Si existe, la app **no** usa Resend: escribe cada correo como archivo en esa carpeta (§5.7). **Nunca** se define en Vercel | La pone `web/playwright.config.ts` cuando no hay `BASE_URL` | P-4 |
| `RESEND_READ_API_KEY` | **Solo para la prueba publicada de P-10:** segunda clave de Resend, permiso **total** (`full_access`), para que la prueba lea el código enviado (§5.7). **Nunca** en Vercel ni en la CI | `web/.env.local` del portátil (terminal del Manager) | P-10 |
| `ADMIN_USER`, `ADMIN_KEY` | **Se retiran** (D-003, D-005) | Se borran de `web/.env.example`, `ci.yml`, `web/.env.local`, Vercel Preview (P-8) y Vercel Production (pregunta 5) | P-8 |

- `DATABASE_URL`, `BASE_URL` y `VERCEL_AUTOMATION_BYPASS_SECRET` siguen como en VS-001.
- **Valores de prueba de la CI** (no son secretos; los escribe el Manager en `ci.yml`, a nivel de trabajo, para que los lean el servidor y las pruebas): `AUTHORIZED_EMAIL: owner@example.com` y `AUTH_HASH_SECRET: ci-hash-secret-not-a-real-secret-0000000`.
- Si falta `AUTHORIZED_EMAIL`, o si `AUTH_HASH_SECRET` falta o tiene menos de 32 caracteres, nadie entra: las rutas de entrada responden 500 y no hay sesión válida (§5.4). Es fallar cerrado.

### 2.4 Lo que hace el Manager ("lo corre el Manager")
| Cuándo | Qué |
|---|---|
| Al aprobar el plan | Crear la rama y su carpeta: `git worktree add ../SHORTAPP-VS-002 -b feature/VS-002-entrar-con-codigo`. Copiar `web/.env.local` a la carpeta nueva (L-019). Confirmar que el repositorio sigue público y que los minutos de Actions no se cobran: `gh repo view jdrodriguez1000/SHORTAPP --json visibility` y `gh api users/jdrodriguez1000/settings/billing/usage` |
| Antes del lote 1 (DT-009, pregunta 4) | Agregar la regla `complexity: ["error", 10]` a `web/eslint.config.mjs` y correr `npm run lint` (debe seguir en verde: el reviewer midió máximo 10 con la misma regla) |
| Cierre del lote 1 (DT-013) | Borrar `web/README.md`, de la plantilla, que contradice el proyecto: `git rm web/README.md` |
| Antes del lote 4 | (1) **Prueba de humo H-1** (§9, R-3). (2) Instalar `resend` (§2.2). (3) Escribir en `ci.yml` las variables de prueba (§2.3). (4) Cambiar `web/playwright.config.ts` según §5.8. (5) Agregar a `web/.env.local` `AUTHORIZED_EMAIL`, `RESEND_API_KEY` y `AUTH_HASH_SECRET`, sin mostrarlos |
| Antes del lote 8 | **Prueba de humo H-2** (§9, R-7) |
| Cierre del lote 8 | (1) Borrar los archivos retirados (lista de P-8): `git rm` de cada uno. (2) Quitar `ADMIN_USER` y `ADMIN_KEY` de `ci.yml` y de `web/.env.local`. (3) Quitarlos de Vercel **Preview**. (4) Búsqueda de nombres de TC-095 (§7.2) |
| Lote 9 (P-10) | Correr la E2E publicada (P-10), las búsquedas de §7.2 y dejar la evidencia |
| Después de fusionar (pregunta 5) | Quitar `ADMIN_USER` y `ADMIN_KEY` de Vercel **Production** y dejar la evidencia de TC-095 |

**Pendiente del proyecto, fuera de esta slice:** DT-007 y DT-008 (guardas de los agentes) van en un lote de mantenimiento antes de la revisión de cierre de VS-002, como dice `tech-debt.md`. No suman pasos ni líneas a este plan.

### 2.5 Lo que hace el usuario a mano
| Cuándo | Qué |
|---|---|
| Antes del lote 4 | **Crear la cuenta de Resend** con su Gmail autorizado (plan gratuito) y una clave de API con permiso **"Sending access"** (`RESEND_API_KEY`). No dictarla en el chat |
| Antes del lote 4 | Generar tres secretos `AUTH_HASH_SECRET` distintos (portátil, Preview, Production), guiado por el Manager, con `node -e "console.log(require('crypto').randomBytes(32).toString('base64url'))"`. Guardar en Vercel **Preview**: `AUTHORIZED_EMAIL`, `RESEND_API_KEY` y su `AUTH_HASH_SECRET` |
| Lote 4 (P-4) | Desde la previsualización, pedir un código con su correo y confirmar que llega a su Gmail (y a qué carpeta). Pedir otro, pasado el minuto, con un correo inventado: no llega nada |
| Lote 8 (P-8) | En la previsualización: abrir el panel, pedir el código, escribirlo, acortar un enlace y abrir la dirección corta en una ventana de incógnito |
| Lote 9 (P-9) | En la previsualización: escribir 5 códigos equivocados, ver el aviso de bloqueo, comprobar que el código bueno tampoco entra y, a los 15 minutos, que sí entra |
| Lote 9 (P-10) | Crear en Resend una **segunda clave**, con permiso **"Full access"** (`RESEND_READ_API_KEY`), solo para el portátil. Hacer el recorrido a mano con el Gmail real (portátil y celular) y entregar capturas. Guardar en Vercel **Production** `AUTHORIZED_EMAIL`, `RESEND_API_KEY` y su `AUTH_HASH_SECRET` antes de fusionar |

---

## 3. Pasos

> **Convenciones de todos los pasos:**
> - **Rojo del tester:** en los pasos de **pantalla** y de **servidor**, el tester deja en rojo las pruebas de aceptación del paso (commit `test(acceptance)`), escritas **solo** con §5 y §6. El coder no escribe otra E2E que las repita. En los pasos de **datos** (P-2), solo el coder escribe la prueba (L-023).
> - **"Terminado" de cada paso:** pasar a verde **sus propias pruebas**. "Todas las E2E del lote en verde" va solo en el **cierre del lote**, porque el tester deja el lote completo en rojo de una vez.
> - **Ruta nueva (L-041):** en P-4, P-7 y P-8, el coder corre la E2E del tester justo después del commit `test`, **antes** de crear el archivo de la ruta, y anota en su reporte por qué falla.
> - **Mutación:** los archivos con reglas dicen "entra en la mutación: sí" (Stryker, D-024).
> - **Pruebas del tester (DT-016):** ninguna prueba nueva lleva su propio límite (`it(..., 20_000)`); usan el `hookTimeout` de la configuración (D-032). **Adelantado al lote 1 (2026-12-10, aprobado por el usuario):** el tester quitó ese límite de los 5 archivos que lo tenían (`create-link`, `duplicates`, `open-link`, `short-code` y `review-round-2`, en `web/tests/acceptance/integration/`) y sus bases se crean en un `beforeAll`; DT-016 queda atendida y P-8 ya no la lleva. Las pruebas usan una base por archivo con las tablas vaciadas antes de cada caso (L-028, L-059).
> - **Lecciones que aplican a todos los pasos con pantalla:** L-021 (contar avisos con `document.querySelectorAll` dentro de `page.evaluate`: `next-route-announcer` también tiene `role="alert"`), L-022 y L-033 (probar que no sale una petición contando peticiones y cerrando con una centinela, sin esperas fijas), L-032 (`click({ force: true })` para el "otro clic" sobre `aria-disabled`), L-036 y L-040 (capturas sin `hover` y con foco de teclado), L-020 (`…` y `·` con `String.fromCharCode` si se escriben como escape).
> - **Lecciones que aplican a todos los pasos con reloj:** L-034 (comparar cada fecha con su valor exacto esperado, nunca dos valores entre sí). Los relojes se fijan con el parámetro `now` de las funciones (§5.1), nunca con la hora de la máquina.

### P-1 — Pantalla para pedir el código
- **Feature y casos:** F-003 · estado 1 (vacío), textos del paso 1 (§6.1) y atributos del campo (§5.9). Sin `TC` propio: prueba `LOGIN-1` (como `SMOKE-1` en VS-001).
- **Capa:** pantalla.
- **Archivos:**
  - Crear `web/src/app/login/page.tsx`: título de la pestaña, `AppHeader` **sin sección**, columna de 480 px (`width-message`) y `LoginScreen`.
  - Crear `web/src/ui/LoginScreen.tsx` (`"use client"`): paso 1 con `h1`, texto de apoyo y el formulario (`noValidate`) con "Correo" y **Enviar código**. **En este paso el envío no hace nada** (solo `preventDefault`).
  - Crear `web/src/ui/TextField.tsx`: se **mueve** aquí el `TextField` que hoy vive dentro de `ShortenForm.tsx`, con la ayuda ahora **opcional** (el campo "Correo" no tiene ayuda; sin ayuda, `aria-describedby` apunta solo al error, o no existe si no hay error). Modificar `web/src/ui/ShortenForm.tsx` para importarlo. Así el campo vive en **un solo archivo** (regla 13).
  - Modificar `web/src/ui/texts.ts` (textos del paso 1, §6.1) y `web/public/styles.css` (columna de la pantalla de entrada; botón a todo el ancho por debajo de 640 px).
- **Prueba que va primero (tester):** `web/tests/acceptance/e2e/login.spec.ts` → `LOGIN-1`: abrir `/login` da 200, título `Entrar al panel · ShortApp`, `app-brand` = `ShortApp`, **no** existe `app-section`, `h1` = `Entrar al panel`, `login-lead` con su texto, `email-input` vacío, con foco y con los atributos de §5.9 (sin `maxlength`), botón `request-code-button` = `Enviar código`; no hay `email-error` ni avisos. **Enter** en "Correo" y clic en el botón no cambian nada en este paso. Además, la regresión de `ShortenForm` (`shorten-form.spec.ts`) debe seguir en verde tras mover `TextField`. **Rojo esperado:** hoy `/login` responde la página 404 de Next.js: sin el título, sin `h1` "Entrar al panel" y sin `email-input`.
- **Capturas (tester):** `web/tests/acceptance/e2e/login.captures.spec.ts`, estado 1 en 1366, 1024, 640 y 320 px, claro y oscuro (D-019). **DT-013:** al agregarlo, el tester mueve el bloque que se repite en los `*.captures.spec.ts` a `capture-support.ts` (ya existe) y los 4 archivos existentes lo importan.
- **Reglas de carpeta o configuración:** `reserved-paths.test.ts` falla si una carpeta de primer nivel de `src/app` tiene la forma de un código corto (6 caracteres de `[A-Za-z0-9]`). `login` tiene 5: pasa. **No** usar `signin` (6 letras).
- **Terminado:** `LOGIN-1` y `shorten-form.spec.ts` en verde. En la previsualización, el usuario abre `/login` en el portátil y en el celular. El panel sigue con la clave temporal.

### P-2 — Lugar donde se guardan los códigos y las sesiones
- **Feature y casos:** F-003, F-004 · base de TC-073 (C-019, códigos) y TC-094 (C-019, sesiones).
- **Capa:** datos.
- **Archivos:**
  - Modificar `web/src/db/schema.ts`: tablas `access_codes` y `sessions` (§5.5). **Entra en la mutación: no** (solo declara tablas).
  - Generar la migración con etiqueta **`create_access_codes_and_sessions`** (coder): `npx drizzle-kit generate --name=create_access_codes_and_sessions`.
  - Crear `web/src/server/auth/secret-hash.ts` → `hashSecret` (§5.1). **Entra en la mutación: sí.**
  - Crear `web/src/server/auth/access-code.ts` → `generateAccessCode`, `createAccessCode` y `voidAccessCode` (§5.1). **Entra en la mutación: sí.**
  - Crear `web/src/server/auth/session.ts` → `createSession` (§5.1). **Entra en la mutación: sí.**
  - Pruebas del coder: `secret-hash.test.ts`, `access-code.test.ts`, `session.test.ts` y casos nuevos en `web/src/db/schema.test.ts`.
- **Prueba que va primero (coder):**
  - `secret-hash.test.ts`: `hashSecret("012345", "s".repeat(32))` es igual al HMAC-SHA256 calculado aparte con `node:crypto` en la prueba, tiene 64 caracteres hexadecimales en minúscula y cambia si cambia el secreto.
  - `access-code.test.ts`, con `createTestDb()`: `generateAccessCode` con un `randomInt` falso que da `12345` devuelve `"012345"` (6 dígitos con su cero). `createAccessCode` con `now` fijo y el código `"583927"` guarda **1** fila cuyo `code_hash` = `hashSecret("583927", secreto)` y `expires_at` = `now + 600 000 ms` exactos. **Ninguna columna** de ninguna fila contiene `583927`. Un segundo `createAccessCode` marca el primero con `voided_at = now` (C-016). `voidAccessCode` marca uno.
  - `session.test.ts`: `createSession` devuelve un `token` de 43 caracteres `[A-Za-z0-9_-]` y guarda 1 fila con `token_hash` = `hashSecret(token, secreto)` y `expires_at` = `now + 604 800 000 ms`. El `token` no aparece en ninguna columna. El índice único `sessions_token_hash_unique` rechaza dos filas con la misma huella.
  - **Rojo esperado:** los módulos y las tablas no existen (la importación falla). Después, con funciones vacías, fallan por el valor: la huella esperada, el largo del token, la fecha exacta y "1 fila".
- **Condiciones defensivas:** dos `createAccessCode` a la vez podrían dejar dos códigos pendientes. Es **casi inalcanzable**: un solo dueño, y la pantalla manda una sola petición (estado "enviando"). Se reduce con una transacción (anular e insertar juntos), sin prueba propia.
- **Terminado:** pruebas del coder en verde. El coder aplica la migración a la rama `dev` (`npm run db:migrate`). La CI aplica la migración en verde. En la previsualización, el despliegue aplica `create_access_codes_and_sessions`, y el Manager lo comprueba en la consola de Neon (tablas e índice único, captura en `evidence/lote-2/`).

### P-3 — Pedir un código
- **Feature y casos:** F-003 · TC-059, TC-060, TC-062, TC-063, TC-064, TC-065 (formatos), TC-066, TC-073, TC-074, TC-104.
- **Capa:** lógica + servidor (sin ruta todavía; el envío es una función que se recibe como parámetro).
- **Archivos:**
  - Crear `web/src/server/http/json.ts` → `jsonResponse` y `readJsonBody` (§5.1). **Se mueven** aquí desde `create-link-handler.ts`, que pasa a importarlos: **un solo archivo** para leer JSON y responder (regla 13). **Entra en la mutación: sí.**
  - Crear `web/src/server/auth/email.ts` → `parseEmail` e `isAuthorizedEmail` (§5.1, §5.2). **Entra en la mutación: sí.**
  - Crear `web/src/server/auth/request-access-code-handler.ts` → `requestAccessCodeHandler` (§5.1, §5.4). **Entra en la mutación: sí.**
  - Crear `web/src/server/auth/access-code-email.ts` → `buildAccessCodeEmail` (§5.1). Los textos del correo van en `texts.ts` (§6.3). **Entra en la mutación: sí.**
  - Pruebas del coder: `email.test.ts` (cada regla de §5.2 en sus límites), `access-code-email.test.ts` (asunto y cuerpo exactos).
- **Prueba que va primero:**
  - Coder: `email.test.ts` y `access-code-email.test.ts`. **Rojo esperado:** los módulos no existen; después, con funciones vacías, fallan los formatos inválidos, el largo de 254 frente a 255 y el cuerpo exacto del correo.
  - Tester: `web/tests/acceptance/integration/request-code.test.ts`, contra `requestAccessCodeHandler` con `createTestDb()`, `authorizedEmail: "dueno@gmail.com"`, un `sendEmail` falso que guarda los mensajes en una lista y `now` fijo. Después de cada caso cuenta las filas de `access_codes` y los mensajes enviados. TC-104 usa un `sendEmail` que rechaza. TC-073 recorre **todas** las filas de todas las tablas, convertidas a texto, buscando el código del mensaje enviado. **Rojo esperado:** `requestAccessCodeHandler` no existe: no hay respuesta 200, 400 ni 503, no se envía ningún mensaje y no se guarda ningún código. Fallan las aserciones de código HTTP, de cuerpo, de mensajes y de filas.
- **Lecciones:** L-035 (los correos de 253, 254 y 255 caracteres se arman con el largo calculado y una guarda que lanza si no cuadra), L-055 (para "sin Content-Type" el cuerpo va como `Uint8Array` y se afirma que el encabezado es `null`), L-029 (casos como lista).
- **Condiciones defensivas:** (a) cuerpo que no es JSON, o `email` que no es texto → **alcanzable**, lleva prueba (`INVALID_BODY` e `INVALID_EMAIL`); (b) `sendEmail` que rechaza → **alcanzable** (TC-104); (c) falta `AUTHORIZED_EMAIL` o el secreto es corto → **alcanzable**, prueba del coder (500 `INTERNAL_ERROR`, 0 códigos); (d) la base falla → alcanzable con `close()` de `createTestDb()`, prueba del coder (500).
- **Terminado:** pruebas del paso en verde.

### P-4 — El código llega al Gmail
- **Feature y casos:** F-003 · TC-058 (mensaje neutro y 1 correo enviado), TC-067, TC-075 (respuesta aceptada, formato inválido y tipo de contenido rechazado), TC-076, TC-105. Estados 2, 3, 4, 8 y 12 de F-003 §5.2. El estado 9 queda **en parte**: el mensaje neutro (lo completa P-6).
- **Capa:** servicio externo (correo) + servidor + pantalla (envío del paso 1).
- **Archivos:**
  - Instalar `resend` (**lo corre el Manager**, §2.2).
  - Crear `web/src/server/email/email-sender.ts` → `createResendSender`, `createOutboxSender` y `getEmailSender` (§5.1, §5.7). **Entra en la mutación: sí.**
  - Crear `web/src/app/api/login/code/route.ts` → `POST` que llama a `requestAccessCodeHandler(request, { db: getDb(), authorizedEmail: process.env.AUTHORIZED_EMAIL, hashSecret: process.env.AUTH_HASH_SECRET, sendEmail: getEmailSender(process.env) })`. **Ajuste del lote 4 (aprobado por el Manager):** se pasa `getEmailSender({ EMAIL_OUTBOX_DIR: process.env.EMAIL_OUTBOX_DIR, RESEND_API_KEY: process.env.RESEND_API_KEY })`, porque `tsc` rechaza `process.env` contra la firma de §5.1 (TS2559); mismo comportamiento. La llamada a `getDb()` va dentro de un `try`: si lanza (falta `DATABASE_URL`), responde 500 `{"error":"INTERNAL_ERROR"}` con `Cache-Control: no-store`, para no repetir DT-005 en una ruta nueva.
  - Modificar `web/src/ui/LoginScreen.tsx`: envío con `fetch("/api/login/code", …)` y respuestas de §5.10 (puntos 1 a 4). Con 200 pasa al paso 2, que en este paso solo muestra el mensaje neutro.
  - Modificar `web/src/ui/Alert.tsx`: variante `info` (`role="status"`) con el icono de sobre.
  - Modificar `web/src/ui/texts.ts` (§6.1 sin los tres avisos de límite, que llegan en P-5; los textos del correo de §6.3 ya entraron en P-3) y `web/public/styles.css` (`Alert` `info`).
  - Modificar `web/.env.example`: `AUTHORIZED_EMAIL=`, `RESEND_API_KEY=`, `AUTH_HASH_SECRET=`, `EMAIL_OUTBOX_DIR=` (con un comentario: "solo pruebas; nunca en Vercel").
  - `ci.yml` y `playwright.config.ts`: **los cambia el Manager** antes del lote (§2.4, §5.8).
  - Prueba del coder: `email-sender.test.ts`. `createOutboxSender` en una carpeta temporal escribe 1 archivo con el JSON de §5.7. `createResendSender` se prueba con un cliente falso: recibe `from = "ShortApp <onboarding@resend.dev>"` y el texto, y convierte `{ error }` en rechazo. `getEmailSender` elige la carpeta si existe `EMAIL_OUTBOX_DIR` (aunque también exista `RESEND_API_KEY`). Sin ninguna de las dos, devuelve un envío que siempre rechaza.
- **Prueba que va primero (tester):** `web/tests/acceptance/e2e/request-code.spec.ts`:
  - TC-058 (parte de P-4): con el correo autorizado (`process.env.AUTHORIZED_EMAIL`) aparece `code-requested-alert` con el texto exacto y en la carpeta de correos hay **1** archivo nuevo, para ese correo, con una línea de 6 dígitos.
  - TC-067.
  - TC-105: `page.route` responde a `/api/login/code` con **503** `{"error":"EMAIL_SEND_FAILED"}`. Se ve `request-error-alert` exacto, **no** se ve `code-requested-alert`, y el foco queda en el botón.
  - Estado 2, con la respuesta retenida: "Enviando…", `aria-busy`, y un segundo clic y Enter no mandan otra petición (1 petición).
  - TC-075 con `request.post`: los 4 encabezados de D-026 en 200, 400 `INVALID_EMAIL` y 400 `INVALID_BODY`, y en `GET /login`.
  - Antes de cada prueba, el tester vacía las tablas de acceso (§5.8).
  - **Rojo esperado:** `/api/login/code` no existe (404) y el botón no hace nada: no aparece "Enviando…", ni `email-error`, ni `code-requested-alert`, y no se escribe ningún archivo de correo.
- **TC-076 (lo corre el Manager):** búsqueda de valores de §7.2 (correo autorizado y `RESEND_API_KEY`): 0 resultados. Entrega real: el usuario pide desde la previsualización y el correo llega (§2.5). **Lo que solo confirma el dispositivo** (F-003 §5.7: carpeta de Gmail, remitente "ShortApp", código en su propia línea, selección con un toque) queda en `evidence/lote-4/dispositivo.md`. "Con otro correo no llega nada": el Manager revisa en el panel de Resend que solo salió 1 correo.
- **Comportamiento con tiempo:** si Resend no responde en **10 s**, el envío se corta (`AbortSignal.timeout(10_000)`) y la respuesta es 503 `EMAIL_SEND_FAILED`.
- **Condiciones defensivas:** (a) Resend responde con error (cupo, clave) → **alcanzable**, prueba del coder con cliente falso; (b) carpeta de correo de pruebas sin permiso de escritura → **no alcanzable** en la CI ni en el portátil (la crea el propio envío con `mkdir` recursivo); sin prueba propia.
- **Terminado:** pruebas del paso en verde. Correo recibido en el Gmail desde la previsualización, con evidencia.

### P-5 — Límite de envíos
- **Feature y casos:** F-003 · TC-065 (parte "no cuentan para el límite"), TC-069, TC-070, TC-071, TC-072, TC-075 (parte aviso de espera), TC-102, TC-103, TC-108. Estados 5, 6 y 7 de F-003 §5.2.
- **Capa:** regla de acceso (datos + lógica + servidor) + pantalla (avisos).
- **Archivos:**
  - Modificar `web/src/db/schema.ts`: tabla `access_code_requests` (§5.5). Migración con etiqueta **`create_access_code_requests`**.
  - Crear `web/src/server/auth/code-request-limits.ts` → `checkCodeRequestLimits` y `recordCodeRequest` (§5.1, §5.3). **Entra en la mutación: sí.**
  - Modificar `request-access-code-handler.ts`: revisa los límites después del formato y registra el pedido aceptado (orden de §5.4).
  - Modificar `LoginScreen.tsx` (respuestas 429 → avisos, §5.10 punto 3), `texts.ts` y `styles.css` (si hace falta).
  - Prueba del coder: `code-request-limits.test.ts` (los bordes de §5.3).
- **Prueba que va primero:**
  - Coder: `code-request-limits.test.ts`. **Rojo esperado:** el módulo no existe; con funciones vacías (siempre `null`) fallan los casos en el límite.
  - Tester: `web/tests/acceptance/integration/request-code-limits.test.ts` (TC-065, parte del límite; TC-069 a TC-071, TC-102, TC-103 y TC-108, con `now` fijo y contando mensajes enviados, filas de `access_codes` y que el código pendiente sigue pendiente). En `request-code.spec.ts`, TC-072, más los estados 6 y 7 con `page.route` que responde el 429 exacto, y el encabezado de TC-075 en el 429. **Rojo esperado:** hoy un segundo pedido inmediato responde 200 y envía otro correo: falla el 429 `CODE_REQUEST_TOO_SOON`, falla "0 correos nuevos" y no aparece `code-wait-alert`.
  - **Prueba que pasa antes del código (justificada):** en TC-065, "justo después de los inválidos, un pedido válido se acepta" ya pasa en P-3, porque todavía no hay límite. Se queda: vigila que los inválidos no cuenten.
- **Lecciones:** L-060 (el día es el del cupo de Resend, en UTC). TC-103 usa `new Date("2027-01-01T23:59:59.000Z")` y `new Date("2027-01-02T00:00:00.000Z")`.
- **Condiciones defensivas:** dos pedidos a la vez podrían pasar los dos el límite de 1 por minuto → **casi inalcanzable** (la pantalla manda una sola petición, y es un solo dueño). Sin prueba; se anota como riesgo R-9.
- **Terminado:** pruebas del paso en verde. En la previsualización, el usuario pide dos veces seguidas y ve el aviso de espera, y no llega un segundo correo.

### P-6 — Pantalla para escribir el código
- **Feature y casos:** F-003 · TC-058 (completo), TC-061, estados 9, 10 y 11. F-004 · estado 1 y la estructura de §5.1 (todavía sin enviar).
- **Capa:** pantalla.
- **Archivos:**
  - Crear `web/src/ui/SentToEmail.tsx`: etiqueta "Correo", el correo escrito (`overflow-wrap: anywhere`) y **Cambiar correo** (`type="button"`).
  - Modificar `LoginScreen.tsx`: el paso 2 completo (mensaje neutro, `SentToEmail`, formulario `verify-code-form` con "Código de acceso", su ayuda y **Entrar**). **En este paso Entrar no hace nada** (solo `preventDefault`). **Cambiar correo** vuelve al paso 1 (§5.10 punto 5).
  - Modificar `texts.ts` (de §6.2: las etiquetas, la ayuda, `Cambiar correo` y `Entrar`) y `styles.css` (`Button` `link`, `SentToEmail`, celular).
- **Reescribe campos** (regla 13): **Cambiar correo** vuelve a poner el correo escrito en "Correo" (el valor que había, sin cambios) y **vacía** "Código de acceso". **Selección:** ninguna; el cursor queda al **final** de "Correo" (`setSelectionRange(largo, largo)`). **Deshacer y rehacer:** no se ofrece. El valor lo pone React, así que Ctrl+Z no lo recupera (comportamiento del navegador; sin prueba).
- **Prueba que va primero (tester):** en `request-code.spec.ts`:
  - TC-058 completo: `sent-to-email-value` = el correo sin los espacios de los extremos y `change-email-button` visible; foco en `access-code-input`.
  - TC-061: con `otra.persona@gmail.com`, el texto visible de `main` es igual al del autorizado salvo el correo escrito. Con otro correo, no se escribe ningún archivo de correo.
  - Estado 10: correo de 254 caracteres; `scrollWidth` ≤ ancho de la ventana y el correo queda dentro de su tarjeta (L-054).
  - Estado 11: **Cambiar correo** deja `email-input` con el valor escrito, sin avisos, con el foco en él y el cursor al final, y **no** sale ninguna petición (L-022).
  - Atributos de "Código de acceso" (§5.9).
  - Capturas de los estados 9, 10 y 11 (F-003) y 1 (F-004).
  - **Rojo esperado:** en P-5, el paso 2 solo tiene el mensaje neutro: no existen `sent-to-email-value`, `change-email-button` ni `access-code-input`.
- **Terminado:** pruebas del paso en verde. Capturas para la revisión visual.

### P-7 — Validar el código e iniciar sesión
- **Feature y casos:** F-004 · TC-082, TC-083 (rechazo), TC-084, TC-085 (rechazo), TC-086, TC-087 (formas), TC-094, TC-099 (tipo de contenido), TC-100 (respuestas de la ruta: sesión abierta, código no válido, forma inválida, tipo rechazado). F-003 · TC-068, TC-107.
- **Capa:** lógica + servidor.
- **Archivos:**
  - Crear `web/src/server/auth/verify-access-code.ts` → `verifyAccessCode` (§5.1). **Entra en la mutación: sí.**
  - Crear `web/src/server/auth/session-cookie.ts` → `SESSION_COOKIE_NAME`, `buildSessionCookie` y `readSessionToken` (§5.1, §5.6). **Entra en la mutación: sí.**
  - Crear `web/src/server/auth/verify-access-code-handler.ts` → `verifyAccessCodeHandler` (§5.4). **Entra en la mutación: sí.**
  - Crear `web/src/app/api/login/verify/route.ts` → `POST` que llama a `verifyAccessCodeHandler(request, { db: getDb(), hashSecret: process.env.AUTH_HASH_SECRET })`, con `getDb()` dentro de un `try` igual que en P-4 (500 `INTERNAL_ERROR`).
  - Pruebas del coder: `verify-access-code.test.ts`, `session-cookie.test.ts`.
- **Prueba que va primero:**
  - Coder: `verify-access-code.test.ts` (código pendiente, usado, anulado, vencido en `expires_at` exacto, forma inválida con espacios y tabuladores en los extremos) y `session-cookie.test.ts` (cadena exacta con y sin `Secure`; leer el token de un encabezado `Cookie` con varias cookies). **Rojo esperado:** los módulos no existen; con funciones vacías fallan los resultados esperados.
  - Tester: `web/tests/acceptance/integration/verify-code.test.ts`, contra `requestAccessCodeHandler` (para tener un código conocido con `generateCode`) y `verifyAccessCodeHandler`, con `now` fijo. Después de cada caso cuenta las filas de `sessions` y mira `used_at`. TC-094 busca el token de la cookie en todas las filas. TC-107 completo (con el código anulado por la falla y el pedido aceptado en t = 2 min 1 s). En `web/tests/acceptance/e2e/verify-code.spec.ts`, TC-100 con `request.post` (los 4 encabezados en 200, 400 `INVALID_CODE`, 400 `INVALID_CODE_FORMAT` y 400 `INVALID_BODY`). **Rojo esperado:** `verifyAccessCodeHandler` no existe y `/api/login/verify` responde 404: no hay 200 con `Set-Cookie`, ni 400, ni filas en `sessions`.
- **Condiciones defensivas:** el mismo código enviado dos veces a la vez → **alcanzable** en teoría. Lo ataja la marca atómica de "usado" (§5.1, `verifyAccessCode` paso 3): solo una de las dos abre sesión. Prueba del coder con `Promise.all` (con PGlite en serie, prueba la regla, no la carrera real).
- **Terminado:** pruebas del paso en verde.

### P-8 — Panel con sesión y retiro de la clave temporal
- **Feature y casos:** F-004 · TC-077, TC-078, TC-079, TC-080, TC-081, TC-091 (código no válido y forma inválida en pantalla), TC-092, TC-093, TC-095, TC-096, TC-097, TC-098, TC-100 (pantalla del código y panel), TC-106. Estados 2, 3, 4, 5, 7 y 8 de F-004 §5.2.
- **Capa:** acceso (servidor + pantalla) + secretos + cadena de entrega.
- **Archivos:**
  - Modificar `web/src/server/auth/session.ts` → agregar `findValidSession` (§5.1). **Entra en la mutación: sí.**
  - Reescribir `web/src/proxy.ts`: con sesión válida sigue al panel; sin ella, 307 a `/login` (§5.4). Mismo `matcher`.
  - Modificar `web/src/server/links/create-link-handler.ts`: el acceso pasa de `isAuthorized` a `findValidSession`. Dependencias `{ db, hashSecret, now?, generateCode? }`. Sin sesión: 401 `UNAUTHORIZED` **sin** `WWW-Authenticate` (§5.4).
  - Modificar `web/src/app/api/links/route.ts`: pasa `hashSecret: process.env.AUTH_HASH_SECRET` en lugar de `adminUser` y `adminKey`. **DT-005 (pregunta 3):** la llamada a `getDb()` entra en un `try` que, si lanza, responde 500 `{"error":"INTERNAL_ERROR"}` con `Cache-Control: no-store`. Igual en `web/src/app/[shortCode]/route.ts`, con la página "No se pudo abrir el enlace" (500). **DT-015**, que va "junto con DT-005": pruebas del coder del filtro de forma de `open-short-link-handler.ts` (con la base cerrada, un código con otra forma da **404**, no 500) y del `target` de `onConflictDoNothing` en `create-link.ts`.
  - Modificar `LoginScreen.tsx`: envío de **Entrar** con `fetch("/api/login/verify", …)` y respuestas de §5.10 (punto 6). Con 200, `window.location.assign("/admin")`.
  - Modificar `texts.ts`: agregar de §6.2 `Entrando…`, el error de CA-32, el de CA-33 y el error general del paso 2 (el de bloqueo llega en P-9). **Quitar** `accessDenied` (ya no se usa).
  - Modificar `web/src/server/links/create-link-handler.test.ts` (coder): entra con una sesión creada con `createSession`; el caso 401 ya no espera `WWW-Authenticate`.
  - Modificar `web/.env.example`: quitar `ADMIN_USER` y `ADMIN_KEY`.
  - **Archivos que se retiran (los borra el Manager con `git rm` al cierre del lote; el coder y el tester no pueden borrar):** `web/src/server/admin-auth.ts`, `web/src/server/admin-auth.test.ts`, `web/tests/acceptance/e2e/admin-access.spec.ts`, `web/tests/acceptance/e2e/admin-access-checks.ts`, `web/tests/acceptance/e2e/admin-access.captures.spec.ts`. Antes de borrarlos, el Manager confirma con `git grep -n "admin-auth\|admin-access-checks"` que nada más los importa. Con esto se cierran **DT-006** (sin límite de intentos para la clave) y **DT-011** (valor `Basic realm` repetido).
  - **Pruebas del tester que cambian su forma de entrar** (la lista sale de la búsqueda del architect, `reports/architect.md`, "Pruebas que cambian"): en integración, `create-link-support.ts`, `create-link-cases.ts` (TC-007 y TC-008 se quitan; los reemplazan TC-079 a TC-081), `duplicates-cases.ts`, `open-link-cases.ts`, `review-round-2-cases.ts` y `short-code-cases.ts` pasan de `adminUser` y `adminKey` a `hashSecret` con una sesión de `createSession`. En E2E, `admin-access-form.spec.ts`, `shorten.spec.ts`, `shorten-form.spec.ts`, `shorten-form-checks.ts`, `shorten-checks.ts` (el contrato 401 sin `WWW-Authenticate`), `review-round-1-checks.ts`, `review-round-2-checks.ts`, los `*.captures.spec.ts` del panel y `published-journey*.ts` pasan de `httpCredentials` a la cookie de sesión de §5.8. `open-link-checks.ts:87` y `published-journey-checks.ts:133` pasan a exigir lo de CA-39 (respuesta igual con y sin sesión; respuesta sin `Set-Cookie`). **DT-004:** al cambiar `shorten.captures.spec.ts`, los estados 4, 11, 12 y 13 de F-001 se alcanzan con el teclado (L-040).
- **Prueba que va primero (tester):**
  - `web/tests/acceptance/integration/session-access.test.ts`: TC-079, TC-080 (token inventado de 43 caracteres `[A-Za-z0-9_-]`), TC-081 (encabezado `Authorization: Basic` con usuario y clave de prueba, sin cookie: la misma respuesta que sin nada), TC-092 y TC-106 (con `now`), contando enlaces.
  - `web/tests/acceptance/e2e/session-access.spec.ts`:
    - TC-077, recorrido local con el código leído de la carpeta de correos.
    - TC-078: `GET /admin` sin cookie → 307 a `/login`, sin `WWW-Authenticate`, y se ve `h1` "Entrar al panel".
    - TC-091: textos exactos de código no válido y forma inválida.
    - TC-093: sesión creada con `now` de hace 8 días.
    - TC-096 y TC-097: con `request`, con y sin cookie; mismo 307, mismo `Location`, `Cache-Control: no-store`, sin `Set-Cookie`, y `sessions` sin cambios.
    - TC-098: L-050, con sesión; respuesta 401 `UNAUTHORIZED`, porque `SameSite=Lax` no manda la cookie, y 0 enlaces nuevos.
    - TC-100: `GET /admin` con sesión y `GET /login`, los 4 encabezados.
    - Estado 2 de F-004 (una sola petición; **Cambiar correo** con `aria-disabled`) y estado 5 (200 dígitos: `scrollWidth` ≤ ventana).
  - **Rojo esperado:** hoy `/admin` sin clave responde **401 con `WWW-Authenticate`** (no 307 a `/login`). `POST /api/links` sin clave responde 401 **con** `WWW-Authenticate`. Una cookie de sesión válida no sirve: `/admin` sigue en 401 y crear da 401. **Entrar** no hace nada. Fallan TC-077 a TC-081, TC-092, TC-093 y TC-106.
  - **Prueba que pasa antes del código (justificada):** TC-097 (la redirección ya responde igual y no toca `sessions`). Se queda: vigila que la redirección nunca abra ni alargue una sesión.
- **Lecciones:** L-042 (nunca mostrar en una aserción el valor del token ni de `Authorization`: se compara su presencia o su huella), L-044 (`browser.newContext()` hereda `use`: el navegador sin sesión se arma sin cookie y se comprueba que no la manda), L-050 (envío desde otro sitio), L-051.
- **Reglas de carpeta o configuración:** `proxy.ts` sigue siendo **uno solo**, al lado de `app/`. Corre en Node.js y no admite `runtime` (Context7, Next.js 16). El `matcher` sigue siendo `["/admin", "/admin/:path*"]`: `/login`, `/api/login/*` y la redirección no pasan por él.
- **Terminado:** pruebas del paso en verde, con la suite completa (regresión de VS-001 con sesión). En la previsualización: abrir el panel lleva a "Entrar al panel", sin ventana de usuario y clave. Con el código del Gmail entra y acorta, y la dirección corta abre en incógnito (§2.5). TC-095: la búsqueda de nombres de §7.2 da 0 resultados, y el Manager deja captura de que `ADMIN_USER` y `ADMIN_KEY` ya no están en Vercel Preview ni en `ci.yml`.

### P-9 — Bloqueo tras 5 códigos equivocados
- **Feature y casos:** F-004 · TC-083 (conteo de 0 a 1), TC-085 (cuenta como intento), TC-087 (el conteo sigue en 0), TC-088, TC-089, TC-090, TC-091 (bloqueo en pantalla), TC-099 (el conteo no cambia), TC-100 (respuesta de bloqueo), TC-101. Estado 6 de F-004 §5.2.
- **Capa:** regla de acceso (datos + lógica) + pantalla (aviso).
- **Archivos:**
  - Modificar `web/src/db/schema.ts`: tabla `login_lockout` (§5.5). Migración con etiqueta **`create_login_lockout`**.
  - Crear `web/src/server/auth/login-lockout.ts` → `checkLockout`, `registerFailedAttempt` y `resetFailedAttempts` (§5.1). **Entra en la mutación: sí.**
  - Modificar `verify-access-code.ts` (orden de §5.1) y `verify-access-code-handler.ts` (`locked` → 429 `LOGIN_LOCKED`).
  - Modificar `LoginScreen.tsx` (429 → `login-locked-alert`, sin borde rojo en el campo) y `texts.ts`.
  - Prueba del coder: `login-lockout.test.ts`.
- **Prueba que va primero:**
  - Coder: `login-lockout.test.ts` (4 → sin bloqueo; 5 → `locked_until = now + 900 000 ms`; en `locked_until − 1 ms`, bloqueado; en `locked_until`, libre y conteo en 0). **Rojo esperado:** el módulo no existe; con funciones vacías nunca hay bloqueo.
  - Tester: `web/tests/acceptance/integration/login-lockout.test.ts` (los `TC` del paso, con `now`, leyendo `failed_attempts` y `locked_until` de la tabla `login_lockout`). En `session-access.spec.ts`, TC-091 (bloqueo tras 5 equivocados: texto exacto, foco en **Entrar**, campo sin `aria-invalid`) y el encabezado de TC-100 en el 429. **Rojo esperado:** hoy el 5.º equivocado responde 400 `INVALID_CODE` y el código pendiente abre sesión después: falla el 429 `LOGIN_LOCKED` y la tabla `login_lockout` no existe.
- **Terminado:** pruebas del paso en verde. Prueba a mano del usuario en la previsualización (§2.5).

### P-10 — Prueba de punta a punta publicada
- **Feature y casos:** F-003, F-004 · `JOURNEY-2`, que corre contra la previsualización TC-077, TC-078 y TC-096. Más la evidencia de TC-076 y TC-095.
- **Capa:** prueba de punta a punta.
- **Archivos:**
  - Reescribir (tester) `web/tests/acceptance/e2e/published-journey.spec.ts` y `published-journey-checks.ts` → `JOURNEY-2 — pedir el código, entrar, acortar y abrir sin sesión`:
    - abrir `/admin` sin cookie y llegar a `/login`;
    - pedir el código con `AUTHORIZED_EMAIL`;
    - leer el código como dice §5.7: de la carpeta de correos si no hay `BASE_URL`, o de la API de Resend si lo hay;
    - escribirlo y ver "Acortar un enlace";
    - acortar una dirección **única por corrida**;
    - abrir la `shortUrl` en un contexto **sin** cookie y llegar a la dirección larga.
  - Evidencia en `_project/slices/VS-002/evidence/lote-9/`.
- **Prueba que va primero:** `JOURNEY-2` se escribe cuando todo lo que recorre ya existe, así que su rojo es **de control**. El Manager la corre una vez contra la previsualización con `RESEND_READ_API_KEY` vacía a propósito en la terminal: debe **fallar** en "leer el código" (la prueba lanza `RESEND_READ_API_KEY_MISSING`), sin llegar a "Acortar un enlace". Con la clave, pasa. Las dos corridas quedan en la evidencia.
- **Cómo corre (lo corre el Manager):** `cd web` y luego `npx playwright test tests/acceptance/e2e/published-journey.spec.ts`, con `BASE_URL` = la dirección de la previsualización y `RESEND_READ_API_KEY` y `AUTHORIZED_EMAIL` desde `web/.env.local`. **Antes**, comprobar que pasó más de 1 minuto desde el último pedido (A-012).
- **Recorrido a mano** (lo hace el usuario): con el Gmail real, en el portátil y en el celular. Lo que solo confirma el dispositivo (F-003 §5.7 y F-004 §5.7) va a `evidence/lote-9/dispositivo.md`.
- **Terminado:** `JOURNEY-2` en verde contra la previsualización, más su rojo de control. TC-076 con 0 resultados. Evidencia del recorrido a mano entregada.

### P-11 — Peticiones a la vez (ronda 1 de cierre, aprobada por el usuario el 2026-12-11)
- **Origen:** BRK-U-6/BRK-C-2, BRK-U-7/BRK-C-3 y BRK-U-8/BRK-C-1 (`reports/clasificacion-9c.md`). Con peticiones simultáneas, cada regla **revisa** y después **anota**, y todas las de la ráfaga pasan la revisión: 25 pedidos → 25 correos (C-020), 10 códigos pendientes que sirven (C-016) y 20 códigos probados con el bueno entrando tras 19 equivocados (A-008, C-011). Reemplaza lo que decían R-9 y las "condiciones defensivas" de P-2 y P-5.
- **Capa:** regla de acceso (datos + lógica). Sin cambios de pantalla, rutas, códigos HTTP, textos ni tablas.
- **Contrato (§5.1, nuevo):**
  - Crear `web/src/server/auth/access-lock.ts` → `withAccessLock<T>(db: Db, fn: (tx: Db) => Promise<T>): Promise<T>`: abre **una transacción**, toma primero `pg_advisory_xact_lock(<clave fija del proyecto, una constante entera>)` y corre `fn(tx)`. El candado es **uno solo** para pedir y para comprobar códigos, y se suelta al terminar la transacción. **Dentro de `fn` toda consulta usa `tx`, nunca `db`:** con el grupo de conexiones lleno de peticiones esperando el candado, una consulta por `db` se quedaría esperando para siempre. **Entra en la mutación: sí.**
  - `requestAccessCodeHandler`: desde `checkCodeRequestLimits` hasta `recordCodeRequest` (incluidos `createAccessCode`, el envío y la anulación si el envío falla) corre dentro de `withAccessLock`, para el correo autorizado y para cualquier otro. Configuración, cuerpo y formato siguen antes y fuera del candado. Las respuestas de §5.4 no cambian.
  - `verifyAccessCode`: después de la forma (que sigue fuera y no cuenta), los pasos (2) a (5) de §5.1 corren dentro de `withAccessLock`.
  - `createAccessCode`, `checkCodeRequestLimits`, `recordCodeRequest`, `checkLockout`, `registerFailedAttempt`, `resetFailedAttempts` y `createSession` no cambian de firma: reciben el `tx` como `db`.
- **Resultado esperado con peticiones a la vez** (contra PostgreSQL real): N pedidos válidos en el mismo minuto → **1** aceptado y enviado, los demás 429 `CODE_REQUEST_TOO_SOON`, y **1** fila en `access_code_requests`; como máximo **1** código pendiente; N códigos equivocados a la vez → `failed_attempts` = **5** y bloqueo, los demás `locked`; el código bueno enviado detrás de 5 o más equivocados → `locked` (429 `LOGIN_LOCKED`).
- **Pruebas (grupo `pg` de Vitest, §5.8):**
  - Tester: `web/tests/acceptance/concurrency/*.test.ts`, contra `requestAccessCodeHandler` y `verifyAccessCode` con un grupo de conexiones `pg` propio contra `DATABASE_URL` (≥ 20 conexiones abiertas antes de la ráfaga, `connectionTimeoutMillis` < límite de la prueba, L-083), vaciando las 4 tablas de acceso antes de cada caso. Las reproducciones de los breakers (`reports/breaker-code.md` y `reports/breaker-user.md`, "ronda 1") son el punto de partida. **Rojo esperado:** el de los breakers (25/10 correos, 10 códigos que sirven, 20 probados, `signedIn`).
  - Coder: `web/src/server/auth/access-lock.pg.test.ts` (dos `withAccessLock` a la vez no se solapan; un error dentro de `fn` suelta el candado y se propaga).
  - La CI corre `npm run test:pg` después de `npm run db:migrate`. En el portátil, `npm run test:pg` usa `DATABASE_URL` de `web/.env.local` (rama `dev`). `npm test` (grupo `unit`) no cambia.
- **Estimación: ~40 líneas** (`access-lock.ts` ~15, envolver los dos flujos ~25). Nivel: **Alto** (acceso, datos).
- **Terminado:** grupo `pg` en verde en el portátil y en la CI; suite completa sin cambios de cifras salvo las nuevas.

---

## 4. Lotes

| Lote | Pasos | Estimación | Cierre del lote |
|---|---|---|---|
| **1** | P-1 | **Estimación: ~120 líneas** · referencia: `ShortenForm.tsx` (185 líneas reales, dos campos y envío) y L-031 (+50 % en pantallas). Aquí: `login/page.tsx` ~20, `LoginScreen.tsx` paso 1 ~45, `TextField.tsx` +8 netas, textos ~8, estilos ~15 = ~80 × 1,5 | `LOGIN-1` y `shorten-form.spec.ts` en verde; capturas del estado 1; DT-013 |
| **2** | P-2 | **Estimación: ~100 líneas** · referencia: P-5 de VS-001 (estimado ~65: `schema.ts` ~25, `client.ts` ~20, `test-db.ts` ~20). Aquí: `schema.ts` +25, `secret-hash.ts` ~10, `access-code.ts` ~35, `session.ts` ~15 = ~85, +20 % por lógica (L-031: el lote 5 de VS-001 midió 211 contra ~170) | Pruebas del coder en verde; migración en la CI y en la previsualización |
| **3** | P-3 | **Estimación: ~130 líneas** · referencia: `create-link-handler.ts` (69 líneas reales) y `validate-link-input.ts`. Aquí: `json.ts` ~20 (movido), `email.ts` ~25, `request-access-code-handler.ts` ~50, `access-code-email.ts` ~12 = ~107, +20 % | Integración de P-3 en verde |
| **4** | P-4 | **Estimación: ~165 líneas** · referencia: el envío de `ShortenForm.tsx` (~45 líneas para 4 respuestas) y `Alert.tsx` (40). Aquí: servidor `email-sender.ts` ~40, `route.ts` ~12, textos ~10; pantalla: envío ~45, `Alert` `info` ~12, estilos ~8 = 65 × 1,5. **Es el lote más cerca del límite:** si al cerrar pasa de 200, el coder lo avisa y no se parte P-4 sin aprobación | `request-code.spec.ts` en verde; correo real en el Gmail |
| **5** | P-5 | **Estimación: ~95 líneas** · referencia: `create-link.ts` (~30 estimado en VS-001). Aquí: `code-request-limits.ts` ~40, `schema.ts` +6, manejador +8, pantalla ~15 × 1,5, textos ~4 | Integración y E2E de P-5 en verde |
| **6** | P-6 | **Estimación: ~140 líneas** · referencia: `ShortUrlResult.tsx` (bloque con botón y estado) y L-031. Aquí: `SentToEmail.tsx` ~25, paso 2 en `LoginScreen.tsx` ~45, estilos ~20, textos ~5 = ~95 × 1,5 | `request-code.spec.ts` (P-6) en verde; capturas |
| **7** | P-7 | **Estimación: ~145 líneas** · referencia: `create-link-handler.ts` (69) más `create-link.ts`. Aquí: `verify-access-code.ts` ~45, `session-cookie.ts` ~20, manejador ~40, `route.ts` ~10 = ~115, +25 % | Integración y E2E de P-7 en verde |
| **8** | P-8 | **Estimación: ~150 líneas** · referencia: `proxy.ts` (32 reales) y el envío de `ShortenForm.tsx`. Aquí: `findValidSession` ~15, `proxy.ts` ~30, `create-link-handler.ts` ~6, rutas y DT-005 ~12, envío de **Entrar** ~45 × 1,5, textos ~8. Las líneas borradas (`admin-auth.ts`, `accessDenied`) no restan | Suite completa en verde (regresión con sesión); archivos retirados borrados; CI en verde; prueba a mano en la previsualización |
| **9** | P-9, P-10 | **Estimación: ~85 líneas** · referencia: `code-request-limits.ts` (P-5). Aquí: `login-lockout.ts` ~40, `schema.ts` +6, cambios en la lógica y el manejador ~10, pantalla ~10 × 1,5, textos ~3. P-10: 0 líneas de la app | Integración y E2E de P-9 en verde; `JOURNEY-2` contra la previsualización con su rojo de control; evidencia del recorrido a mano |

- **Código de la app** (límite de ~200 líneas) = `web/src/` sin los `*.test.ts`, más `web/public/styles.css` (D-008). No cuentan las pruebas, la configuración, las migraciones generadas ni el lockfile.
- **Al cerrar cada lote** (comandos del coder): `npm run lint` → `npm run typecheck` → `npx vitest run` → las E2E del lote con `npx playwright test <archivo>`. La suite completa la corre la CI.
- **Al cerrar la slice:** el Manager compara cada estimación con `git diff --shortstat` del lote ("Métricas de la slice").

---

## 5. Interfaces públicas (contrato)

> El coder respeta estos nombres exactos. El tester escribe sus pruebas **solo** con esta sección y §6, sin leer el código. Rutas relativas a `web/`; el alias `@/` apunta a `web/src/`. Lo de VS-001 que no se nombra aquí sigue igual (plan de VS-001 §5).

### 5.1 Funciones que se prueban
| Archivo · función | Parámetros | Resultado | Errores |
|---|---|---|---|
| `src/server/auth/secret-hash.ts` · `hashSecret(value, secret)` | `value: string`; `secret: string` | `string`: HMAC-SHA256 de `value` con la clave `secret`, en hexadecimal **minúscula** (64 caracteres) | — |
| `src/server/auth/access-code.ts` · `generateAccessCode()` | — | `string` de **exactamente 6** dígitos 0-9: `crypto.randomInt(0, 1_000_000)` con ceros a la izquierda | — |
| `access-code.ts` · `createAccessCode(db, deps)` | `db: Db`; `deps: { now: Date; hashSecret: string; generateCode?: () => string }` (por defecto `generateAccessCode`) | `Promise<{ id: number; code: string; expiresAt: Date }>`. En **una transacción**: pone `voided_at = now` a todo código **pendiente** (§5.5) e inserta el nuevo con `code_hash = hashSecret(code, hashSecret)`, `created_at = now` y `expires_at = now + 10 min` | Errores de la base se propagan |
| `access-code.ts` · `voidAccessCode(db, id, now)` | `db: Db`; `id: number`; `now: Date` | `Promise<void>`: `voided_at = now` en esa fila | Se propagan |
| `src/server/auth/session.ts` · `createSession(db, deps)` | `db: Db`; `deps: { now: Date; hashSecret: string }` | `Promise<{ token: string; expiresAt: Date }>`. `token` = `randomBytes(32)` en `base64url` (43 caracteres). Guarda `token_hash = hashSecret(token, hashSecret)`, `created_at = now` y `expires_at = now + 7 días` (604 800 000 ms) | Se propagan |
| `session.ts` · `findValidSession(db, token, deps)` (P-8) | `token: string \| undefined`; `deps: { now: Date; hashSecret: string \| undefined }` | `Promise<boolean>`: `true` solo si `token` no está vacío, `hashSecret` tiene ≥ 32 caracteres y existe una fila con esa huella y `now < expires_at`. **No** cambia nada (no alarga) | Se propagan |
| `src/server/auth/email.ts` · `parseEmail(input)` | `input: unknown` | `{ ok: true; email: string }` (el correo **sin** espacios ni tabuladores de los extremos, **con sus mayúsculas**) o `{ ok: false }`. Reglas en §5.2 | Nunca lanza |
| `email.ts` · `isAuthorizedEmail(email, authorizedEmail)` | `email: string` (ya leído); `authorizedEmail: string` | `true` si `email.toLowerCase()` = `authorizedEmail.trim().toLowerCase()` | — |
| `src/server/auth/access-code-email.ts` · `buildAccessCodeEmail(to, code)` | `to: string`; `code: string` | `EmailMessage` `{ to, subject, text }` con el asunto y el cuerpo de §6.3 | — |
| `src/server/email/email-sender.ts` · tipos | — | `type EmailMessage = { to: string; subject: string; text: string }` · `type EmailSender = (message: EmailMessage) => Promise<void>` (rechaza si no se pudo enviar) | — |
| `email-sender.ts` · `createResendSender(apiKey, client?)` | `apiKey: string`; `client?` (para pruebas; por defecto `new Resend(apiKey)`) | `EmailSender` que llama a `emails.send({ from: "ShortApp <onboarding@resend.dev>", to, subject, text }, { signal: AbortSignal.timeout(10_000) })` | Rechaza con `Error("EMAIL_SEND_FAILED")` si viene `error` |
| `email-sender.ts` · `createOutboxSender(dir)` | `dir: string` | `EmailSender` que escribe el archivo de §5.7 | Rechaza si no puede escribir |
| `email-sender.ts` · `getEmailSender(env)` | `env: { EMAIL_OUTBOX_DIR?: string; RESEND_API_KEY?: string }` | Carpeta si `EMAIL_OUTBOX_DIR` no está vacía; si no, Resend si `RESEND_API_KEY` no está vacía; si no, un envío que **siempre rechaza** | — |
| `src/server/auth/code-request-limits.ts` · `checkCodeRequestLimits(db, now)` (P-5) | `db: Db`; `now: Date` | `Promise<null \| "DAILY_CODE_LIMIT" \| "HOURLY_CODE_LIMIT" \| "CODE_REQUEST_TOO_SOON">` según §5.3 | Se propagan |
| `code-request-limits.ts` · `recordCodeRequest(db, now)` (P-5) | `db: Db`; `now: Date` | `Promise<void>`: inserta `requested_at = now` | Se propagan |
| `src/server/auth/request-access-code-handler.ts` · `requestAccessCodeHandler(request, deps)` | `request: Request`; `deps: { db: Db; authorizedEmail: string \| undefined; hashSecret: string \| undefined; sendEmail: EmailSender; now?: () => Date; generateCode?: () => string }` | `Promise<Response>` según §5.4 | Nunca lanza |
| `src/server/auth/login-lockout.ts` (P-9) · `checkLockout(db, now)` · `registerFailedAttempt(db, now)` · `resetFailedAttempts(db)` | `db: Db`; `now: Date` | `checkLockout` → `Promise<boolean>` (`true` = bloqueado); si el bloqueo ya terminó, pone el conteo en 0 y `locked_until` en nulo. `registerFailedAttempt` → `Promise<"counted" \| "locked">`: suma 1 **en la base** (`failed_attempts = failed_attempts + 1 … RETURNING`), y al llegar a 5 pone `locked_until = now + 15 min`. `resetFailedAttempts` → conteo 0 y `locked_until` nulo. Crea la fila `id = 1` si no existe | Se propagan |
| `src/server/auth/verify-access-code.ts` · `verifyAccessCode(db, input, deps)` | `input: unknown` (el JSON leído); `deps: { now: Date; hashSecret: string }` | `Promise<{ kind: "signedIn"; token: string; expiresAt: Date } \| { kind: "invalidFormat" } \| { kind: "invalidCode" } \| { kind: "locked" }>`. **Orden:** (1) `code` que no es texto → `""`; se quitan espacios (U+0020) y tabuladores (U+0009) de los extremos; si no es `/^[0-9]{6}$/` → `invalidFormat` (no cuenta). (2) Desde P-9: `checkLockout` → `locked` (no cuenta). (3) Marca como usado, **en una sola sentencia**, el código pendiente con esa huella (`UPDATE … SET used_at = now WHERE code_hash = … AND used_at IS NULL AND voided_at IS NULL AND now < expires_at RETURNING id`). (4) Si marcó uno: desde P-9 `resetFailedAttempts`; `createSession` → `signedIn`. (5) Si no: desde P-9 `registerFailedAttempt`; `"locked"` → `locked`, `"counted"` → `invalidCode`. Antes de P-9 → `invalidCode` | Se propagan |
| `src/server/auth/verify-access-code-handler.ts` · `verifyAccessCodeHandler(request, deps)` | `request: Request`; `deps: { db: Db; hashSecret: string \| undefined; now?: () => Date }` | `Promise<Response>` según §5.4 | Nunca lanza |
| `src/server/auth/session-cookie.ts` · `SESSION_COOKIE_NAME` | — | `"shortapp_session"` | — |
| `session-cookie.ts` · `buildSessionCookie(token, options)` | `token: string`; `options: { secure: boolean }` | `string` exacta: `shortapp_session=<token>; Path=/; Max-Age=604800; HttpOnly; SameSite=Lax`, más `; Secure` al final si `secure` | — |
| `session-cookie.ts` · `readSessionToken(cookieHeader)` | `cookieHeader: string \| null` (el encabezado `Cookie`) | El valor de `shortapp_session`, o `undefined` | Nunca lanza |
| `src/server/http/json.ts` · `jsonResponse(body, status, extraHeaders?)` · `readJsonBody(request)` | Como hoy en `create-link-handler.ts` (plan de VS-001 §5.4) | `Response` JSON con `Cache-Control: no-store` · `{ body } \| null` (`null` si el tipo de contenido no es `application/json` o el cuerpo no es JSON) | — |
| `src/server/links/create-link-handler.ts` · `createLinkHandler(request, deps)` (cambia en P-8) | `deps: { db: Db; hashSecret: string \| undefined; now?: () => Date; generateCode?: () => string }`. Lee la cookie con `readSessionToken(request.headers.get("cookie"))` y la valida con `findValidSession` usando el mismo `now` | Como en VS-001, salvo el 401 (§5.4) | Nunca lanza |

### 5.2 Reglas del correo (`parseEmail`, F-003 CA-21 y CA-22)
1. Si `input` no es texto, se trata como `""`.
2. Se quitan del inicio y del final **solo** espacios (U+0020) y tabuladores (U+0009).
3. Es **inválido** si lo que queda: está vacío; tiene **más de 254** caracteres (`.length`); no tiene `@` o tiene más de uno; no tiene nada antes del `@`; tiene un carácter antes del `@` fuera de `A-Z a-z 0-9 . _ % + -`; tiene un carácter después del `@` fuera de `A-Z a-z 0-9 - .` (así, un espacio en medio, una tilde, una `ñ`, comillas, `<` o `>` son inválidos); o lo que va después del `@` **no tiene ningún punto**.
4. No hay más reglas. Por ejemplo, `dueno@gmail.` y `dueno@.com` tienen formato válido y reciben la respuesta neutra (borde que espera, §9 R-12).
5. Las variantes de Gmail (`due.no@`, `dueno+algo@`, `@googlemail.com`) son otro correo (`isAuthorizedEmail` da `false`).

### 5.3 Reglas del límite de envíos (`checkCodeRequestLimits`, C-020, A-012, A-013)
- Cuentan solo las filas de `access_code_requests`, que guardan **los pedidos aceptados**: con el autorizado y envío correcto, o con otro correo de formato válido. **No** se guardan los de formato inválido, los rechazados por límite ni los de envío fallido.
- Se revisa en este orden y se devuelve el **primero** que aplica (el aviso más largo primero):
  1. `DAILY_CODE_LIMIT` si hay **20 o más** pedidos con `requested_at >= ` las 00:00:00.000 UTC del día de `now`.
  2. `HOURLY_CODE_LIMIT` si hay **10 o más** con `requested_at > now − 60 min`.
  3. `CODE_REQUEST_TOO_SOON` si hay **alguno** con `requested_at > now − 60 s`.
- Bordes: a los 60 s exactos ya se acepta; el de t = 0 deja de contar para la hora en t = 60 min exactos; a las 00:00:00 UTC empieza otro día.

### 5.4 Rutas y respuestas HTTP exactas
**Toda** respuesta de la app lleva los 4 encabezados de D-026 (`X-Frame-Options: DENY` · `Content-Security-Policy: frame-ancestors 'none'` · `X-Content-Type-Options: nosniff` · `Referrer-Policy: strict-origin-when-cross-origin`), que pone `web/next.config.ts`. **No** aparecen en las pruebas que llaman al manejador directamente: se comprueban con `request` de Playwright contra el servidor (como SEC-1 de VS-001). Ninguna respuesta lleva `WWW-Authenticate` desde P-8.

**`POST /api/login/code`** (pedir un código; P-3 manejador, P-4 ruta). Acepta **solo** `Content-Type: application/json`: se compara el tipo antes del primer `;`, sin espacios y sin distinguir mayúsculas; `application/json; charset=utf-8` vale. Cuerpo `{ "email": string }`. Respuestas JSON con `Cache-Control: no-store`. **Orden:** configuración → cuerpo → formato → límites (P-5) → autorizado o no.
| Caso | Código | Cuerpo exacto | Qué guarda o envía |
|---|---|---|---|
| Falta `AUTHORIZED_EMAIL` o está vacía (también si solo tiene espacios o tabuladores), o `AUTH_HASH_SECRET` falta o tiene < 32 caracteres | 500 | `{"error":"INTERNAL_ERROR"}` | Nada |
| Sin `Content-Type`, otro tipo, o cuerpo que no es JSON | 400 | `{"error":"INVALID_BODY"}` | Nada |
| Correo con formato inválido (§5.2), también un cuerpo JSON que no es un objeto (`null`, `[]`, `5`, `"texto"`: `email` se lee como `""`) | 400 | `{"error":"INVALID_EMAIL"}` | Nada; no cuenta para el límite |
| Límite (P-5, §5.3) | 429 | `{"error":"DAILY_CODE_LIMIT"}` · `{"error":"HOURLY_CODE_LIMIT"}` · `{"error":"CODE_REQUEST_TOO_SOON"}` | Nada; el código pendiente sigue pendiente |
| **Aceptado**, correo autorizado, envío correcto | **200** | `{"email":"<lo escrito sin espacios ni tabuladores de los extremos, con sus mayúsculas>"}` | 1 código pendiente nuevo (el anterior, anulado); 1 correo **a `AUTHORIZED_EMAIL` sin espacios de los extremos**; 1 pedido registrado (P-5) |
| **Aceptado**, otro correo de formato válido | **200** | Igual: `{"email":"<lo escrito, sin espacios ni tabuladores de los extremos>"}` | 0 códigos, 0 correos; 1 pedido registrado (P-5). **No** anula el código pendiente del autorizado: sigue sirviendo |
| Correo autorizado y el envío falla (Resend con error, 10 s sin respuesta, o sin clave) | 503 | `{"error":"EMAIL_SEND_FAILED"}` | El código nuevo queda **anulado** (`voidAccessCode`) y el anterior también: **ningún** código pendiente. No cuenta para el límite |
| Error inesperado (base caída) | 500 | `{"error":"INTERNAL_ERROR"}` | — |

"La misma respuesta" para el autorizado y para otro correo (CA-20, TC-060, TC-064) significa: el mismo código 200, los mismos encabezados y un cuerpo con la misma forma, `{"email": <lo escrito sin espacios de los extremos>}`. Con el mismo texto escrito, el cuerpo es idéntico byte a byte.

**`POST /api/login/verify`** (entrar con el código; P-7, bloqueo en P-9). Mismo tipo de contenido aceptado. Cuerpo `{ "code": string }`. Respuestas JSON con `Cache-Control: no-store`. **Orden:** configuración → cuerpo → forma → bloqueo (P-9) → código.
| Caso | Código | Cuerpo exacto | Efecto |
|---|---|---|---|
| `AUTH_HASH_SECRET` falta o tiene < 32 caracteres | 500 | `{"error":"INTERNAL_ERROR"}` | Nada |
| Sin `Content-Type`, otro tipo, o no es JSON | 400 | `{"error":"INVALID_BODY"}` | No cuenta como intento |
| Forma inválida (no son 6 dígitos 0-9 tras quitar espacios y tabuladores de los extremos) | 400 | `{"error":"INVALID_CODE_FORMAT"}` | No cuenta como intento |
| Bloqueado: el 5.º equivocado o cualquier código durante los 15 min (P-9) | 429 | `{"error":"LOGIN_LOCKED"}` | No abre sesión |
| Código que no es el pendiente vigente (equivocado, usado, anulado, vencido con `now >= expires_at`, o sin ningún pendiente) | 400 | `{"error":"INVALID_CODE"}` | Cuenta como intento (P-9) |
| **Código pendiente vigente** | **200** | `{"status":"SIGNED_IN"}` | Encabezado `Set-Cookie: buildSessionCookie(token, { secure })`, con `secure = (new URL(request.url).protocol === "https:")`; el código queda usado; 1 sesión nueva; conteo de intentos en 0 (P-9) |
| Error inesperado | 500 | `{"error":"INTERNAL_ERROR"}` | — |

**`GET /admin`** (`src/proxy.ts`, P-8). Lee `request.cookies.get("shortapp_session")` y llama a `findValidSession(getDb(), token, { now: new Date(), hashSecret: process.env.AUTH_HASH_SECRET })`.
- Sesión válida → sigue al panel, **200** (como en VS-001).
- Sin sesión, sesión inventada, vencida, secreto ausente o la base falla (se **falla cerrado**, pregunta 6) → **307** a `/login` (`Location` relativo `/login` y el destino como cuerpo: así lo emite Next 16.4.5 desde `proxy.ts` y no se puede cambiar; ajuste aprobado por el usuario el 2026-12-11, pregunta 1 del tester en el lote 8), `Cache-Control: no-store`. Sin `WWW-Authenticate`. Un encabezado `Authorization: Basic …` no cambia nada (TC-081, CA-38).

**`GET /login`** (P-1): **200**, la pantalla de entrada. No exige sesión. Con una sesión vigente muestra lo mismo (borde que espera, VS-003).

**`POST /api/links`** (cambia en P-8). Orden: **sesión** → cuerpo → validación → creación.
| Caso | Código | Encabezados | Cuerpo exacto |
|---|---|---|---|
| Sin cookie `shortapp_session`, token inventado, sesión vencida (`now >= expires_at`), secreto ausente, o solo `Authorization: Basic` | **401** | `Cache-Control: no-store` · **sin** `WWW-Authenticate` | `{"error":"UNAUTHORIZED"}` · 0 enlaces |
| Con sesión válida | Igual que en VS-001 (201, 400 `INVALID_BODY`, 400 `VALIDATION_FAILED`, 409, 500) | — | — |
| **DT-005 (pregunta 3):** sin `DATABASE_URL` | 500 | `Cache-Control: no-store` | `{"error":"INTERNAL_ERROR"}` |
| Con cookie, la base falla al buscar la sesión (aprobado por el usuario el 2026-12-11, pregunta 2 del tester en el lote 8) | 500 | `Cache-Control: no-store` · **sin** `WWW-Authenticate` | `{"error":"INTERNAL_ERROR"}` · 0 enlaces |

**`GET /{shortCode}`** (redirección pública): sin cambios de VS-001 (307 + `no-store`, 404, 500). No lee la cookie, **no** devuelve `Set-Cookie` y no toca `sessions`. Con DT-005, sin `DATABASE_URL` → 500 con "No se pudo abrir el enlace".

### 5.5 Tablas nuevas (`src/db/schema.ts`)
| Tabla (paso) | Campo en código → columna | Tipo | Reglas |
|---|---|---|---|
| `access_codes` (P-2) | `id` → `id` | entero, identidad generada | clave primaria |
| | `codeHash` → `code_hash` | `varchar(64)` | no nulo · huella del código (§5.6) |
| | `createdAt` → `created_at` | `timestamp with time zone` | no nulo |
| | `expiresAt` → `expires_at` | `timestamp with time zone` | no nulo · `created_at + 10 min` |
| | `usedAt` → `used_at` | `timestamp with time zone` | nulo hasta que se usa |
| | `voidedAt` → `voided_at` | `timestamp with time zone` | nulo hasta que se anula |
| `sessions` (P-2) | `id` → `id` | entero, identidad generada | clave primaria |
| | `tokenHash` → `token_hash` | `varchar(64)` | no nulo · índice único `sessions_token_hash_unique` |
| | `createdAt` → `created_at` · `expiresAt` → `expires_at` | `timestamp with time zone` | no nulos · `expires_at = created_at + 7 días` |
| `access_code_requests` (P-5) | `id` → `id` · `requestedAt` → `requested_at` | entero identidad · `timestamp with time zone` | clave primaria · no nulo · índice `access_code_requests_requested_at_idx` |
| `login_lockout` (P-9) | `id` → `id` | entero | clave primaria; una sola fila, `id = 1` |
| | `failedAttempts` → `failed_attempts` | entero | no nulo · por defecto 0 |
| | `lockedUntil` → `locked_until` | `timestamp with time zone` | nulo si no hay bloqueo |

- **Código pendiente** = fila de `access_codes` con `used_at` nulo, `voided_at` nulo y `now < expires_at`. Por C-016 hay como máximo uno.
- Para contar o leer, el tester usa las tablas directamente: `import { accessCodes, sessions, accessCodeRequests, loginLockout } from "@/db/schema"`.
- Ninguna fila guarda el código ni el token en texto. No hay borrado en la app; las pruebas vacían las tablas (§5.8).

### 5.6 Huella con secreto (C-019)
- **Forma:** `hashSecret(valor, AUTH_HASH_SECRET)` = **HMAC-SHA256** en hexadecimal minúscula. Se usa para el código (`code_hash`) y para el token de sesión (`token_hash`).
- **Por qué con secreto:** un código tiene solo 1 000 000 de valores posibles. Con una huella sin secreto (un SHA-256 simple), quien lea los datos de una previsualización copiada de producción (D-020) los probaría todos en segundos. El secreto **no está en la base**, así que la huella no se puede calcular solo con los datos guardados (segunda frase de C-019).
- **El token de sesión** tiene 256 bits al azar (`randomBytes(32)`): no se puede adivinar. Solo viaja en la cookie `HttpOnly` (el JavaScript de la página no la lee). En la base solo está su huella.
- **Un secreto distinto por entorno** (pregunta 2): las huellas de producción copiadas a una previsualización no sirven allí, y una sesión de un entorno no abre el otro.
- **Cookie:** `shortapp_session`, `HttpOnly`, `SameSite=Lax` (pregunta 7: no se manda en envíos de otros sitios; sí al abrir el panel desde un enlace del Gmail), `Path=/`, `Max-Age=604800` y `Secure` cuando la petición llega por `https` (siempre en Vercel; en `http://localhost` no, para que las pruebas locales funcionen).

### 5.7 Cómo obtienen el código las pruebas (sin leer el Gmail ni gastar el cupo)
| Dónde corre | Cómo se envía | Cómo lee el código la prueba |
|---|---|---|
| Integración (Vitest) | `sendEmail` falso que guarda los mensajes en una lista (o que rechaza, para la falla) | De la lista |
| E2E local y en la CI (sin `BASE_URL`) | `EMAIL_OUTBOX_DIR=test-results/outbox` (lo pone `playwright.config.ts`): la app escribe un archivo por correo y **no llama a Resend** | Lee el archivo más nuevo de `test-results/outbox` |
| E2E publicada (P-10, con `BASE_URL`) | Resend de verdad, al Gmail autorizado (1 correo por corrida) | Con `RESEND_READ_API_KEY`: `GET https://api.resend.com/emails?limit=10` y luego `GET /emails/{id}` del más nuevo enviado a `AUTHORIZED_EMAIL` después del inicio de la prueba; el código es la línea de 6 dígitos de `text`. Reintenta hasta 30 s. Sin la clave, lanza `RESEND_READ_API_KEY_MISSING` |

**Archivo de la carpeta de correos:** nombre `<Date.now()>-<6 hexadecimales al azar>.json` (ordenar por nombre = ordenar por tiempo); contenido JSON UTF-8 `{"from":"ShortApp <onboarding@resend.dev>","to":"<AUTHORIZED_EMAIL>","subject":"<asunto §6.3>","text":"<cuerpo §6.3>"}`. La carpeta se crea sola (`mkdir` recursivo). Está dentro de `test-results/`, que git ignora.

### 5.8 Configuración de pruebas (la cambia el Manager antes del lote 4)
- **Grupo `pg` (ronda 1 de cierre, P-11):** `vitest.config.mts` tiene dos proyectos: `unit` (lo de siempre, PGlite; `npm test` = `vitest run --project unit`) y `pg` (`src/**/*.pg.test.ts` y `tests/acceptance/concurrency/**/*.test.ts`, un archivo a la vez, `tests/pg-env.setup.ts` carga `DATABASE_URL` de `.env.local` si falta; `npm run test:pg`). El tester corre `npx vitest run --project pg`.
- **`web/playwright.config.ts`:** si **no** hay `BASE_URL`, antes de `defineConfig`: `process.env.EMAIL_OUTBOX_DIR ??= "test-results/outbox"`. El servidor que arranca Playwright hereda el entorno. Y `reuseExistingServer: false`, para que un `npm run dev` abierto a mano, sin la carpeta de correos, no reciba las pruebas y envíe correos reales. Si el puerto 3000 está ocupado, Playwright falla con un mensaje claro.
- **`ci.yml`:** a nivel de trabajo, `AUTHORIZED_EMAIL` y `AUTH_HASH_SECRET` de prueba (§2.3), para el servidor y para las pruebas. En P-8 se quitan `ADMIN_USER` y `ADMIN_KEY`.
- **Estado limpio en las E2E:** antes de cada prueba que pide o escribe códigos, el tester vacía `access_codes` y `sessions` (desde P-4), `access_code_requests` (desde P-5) y `login_lockout` (desde P-9) de la base de las E2E (`DATABASE_URL`: rama `dev` en el portátil, PostgreSQL de servicio en la CI), con `pg` o con Drizzle y las tablas de §5.5. **Nunca** contra `BASE_URL` (no tiene acceso a esa base).
- **Entrar al panel en las E2E (desde P-8):** el tester crea la sesión con `createSession(db, { now: new Date(), hashSecret: process.env.AUTH_HASH_SECRET })` sobre esa misma base y la pone con `context.addCookies([{ name: "shortapp_session", value: token, url: baseURL }])`. Para una sesión vencida (TC-093): `now` = hace 8 días. Solo el recorrido (TC-077, `JOURNEY-2`) entra pidiendo el código.
- **Correo autorizado en las E2E:** `process.env.AUTHORIZED_EMAIL` (de `web/.env.local` en el portátil, de `ci.yml` en la CI). En integración, el valor fijo `dueno@gmail.com` como dependencia.

### 5.9 Pantalla de entrada (`/login`) — identificadores y atributos
| Elemento | Identificador | Atributos y comportamiento |
|---|---|---|
| Marca | `data-testid="app-brand"` | `ShortApp`; **no** existe `app-section` |
| Título | `h1` | `Entrar al panel` (pasos 1 y 2) |
| Texto de apoyo | `data-testid="login-lead"` | Solo en el paso 1 |
| Formulario del paso 1 | `data-testid="request-code-form"` | `<form noValidate>` |
| Campo "Correo" | `id="email"`, `name="email"`, `data-testid="email-input"` | `type="text"`, `inputMode="email"`, `autoComplete="email"`, `autoCapitalize="none"`, `spellCheck={false}`, `enterKeyHint="send"`, **sin `maxLength`**. Foco inicial. Enter envía. Sin ayuda |
| Error del correo | `id="email-error"`, `data-testid="email-error"` | Solo con error; el campo lleva `aria-invalid="true"` y `aria-describedby="email-error"`. Sin error, sin `aria-invalid` ni `aria-describedby` |
| Botón del paso 1 | `data-testid="request-code-button"`, `type="submit"` | `Enviar código`; enviando: `Enviando…`, rueda `aria-hidden`, `aria-busy="true"`, `aria-disabled="true"`, **sin** `disabled`; otro clic o Enter no envía |
| Aviso de espera / hora / día | `code-wait-alert` / `code-hourly-alert` / `code-daily-alert` | `Alert` `warning`, `role="status"` |
| Error general del paso 1 | `data-testid="request-error-alert"` | `Alert` `danger`, `role="alert"` |
| Mensaje neutro | `data-testid="code-requested-alert"` | `Alert` `info`, `role="status"`, icono de sobre (`aria-hidden`) |
| Correo escrito | `data-testid="sent-to-email"` (bloque) · `data-testid="sent-to-email-value"` (el correo) | Etiqueta `Correo`; el valor es `email` de la respuesta 200 |
| Cambiar correo | `data-testid="change-email-button"`, `type="button"` | `Cambiar correo`; mientras se comprueba el código, `aria-disabled="true"` y no responde |
| Formulario del paso 2 | `data-testid="verify-code-form"` | `<form noValidate>` |
| Campo "Código de acceso" | `id="accessCode"`, `name="accessCode"`, `data-testid="access-code-input"` | `type="text"`, `inputMode="numeric"`, `autoComplete="one-time-code"`, `spellCheck={false}`, `enterKeyHint="go"`, **sin `maxLength`** ni filtro. Enter envía |
| Ayuda / error del código | `id="accessCode-help"`, `data-testid="access-code-help"` / `id="accessCode-error"`, `data-testid="access-code-error"` | Con error: `aria-invalid="true"` y `aria-describedby="accessCode-help accessCode-error"`; sin error: `aria-describedby="accessCode-help"` |
| Botón Entrar | `data-testid="sign-in-button"`, `type="submit"` | `Entrar`; enviando: `Entrando…`, igual que el del paso 1 |
| Aviso de bloqueo | `data-testid="login-locked-alert"` | `Alert` `warning`, `role="status"`; el campo **sin** `aria-invalid` |
| Error general del paso 2 | `data-testid="verify-error-alert"` | `Alert` `danger`, `role="alert"` |

### 5.10 Comportamiento de la pantalla
1. **Enviar (paso 1):** desaparecen el error y los avisos anteriores; el botón pasa a "enviando"; el campo conserva lo escrito; sale **una sola** petición `POST /api/login/code` con `{"email": <lo escrito, tal cual>}`.
2. **200** → paso 2: mensaje neutro, el correo de la respuesta y el campo del código **vacío** con el foco. No cambia la dirección ni el historial.
3. **400 `INVALID_EMAIL`** → error bajo "Correo" y foco en "Correo". **429** → el aviso según el código (`DAILY_CODE_LIMIT` → `code-daily-alert`, `HOURLY_CODE_LIMIT` → `code-hourly-alert`, `CODE_REQUEST_TOO_SOON` → `code-wait-alert`) y el foco se queda en el botón.
4. Cualquier otra respuesta (503, 500, 400 `INVALID_BODY`) o un fallo de red → `request-error-alert` y el foco se queda en el botón. No aparece el paso 2.
5. **Cambiar correo** → paso 1 con el correo que se había escrito (el valor del campo, no el de la respuesta), sin avisos ni errores, el foco en "Correo" con el cursor al final, y "Código de acceso" vacío. **No** sale ninguna petición y no anula el código pendiente.
6. **Entrar (paso 2):** desaparecen el error y el aviso anteriores; botón "enviando"; **Cambiar correo** con `aria-disabled`; una sola petición `POST /api/login/verify` con `{"code": <lo escrito, tal cual>}`. **200** → `window.location.assign("/admin")` (el botón sigue en "Entrando…" hasta que cambia la página). **400 `INVALID_CODE`** → error de CA-32 y foco en el campo. **400 `INVALID_CODE_FORMAT`** → error de CA-33 y foco en el campo. **429 `LOGIN_LOCKED`** → `login-locked-alert` y foco en **Entrar**. Otra respuesta o fallo de red → `verify-error-alert` y foco en **Entrar**. El mensaje neutro y el correo escrito siguen visibles en todos los casos.
7. **Un mensaje a la vez;** los mensajes siguen visibles mientras se escribe y desaparecen con el siguiente envío. No hay validación mientras se escribe.
8. **Recargar** `/login` muestra el paso 1 vacío (nada se guarda en el navegador, salvo la cookie de sesión).
- **Comportamientos con tiempo:** ningún mensaje desaparece solo. El servidor corta el envío del correo a los **10 s** (→ 503). Código: 10 min; sesión: 7 días; bloqueo: 15 min; límites: 60 s, 60 min y el día UTC.

---

## 6. Textos exactos

> Viven en **un solo archivo**: `web/src/ui/texts.ts`, también los del correo. Se copian **letra por letra**. Caracteres especiales: **"…"** es **un solo carácter** (U+2026, puntos suspensivos); **"·"** es el **punto medio** (U+00B7), con un espacio normal a cada lado. No hay espacios duros. Los iconos son `aria-hidden` y no forman parte del texto. Las pruebas comparan el texto visible con los espacios normalizados.

### 6.1 F-003 (paso 1 y mensaje neutro)
| Dónde | Texto exacto |
|---|---|
| Título de la pestaña (pasos 1 y 2) | `Entrar al panel · ShortApp` |
| Marca (`AppHeader`, sin sección) | `ShortApp` |
| Título (h1, pasos 1 y 2) | `Entrar al panel` |
| Texto de apoyo (solo paso 1) | `Escriba su correo y le enviaremos un código de acceso.` |
| Etiqueta del campo | `Correo` |
| Botón | `Enviar código` |
| Botón mientras envía | `Enviando…` (U+2026) |
| `INVALID_EMAIL` (CA-22) | `El correo no es válido. Escríbalo completo, como nombre@gmail.com, sin espacios ni tildes.` |
| Mensaje neutro (CA-19, CA-20) | `Si el correo está autorizado, le llegará un código de 6 números. Si no lo ve en la bandeja de entrada, revise Spam y Promociones.` |
| `CODE_REQUEST_TOO_SOON` (CA-24) | `Ya se pidió un código hace menos de un minuto. Espere un momento antes de pedir otro.` |
| `HOURLY_CODE_LIMIT` (CA-25) | `Se pidieron demasiados códigos en la última hora. Inténtelo de nuevo dentro de una hora.` |
| `DAILY_CODE_LIMIT` (CA-42) | `Se alcanzó el máximo de 20 códigos por día. Podrá pedir otro desde las 19:00, hora de Colombia.` |
| Error general del paso 1 (CA-43) | `No se pudo enviar el código. Revise su conexión e inténtelo de nuevo en unos minutos.` |

### 6.2 F-004 (paso 2)
| Dónde | Texto exacto |
|---|---|
| Etiqueta del correo escrito | `Correo` |
| Botón de enlace | `Cambiar correo` |
| Etiqueta del campo | `Código de acceso` |
| Ayuda del campo | `Los 6 números que le llegaron al correo` |
| Botón | `Entrar` |
| Botón mientras envía | `Entrando…` (U+2026) |
| `INVALID_CODE` (CA-32) | `El código no es válido o ya venció. Revise el último correo que recibió. Para pedir otro, use Cambiar correo.` |
| `INVALID_CODE_FORMAT` (CA-33) | `El código debe tener 6 números, sin letras ni espacios.` |
| `LOGIN_LOCKED` (CA-36) | `Hubo demasiados intentos con códigos equivocados. Espere 15 minutos e inténtelo de nuevo.` |
| Error general del paso 2 | `No se pudo comprobar el código. Revise su conexión e inténtelo de nuevo.` |

### 6.3 El correo (`buildAccessCodeEmail`)
| Parte | Texto exacto |
|---|---|
| Remitente (`from`) | `ShortApp <onboarding@resend.dev>` (nombre visible `ShortApp`; confirmado con Context7 y H-1) |
| Asunto | `Su código de acceso a ShortApp` (sin el código) |
| Cuerpo (`text`, solo texto, saltos de línea `\n`) | `Su código de acceso a ShortApp es:` + `\n\n` + `<código de 6 dígitos>` + `\n\n` + `Vence en 10 minutos y sirve una sola vez. Si usted no lo pidió, ignore este correo.` |

- **Se retira** en P-8: `texts.accessDenied` ("Acceso restringido", F-001 estados 1 y 2).

---

## 7. Trazabilidad

### 7.1 Casos de prueba → pasos
| TC | Paso | TC | Paso | TC | Paso |
|---|---|---|---|---|---|
| TC-058 | P-4, P-6 | TC-075 | P-4, P-5 | TC-091 | P-8, P-9 |
| TC-059 | P-3 (base P-2) | TC-076 | P-4, P-10 | TC-092 | P-8 |
| TC-060 | P-3 | TC-077 | P-8 (y P-10 publicado) | TC-093 | P-8 |
| TC-061 | P-6 | TC-078 | P-8 (y P-10 publicado) | TC-094 | P-7 (base P-2) |
| TC-062 | P-3 | TC-079 | P-8 | TC-095 | P-8, P-10 |
| TC-063 | P-3 | TC-080 | P-8 | TC-096 | P-8 (y P-10 publicado) |
| TC-064 | P-3 | TC-081 | P-8 | TC-097 | P-8 |
| TC-065 | P-3, P-5 | TC-082 | P-7 | TC-098 | P-8 |
| TC-066 | P-3 | TC-083 | P-7, P-9 | TC-099 | P-7, P-9 |
| TC-067 | P-4 | TC-084 | P-7 | TC-100 | P-7, P-8, P-9 |
| TC-068 | P-7 | TC-085 | P-7, P-9 | TC-101 | P-9 |
| TC-069 | P-5 | TC-086 | P-7 | TC-102 | P-5 |
| TC-070 | P-5 | TC-087 | P-7, P-9 | TC-103 | P-5 |
| TC-071 | P-5 | TC-088 | P-9 | TC-104 | P-3 |
| TC-072 | P-5 | TC-089 | P-9 | TC-105 | P-4 |
| TC-073 | P-3 (base P-2) | TC-090 | P-9 | TC-106 | P-8 |
| TC-074 | P-3 | | | TC-107 | P-7 |
| | | | | TC-108 | P-5 |

Los 25 casos de F-003 (TC-058 a TC-076, TC-102 a TC-105, TC-107 y TC-108) y los 26 de F-004 (TC-077 a TC-101 y TC-106) están cubiertos. Pruebas sin `TC`: `LOGIN-1` (P-1) y `JOURNEY-2` (P-10). **Corren con Playwright `request` aunque la feature diga "Integración"**, porque los encabezados y la cookie los pone el servidor real: TC-075, TC-097 y TC-100.

### 7.2 Búsquedas de secretos y de nombres (las corre el Manager)
- **Valores (TC-076, como TC-039 de VS-001):** escribir en un archivo temporal **fuera del repositorio** los valores reales de `AUTHORIZED_EMAIL`, `RESEND_API_KEY`, `RESEND_READ_API_KEY` y de cada `AUTH_HASH_SECRET`, uno por línea, sin mostrarlos. Correr `git grep -n -F -f <archivo>` y, en PowerShell, `git grep -F -f <archivo> (git rev-list --all)`: 0 resultados. Borrar el archivo. En `evidence/` solo va "0 resultados" y la fecha.
- **Nombres (TC-095):** `git grep -n -E "ADMIN_USER|ADMIN_KEY|adminUser|adminKey"` → 0 resultados en los archivos versionados (los documentos de `_project/` y `_persistence/` que los nombran como historia quedan fuera: se corre con `-- web .github`). Capturas de Vercel (Preview; Production después de fusionar, pregunta 5) sin esas variables.

### 7.3 Archivos → pasos
| Archivo | Paso |
|---|---|
| `web/src/app/login/page.tsx`, `web/src/ui/LoginScreen.tsx`, `web/src/ui/TextField.tsx`, `web/src/ui/ShortenForm.tsx` (importa `TextField`) | P-1 (`LoginScreen` crece en P-4, P-5, P-6, P-8, P-9) |
| `web/src/db/schema.ts`, migración `create_access_codes_and_sessions`, `web/src/server/auth/secret-hash.ts`, `access-code.ts`, `session.ts` | P-2 (`session.ts` crece en P-8) |
| `web/src/server/http/json.ts`, `web/src/server/auth/email.ts`, `request-access-code-handler.ts`, `access-code-email.ts` | P-3 |
| `web/src/server/email/email-sender.ts`, `web/src/app/api/login/code/route.ts`, `web/src/ui/Alert.tsx`, `web/.env.example` | P-4 |
| `web/src/server/auth/code-request-limits.ts`, migración `create_access_code_requests` | P-5 |
| `web/src/ui/SentToEmail.tsx` | P-6 |
| `web/src/server/auth/verify-access-code.ts`, `session-cookie.ts`, `verify-access-code-handler.ts`, `web/src/app/api/login/verify/route.ts` | P-7 |
| `web/src/proxy.ts`, `web/src/server/links/create-link-handler.ts`, `web/src/app/api/links/route.ts`, `web/src/app/[shortCode]/route.ts` (DT-005) | P-8 |
| `web/src/server/auth/login-lockout.ts`, migración `create_login_lockout` | P-9 |
| `web/src/ui/texts.ts` | P-1, P-3 (correo), P-4, P-5, P-6, P-8, P-9 |
| `web/public/styles.css` | P-1, P-4, P-5, P-6, P-9 |
| `web/tests/acceptance/e2e/published-journey.spec.ts`, `published-journey-checks.ts` | P-8 (entrada con sesión), P-10 (`JOURNEY-2`) |
| `web/eslint.config.mjs` (DT-009), `web/README.md` (DT-013), `ci.yml`, `web/playwright.config.ts` | Manager (§2.4) |

---

## 8. Nivel de riesgo esperado por lote
| Lote | Nivel | Por qué (tipo de `risk-levels.md`) |
|---|---|---|
| 1 | Normal | Pantalla sin persistencia; `eslint.config.mjs` (DT-009) es configuración del Manager, de nivel Alto (7) si se entrega en el mismo diff: se propone como commit de preparación aparte |
| 2 | Alto | (1) esquema y migración |
| 3 | Alto | (2) validación de entradas; (4) código de servidor |
| 4 | Alto | (4) ruta nueva que recibe entradas externas; (5) variables nuevas; (6) dependencia `resend`; (7) `ci.yml` y `playwright.config.ts` |
| 5 | Alto | (1) tabla y escritura; (2) regla de límite |
| 6 | Normal | Pantalla sin persistencia |
| 7 | Alto | (1) escritura de sesiones; (3) sesión; (4) ruta nueva |
| 8 | Alto | (3) acceso al panel y a crear; (5) retiro de variables; (7) `ci.yml` |
| 9 | Alto | (1) tabla nueva; (3) bloqueo |

---

## 9. Riesgos y supuestos técnicos
| # | Riesgo o supuesto | Cómo se detecta | Qué se hace |
|---|---|---|---|
| R-1 | **Las pruebas no pueden leer el Gmail** (riesgo de la slice) | — | §5.7: lista falsa (integración), carpeta de correos (E2E local y CI) y API de Resend con una clave de solo la terminal (P-10) |
| R-2 | **Cupo de 100 correos al día compartido** (riesgo de la slice) | Panel de Resend | Solo envían correos reales la prueba publicada (1 por corrida), las pruebas a mano y H-1. La CI y las E2E locales nunca llaman a Resend (§5.8). El límite de 20 por día (A-013) protege cada entorno |
| R-3 | **Capacidades de Resend no garantizadas para este uso** (nombre visible con el remitente de prueba; `text` legible con `GET /emails/{id}`) | **Prueba de humo H-1 del Manager**, antes del lote 4: (a) enviar con `from = "ShortApp <onboarding@resend.dev>"` al Gmail de la cuenta → llega y se ve "ShortApp"; **control:** a `otra.persona@gmail.com` → Resend responde error (anotar su `name`); (b) con la clave de permiso total, `GET /emails/{id}` de ese correo trae `text` con el código; **control:** la misma consulta con la clave de solo envío es rechazada | Si (a) no muestra el nombre, el remitente queda solo con la dirección (F-003 §5.1 lo prevé) y se avisa al usuario. Si (b) falla, P-10 escribe el código a mano en la corrida publicada (pregunta 1, alternativa) |
| R-4 | **Huella de un código de 6 dígitos** (riesgo de la slice) | TC-073 | HMAC con secreto fuera de la base (§5.6) |
| R-5 | **Previsualización que nace bloqueada o con el límite gastado** al copiar producción (D-020; borde que espera) | Una previsualización muestra el aviso de bloqueo o de máximo sin haberse usado | Con un `AUTH_HASH_SECRET` distinto por entorno, las huellas copiadas no sirven. Si el conteo copiado estorba, el Manager vacía `access_code_requests` y `login_lockout` en la rama de Neon de esa previsualización (`neonctl`, como D-023) y lo anota. En VS-002 no pasa: producción todavía no tiene esas tablas |
| R-6 | **Panel sin protección durante el cambio** (riesgo de la slice) | TC-078 a TC-081 | P-8 cambia `proxy.ts` y `create-link-handler.ts` en el mismo paso; ningún commit intermedio llega a `main` |
| R-7 | **Las E2E necesitan la base y las funciones de la app** (vaciar tablas, `createSession`) | **Prueba de humo H-2 del Manager**, antes del lote 8: un archivo E2E temporal importa `@/db/schema` y `@/server/auth/session` (Playwright usa los `paths` de `tsconfig.json`; **control:** `@/no-existe` falla con "Cannot find module"), y una cookie puesta con `addCookies` en `http://localhost:3000` llega al servidor (**control:** sin `addCookies`, `/admin` → 307) | Si el alias no resuelve, el tester importa con rutas relativas (`../../../src/…`) |
| R-8 | **El proxy consulta la base en cada `/admin`** y la base de Neon se suspende tras 5 min (VS-001 R-7) | Primera apertura lenta | Aceptado; si la base falla, se falla cerrado: pantalla de entrada (pregunta 6) |
| R-9 | **Dos pedidos o dos intentos a la vez** | — | ~~La pantalla manda una sola petición. El "usado" y la suma de intentos son atómicos en SQL; el límite de envíos no lo es (casi inalcanzable con un solo dueño)~~ **No alcanzaba** (BRK-C-1 a BRK-C-3, alcanzable sin sesión con un programa): se resuelve en **P-11** con `withAccessLock` |
| R-10 | **Tiempo de respuesta distinto** entre el correo autorizado (envía) y otro (no envía) (borde que espera) | — | Fuera de esta slice (slice de seguridad o mantenimiento) |
| R-11 | **Lote 4 cerca del límite** (~165) | Autorrevisión del coder | Si pasa de 200, el coder avisa; P-4 no se parte sin aprobación |
| R-12 | **Bordes con resultado provisional:** `dueno@gmail.` y `dueno@.com` tienen formato válido (§5.2 punto 4); con varios límites a la vez manda el día, luego la hora, luego el minuto (§5.3); durante el bloqueo, una forma inválida da el mensaje de forma, no el de bloqueo (§5.4) | Sin prueba (no hay criterio que los fije) | Se informan al usuario (preguntas 8 y 9); si el usuario fija otro resultado, se ajusta antes del lote que los toca |
| R-13 | **`EMAIL_OUTBOX_DIR` puesta por error en Vercel:** los códigos no saldrían por correo (irían al disco temporal de la función, que nadie lee desde afuera) | El dueño no recibe correos | El Manager revisa las variables de Vercel en P-4 y P-10: esa variable **no** debe existir allí |
| R-14 | **Sesión en un equipo prestado** dura 7 días (no hay "cerrar sesión" hasta VS-003) | — | Aceptado por el usuario (cerrar sesión → VS-003) |
