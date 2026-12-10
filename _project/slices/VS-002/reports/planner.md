# Reporte del planner - VS-002
**Fecha:** 2026-12-10

## Resumen
Los 10 pasos del esbozo aprobado (P-1 a P-10) quedan detallados en `_project/slices/VS-002/plan.md`, en **9 lotes**. No partí ni junté ningún paso. P-9 y P-10 comparten el último lote, porque P-10 no agrega código de la app.

El orden va así: pantalla → datos con huella → lógica de pedir el código → correo real con Resend → límite de envíos → pantalla del código → validar y abrir la sesión → cambio de protección (entra la sesión y sale la clave temporal en el mismo paso) → bloqueo → recorrido publicado. Ningún lote pasa de ~165 líneas estimadas. Todos son de riesgo **Alto**, menos el 1 y el 6, que son **Normal** (solo pantalla).

## Librerías verificadas
| Librería | Versión | Fuente (ID de Context7) | Para qué |
|---|---|---|---|
| `resend` (SDK de Node.js) | 6.41.0 (la más nueva que lista Context7 el 2026-12-10; el Manager confirma con `npm view resend version` antes de instalar) | `/resend/resend-node/v6.41.0` y `/websites/resend`, consultados el 2026-12-10 | Enviar el correo del código con `emails.send({ from, to, subject, text }, { signal })`. No lanza: devuelve `{ data, error }`. Un 429 `daily_quota_exceeded` llega con el cupo diario agotado (día UTC). Las claves `sending_access` solo envían; las `full_access` también leen los correos enviados (`GET /emails`, `GET /emails/{id}` con `text`) |
| Next.js 16.4.5 (ya instalado) | — | `/vercel/next.js`, 2026-12-10 | Confirmé que `proxy.ts` corre siempre en Node.js (puede consultar la base), que lee cookies con `request.cookies.get(...)` y que redirige con `NextResponse.redirect(url, 307)` |

**¿Se puede poner el nombre "ShortApp" con el remitente de prueba?** Sí, según la documentación: `from` acepta el formato `"Nombre <correo>"`, y el ejemplo oficial de Resend usa justamente `'Acme <onboarding@resend.dev>'`. El plan fija `ShortApp <onboarding@resend.dev>`. Lo confirma en la práctica la prueba de humo H-1 del Manager (plan §9, R-3) antes del lote 4.

## Piezas del stack por decidir
- Ninguna. El servicio de correo ya está decidido (D-030). La forma de la huella y de la sesión la fija este plan, como pide C-019: HMAC-SHA256 con un secreto del entorno, y una cookie `HttpOnly` con un token al azar de 256 bits.

## Lo que debe hacer el usuario
- **Antes del lote 4:**
  - Crear la cuenta de Resend con su Gmail autorizado y una clave **"Sending access"** (`RESEND_API_KEY`).
  - Generar sus secretos `AUTH_HASH_SECRET`, guiado por el Manager.
  - Guardar en Vercel **Preview** `AUTHORIZED_EMAIL`, `RESEND_API_KEY` y `AUTH_HASH_SECRET`.
  - No dictar ningún valor en el chat.
- **Lote 4 (P-4):** pedir un código desde la previsualización y confirmar que llega al Gmail (y a qué carpeta).
- **Lote 8 (P-8):** entrar con el código real en la previsualización, acortar un enlace y abrir la dirección corta en incógnito.
- **Lote 9 (P-9):** probar el bloqueo con 5 códigos equivocados y, a los 15 minutos, volver a entrar.
- **Lote 9 (P-10):**
  - Crear una segunda clave de Resend **"Full access"** (`RESEND_READ_API_KEY`), solo para el portátil (pregunta 1).
  - Hacer el recorrido a mano en el portátil y en el celular.
  - Guardar las variables en Vercel **Production** antes de fusionar.

