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