## Preguntas para el usuario
1. **Cómo lee el código la prueba publicada (P-10).** Ni la CI ni las pruebas locales envían correos: la app escribe el correo en un archivo de pruebas (`EMAIL_OUTBOX_DIR`). En la previsualización sí sale un correo real. **Recomendación:** que la prueba lea el código con la API de Resend, usando una **segunda clave de permiso total** que vive solo en `web/.env.local` del portátil, nunca en Vercel ni en la CI. La clave de la app sigue siendo de solo envío. **Contra:** es una clave más, que puede leer los correos enviados desde la cuenta. **Alternativa:** en la corrida publicada, el Manager escribe a mano el código del Gmail; así la prueba no es del todo automática.
2. **Un `AUTH_HASH_SECRET` distinto por entorno** (portátil, Preview y Production). **Recomendación: sí.** Como las previsualizaciones copian la base de producción (D-020), así las huellas copiadas no sirven en la previsualización, y una sesión de un entorno no abre otro. **Contra:** tres valores que guardar en lugar de uno.
3. **DT-005 y DT-015 en P-8.** P-8 toca `api/links/route.ts`, que es el disparador de DT-005, y DT-015 va "junto con DT-005". **Recomendación: atenderlas en P-8.** Son ~12 líneas de la app (`getDb()` dentro de un `try` en las dos rutas) y pruebas del coder. Las rutas nuevas ya nacen así. **Contra:** algo de trabajo que no es de acceso. Si dice que no, se quita esa viñeta de P-8.
4. **DT-009** (regla de complejidad en `eslint.config.mjs`, asignada a VS-002). **Recomendación:** que el Manager la agregue en un commit de preparación antes del lote 1. **Contra:** es configuración de riesgo Alto (cadena de entrega). Por eso la propongo como commit aparte, para no subir el nivel del lote 1.
5. **Cuándo quitar `ADMIN_USER` y `ADMIN_KEY` de Vercel Production.** Producción sigue con el código de VS-001 hasta fusionar: si se quitan antes, el panel de producción queda cerrado para usted hasta la fusión. **Recomendación:** quitarlas de Preview en P-8 y de Production **justo después de fusionar y comprobar producción**. La evidencia de TC-095 para producción queda ahí. **Contra:** CA-38 se cierra después de la aceptación, no antes.
6. **Si la base falla al abrir el panel**, el plan **falla cerrado**: muestra la pantalla de entrada (y pedir el código dará el error general). **Recomendación: aceptarlo.** **Contra:** no distingue "sin sesión" de "base caída".
7. **Cookie `SameSite=Lax`.** **Recomendación: Lax.** Abrir el panel desde un enlace del Gmail conserva la sesión, y los envíos desde otros sitios no llevan la cookie (CA-40). **Alternativa:** `Strict` (más cerrada, pero desde un enlace externo pediría entrar otra vez).
8. **Si aplican varios límites de envío a la vez**, el plan muestra el más largo: primero el del día, luego el de la hora, luego el del minuto. **Recomendación: aceptarlo** (dice mejor cuándo volver a intentar). No hay un criterio que lo fije, así que no lleva prueba.
9. **Dos resultados provisionales** sin criterio. **Recomendación: aceptarlos y dejarlos como bordes que esperan.**
   - `dueno@gmail.` y `dueno@.com` tienen "formato válido" según las reglas aprobadas (solo exigen un punto en el dominio): reciben la respuesta neutra.
   - Durante el bloqueo, un código mal escrito (que no son 6 dígitos) muestra el mensaje de forma, no el de bloqueo.
10. **Aprobar la dependencia `resend`** (6.41.0, o la 6.x más nueva que muestre npm al instalar). La instala el Manager (D-015).

## Decisiones o lecciones propuestas
- **Decisión:** huella = HMAC-SHA256 con `AUTH_HASH_SECRET` (≥ 32 caracteres) para códigos y sesiones. Sesión = token de 256 bits en la cookie `shortapp_session` (`HttpOnly`, `SameSite=Lax`, `Secure` en https, 7 días). Respuesta de pedir código = 200 `{"email": <lo escrito sin espacios de los extremos>}` para cualquier correo bien escrito. Envío fallido = 503 `EMAIL_SEND_FAILED`. Sin sesión, `/admin` responde 307 a `/login` (plan §5).
- **Decisión:** las pruebas nunca envían correos reales fuera de la corrida publicada. `EMAIL_OUTBOX_DIR` escribe los correos en `test-results/outbox`, y `reuseExistingServer: false` evita que un `npm run dev` abierto a mano reciba las pruebas (plan §5.7, §5.8).
- **Glosario** (para `project-context`): Pantalla de entrada → `login` (ruta `/login`); Pedido de código → `accessCodeRequest` (tabla `access_code_requests`); Bloqueo de entrada → `loginLockout` (tabla `login_lockout`); Huella → `hash` (`hashSecret`); Intento fallido → `failedAttempt` (`failed_attempts`).
- **Nota sobre el esbozo** (sin cambiarlo): el valor que el esbozo pide verificar en P-4 ("el usuario pide un código desde la previsualización"), P-5 ("muestra el aviso de espera"), P-8 ("con el código del Gmail entra") y P-9 ("muestran el mensaje de bloqueo") exige la parte de pantalla de cada uno. Por eso esos pasos traen su envío o su aviso en `LoginScreen.tsx`, además de su lógica. No agregué pasos.
- **Lección (Proceso y memoria):** "Una dependencia que el producto necesita para probarse de punta a punta (leer el correo enviado) puede pedir un permiso mayor que el que necesita la app: separar la clave de la app (mínimo permiso) de la clave de la prueba (solo en la terminal)". Por qué: la clave de Resend de solo envío no puede leer los correos.

## Autorrevisión
**Rondas:** 2 · **Ronda 1:** 4 ❌. Corregí lo siguiente:
- Punto 4: el conteo de casos de F-003 decía 26; son 25.
- Punto 13: DT-016 no nombraba los 4 archivos con `20_000`; ahora los nombra. Las rutas nuevas de P-4 y P-7 repetían el patrón de DT-005; ahora `getDb()` va dentro de un `try`.
- Punto 16: el orden de vaciado de tablas en las E2E nombraba tablas antes de que existan.
- Punto 10: una referencia al "punto 4" de `verifyAccessCode` era el paso 3; y los textos de cada paso no decían cuáles entraban en cada uno.

**Ronda 2:** 0 ❌. Releí el plan desde el disco (§3 completo, §4 y las tablas de §5 y §7).

| # | Punto | Resultado | Evidencia |
|---|---|---|---|
| 1 | Pasos del esbozo | ✅ | P-1 a P-10 con el mismo nombre y naturaleza que `VS-002.md` §8. Ninguno partido ni juntado; P-9 y P-10 solo comparten lote. La parte de pantalla de P-4, P-5, P-8 y P-9 sale del valor que el propio esbozo pide verificar (nota arriba) |
| 2 | Campos de cada paso | ✅ | Los 10 pasos tienen "Feature y casos", "Capa", "Archivos", "Prueba que va primero" y "Terminado" |
| 3 | Rojo con qué falla y por qué | ✅ | Cada paso dice qué falla y contra qué estado. P-6: "en P-5, el paso 2 solo tiene el mensaje neutro". P-8: "hoy `/admin` responde 401 con `WWW-Authenticate`". P-10: rojo de control sin `RESEND_READ_API_KEY` |
| 4 | Todos los TC trazados | ✅ | §7.1: TC-058 a TC-108, 51 casos (25 de F-003 + 26 de F-004), contados contra las tablas §7 de las dos features |
| 5 | Archivos a modificar existen; nuevos no chocan | ✅ | `Glob` de `web/src`, `web/tests`, `web/README.md`, `web/eslint.config.mjs`, `ci.yml` y `playwright.config.ts`: existen. `src/app/login`, `src/server/auth`, `src/server/email`, `src/server/http` y los archivos de prueba nuevos no existen |
| 6 | Nada fuera de la slice | ✅ | §7.3 archivo → paso. Lo que viene de la deuda (DT-004, DT-005, DT-009, DT-013, DT-015, DT-016) está asignado a VS-002 o a su disparador en `tech-debt.md`. DT-005, DT-015 y DT-009 van como preguntas 3 y 4 |
| 7 | Lotes ≤ ~200 con estimación y referencia | ✅ | §4: 120, 100, 130, 165, 95, 140, 145, 150 y 85, cada uno con su referencia y L-031 aplicada. El lote 4 queda avisado como el más cercano (R-11) |
| 8 | Librerías verificadas con Context7 | ✅ | `resend` 6.41.0, `/resend/resend-node/v6.41.0`, 2026-12-10 (tabla de arriba y plan §2.2) |
| 9 | Ninguna pieza del stack elegida en silencio | ✅ | Servicio de correo = D-030. Resend es una dependencia nueva y va como pregunta 10 |
| 10 | Interfaces completas | ✅ | §5.1 (cada función que se prueba, con parámetros, resultado y errores), §5.4 (4 rutas con tipo de contenido aceptado, códigos y cuerpos exactos, y los 4 encabezados), §5.9 (todos los identificadores) y §5.10 (tiempos: 10 s, 10 min, 7 días, 15 min, 60 s, 60 min, día UTC) |
| 11 | Textos exactos iguales al diseño | ✅ | §6.1 a §6.3 copiados de F-003 §5.3 y F-004 §5.3, fila por fila; nombrados "…" (U+2026) y "·" (U+00B7); sin espacios duros |
| 12 | Lecciones citadas; reglas de carpeta buscadas | ✅ | Convenciones de §3 (L-020, L-021, L-022, L-032, L-033, L-034, L-036, L-040) y por paso (L-035, L-055, L-029, L-060, L-054, L-042, L-044, L-050, L-051, L-041). Reglas: `reserved-paths.test.ts` (`login` = 5), un solo `proxy.ts` sin `runtime`, `include` de Vitest, `/test-results` en `.gitignore` |
| 13 | Lo que ya se escapó antes | ✅ | Reescribe campos: P-6 (selección, deshacer). Un solo archivo para cada pieza compartida: `texts.ts`, `TextField.tsx`, `server/http/json.ts`, `session-cookie.ts`. "Junto con": DT-015 sigue a DT-005 (`Grep` "junto con" en `tech-debt.md` = solo DT-015). Mutación marcada en cada archivo nuevo con reglas. Condiciones defensivas separadas en alcanzables (con prueba) y no alcanzables. "Terminado" por paso = sus propias pruebas |
| 14 | Variables solo con nombre; etiquetas; Aprobación Pendiente; comandos del Manager | ✅ | §2.3 sin valores (los de la CI son de prueba, declarados no secretos). Migraciones por etiqueta: `create_access_codes_and_sessions`, `create_access_code_requests`, `create_login_lockout`. La línea 3 del plan dice `Pendiente`. Lo que la guarda del coder y del tester no permite (`npm install`, `git rm`, `ci.yml`, `playwright.config.ts`, Vercel, búsquedas, E2E publicada) dice "lo corre el Manager" con su comando (§2.4, P-8, P-10, §7.2) |
| 15 | Prueba del tester por TC | ✅ | Sí en los 51. Cada uno tiene su función o ruta, su respuesta exacta, su tabla para contar (§5.5), cómo fijar el reloj (`now`), cómo leer el código (§5.7) y cómo entrar con sesión (§5.8). TC-076 y TC-095 los corre el Manager (§7.2) |
| 16 | Prueba del coder por paso | ✅ | Sí en los 10. Ejemplo P-5: "guardar cada pedido aceptado y, antes de aceptar otro, contar los del día, de la última hora y del último minuto; si alguno llega al tope, responder 429 con su código" |

STATUS: DONE
