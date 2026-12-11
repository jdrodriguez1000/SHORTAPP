# VS-002 ronda 1
**Fecha:** 2026-12-11 · **Agente:** breaker-code (caja blanca) · **Commit:** 12de7b6 · **Base:** `main` · **Nivel:** Alto

## Resumen
3 hallazgos, los tres de **peticiones a la vez** y los tres demostrados contra PostgreSQL real (rama de Neon `break-codigo`), 3 de 3 corridas:
- **BRK-C-1 (Alta propuesta):** el bloqueo de 5 códigos no frena una ráfaga. 20 códigos enviados a la vez se prueban **los 20**, y el código bueno enviado detrás de 19 equivocados **entra**. Se confirma la pista del coder.
- **BRK-C-2 (Media):** el límite de 1 código por minuto no frena una ráfaga: 10 pedidos a la vez → 10 respuestas 200 y **10 correos**.
- **BRK-C-3 (Media):** C-016 no se cumple con pedidos a la vez: los 10 códigos de esos 10 correos **abren sesión todos**. La transacción en la que confiaba el plan no lo evita.

Ninguno pasa en el uso normal: la pantalla manda una sola petición a la vez. Los alcanza quien mande peticiones a la vez con un programa. El plan los tenía como R-9 ("casi inalcanzable con un solo dueño"; "la suma de intentos es atómica"). Los reporto porque son **más graves** de lo que R-9 supone: los alcanza alguien de afuera sin ser el dueño (riesgo de VS-002 §6), y en BRK-C-1 y BRK-C-3 la protección que el plan daba por buena no funciona.

## Hallazgos
| ID | Qué se rompe | Causa (archivo:línea) | Esperado vs. obtenido | Gravedad propuesta (Alta/Media/Baja) | Restricción o criterio afectado |
|---|---|---|---|---|---|
| BRK-C-1 | Alguien que manda muchos códigos **a la vez** a la pantalla de entrada prueba todos los que mande, no solo 5. Si el código bueno va entre ellos, **entra al panel** aunque antes hubiera más de 5 equivocados, y su entrada **borra el bloqueo** | `web/src/server/auth/verify-access-code.ts:29` revisa el bloqueo **antes** de probar el código (`:32-43`) y solo cuenta el intento después (`:45`, `login-lockout.ts:19-27`). Todas las peticiones de la ráfaga pasan la revisión de `:29` antes de que se cuente el 5.º intento. Además, `:49` (`resetFailedAttempts`) pone el conteo en 0 y quita el bloqueo que pusieron los equivocados de la misma ráfaga | **Esperado (A-008):** como máximo 5 códigos probados y después bloqueo; el código bueno detrás de 19 equivocados → `locked`. **Obtenido:** `failed_attempts = 20` (se probaron los 20); el código bueno → `signedIn`. 3 de 3 | **Alta.** **Impacto:** el bloqueo es la defensa contra quien adivina códigos. Con ráfagas, quien ataca prueba tantos códigos como peticiones pueda mandar a la vez, cada 15 minutos, en vez de 5; si acierta, entra al panel del dueño. **Probabilidad:** en el uso normal, ninguna (el dueño manda un código a la vez). La alcanza alguien de afuera con un programa, y solo mientras haya un código pendiente (10 min después de que el dueño pide uno). Acertar sigue siendo poco probable (1 en 1.000.000 por código probado, multiplicado por los códigos pendientes, ver BRK-C-3), pero la regla que lo limita no se cumple. Conviene que security mida el riesgo real | A-008 (5 equivocados → 15 min), F-004 (bloqueo), C-011; plan §9 R-9 ("la suma de intentos es atómica": la suma sí lo es, pero revisar el bloqueo y contar no van juntos) |
| BRK-C-2 | Varios pedidos de código **a la vez** pasan todos el límite: con el correo autorizado salen **10 correos en el mismo segundo**, y con otro correo se aceptan 10 pedidos | `web/src/server/auth/request-access-code-handler.ts:47` revisa el límite (`code-request-limits.ts:16-25`, solo lectura) y el pedido se anota mucho después, en `:54` (`recordCodeRequest`), **después de enviar el correo** (`:51`). Entre revisar y anotar no hay nada que impida que otro pedido haga la misma revisión | **Esperado (C-020, A-012):** de 10 pedidos en el mismo minuto, 1 aceptado (200) y 9 rechazados (429 `CODE_REQUEST_TOO_SOON`); 1 correo. **Obtenido:** 10 × 200, 10 correos, 10 pedidos anotados; igual con un envío instantáneo (2b) y con otro correo (2c, 10 × 200). 3 de 3 | **Media.** **Impacto:** el límite existe para que nadie agote el cupo del servicio de correo (100 por día, compartido por producción, previsualizaciones y portátil). Con ráfagas, quien conozca el correo autorizado manda muchos correos al Gmail del dueño y gasta ese cupo; mientras tanto, al dueño no le llegan códigos. **Probabilidad:** en el uso normal, ninguna (la pantalla manda un solo pedido, `LoginScreen.tsx:138`). La alcanza alguien con un programa; para los correos necesita además conocer el correo autorizado | C-020, A-012, A-013; plan §9 R-9 ("casi inalcanzable con un solo dueño": no depende del dueño) |
| BRK-C-3 | Con pedidos **a la vez**, al Gmail llegan varios códigos distintos y **todos sirven para entrar**, no solo el último | `web/src/server/auth/access-code.ts:26-34`: la transacción anula los pendientes (`:27-30`) y luego inserta el nuevo (`:31-34`). Con el aislamiento por defecto de PostgreSQL (READ COMMITTED), la anulación de una transacción no ve el código que otra acaba de insertar sin confirmar. Cada una anula lo viejo e inserta el suyo, y quedan todos pendientes | **Esperado (C-016, plan §5.5 "como máximo uno"):** de los 10 códigos enviados, 1 abre sesión. **Obtenido:** 10 de 10 abren sesión. Con 5 `createAccessCode` a la vez (3b) quedan **5 pendientes**. 3 de 3 | **Media.** **Impacto:** se incumple una restricción dura: varios códigos valen a la vez durante 10 minutos. Si se junta con BRK-C-1, multiplica la probabilidad de acertar de quien adivina (con 10 pendientes, cada intento tiene 10 veces más opciones). Para el dueño no se ve nada raro: cualquiera de sus correos le sirve. **Probabilidad:** en el uso normal, ninguna. Solo con pedidos a la vez del correo autorizado (BRK-C-2). El plan (P-2, "se reduce con una transacción") lo daba por mitigado y no lo está | C-016, plan §5.1 (`createAccessCode`), §5.5 |

## Reproducciones
Archivo único: `web/tests/breakers/vs002-breaker-code.test.ts`. Se corre dentro de `web/` con `npx vitest run tests/breakers/vs002-breaker-code.test.ts`. Necesita `DATABASE_URL` de una base **PostgreSQL real** con las migraciones 0000-0003 (`web/.env.local`, o el PostgreSQL 17 de la CI). **Vacía** `access_codes`, `sessions`, `access_code_requests` y `login_lockout` de esa base: nunca contra `dev`, `preview` ni producción. Con PGlite no se reproduce, porque atiende las consultas en serie (no lo corrí con PGlite).

Código completo (corre solo, sin nada más de mi carpeta):

```ts
// breaker-code VS-002 ronda 1. Reproducciones contra PostgreSQL real (rama de Neon break-codigo, DATABASE_URL de
// web/.env.local). Solo funciones públicas del plan §5.1. Nunca contra BASE_URL. No imprime la conexión.
import { existsSync } from "node:fs";
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import * as schema from "@/db/schema";
import type { Db } from "@/db/client";
import { createAccessCode } from "@/server/auth/access-code";
import { requestAccessCodeHandler } from "@/server/auth/request-access-code-handler";
import { verifyAccessCode } from "@/server/auth/verify-access-code";
import type { EmailMessage } from "@/server/email/email-sender";

// Vitest pone BASE_URL="/" (la base de Vite); solo una dirección http sería un entorno publicado.
const isPublished = () => /^https?:/i.test(process.env.BASE_URL ?? "");
if (isPublished()) throw new Error("Nunca contra BASE_URL");
if (existsSync(".env.local")) process.loadEnvFile(".env.local");
if (isPublished()) throw new Error("Nunca contra BASE_URL");
if (!process.env.DATABASE_URL) throw new Error("Falta DATABASE_URL (rama break-codigo)");

const OWNER = "dueno@gmail.com";
const SECRET = "breaker-hash-secret-not-a-real-secret-000";
const BURST = 20;

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  max: BURST,
  connectionTimeoutMillis: 15_000, // L-083: un corte de red falla con su causa, no como Test timeout
});
const db = drizzle({ client: pool, schema }) as unknown as Db;

async function clean(): Promise<void> {
  await pool.query("delete from access_codes");
  await pool.query("delete from sessions");
  await pool.query("delete from access_code_requests");
  await pool.query("delete from login_lockout");
}

beforeAll(async () => {
  // Abre las BURST conexiones antes de la ráfaga, para que la ráfaga no espere a conectar.
  await Promise.all(Array.from({ length: BURST }, () => pool.query("select pg_sleep(0.2)")));
}, 60_000);
beforeEach(clean, 60_000);
afterAll(async () => {
  await clean();
  await pool.end();
}, 60_000);

const codeOf = (mail: EmailMessage) => /\n([0-9]{6})\n/.exec(mail.text)?.[1] ?? "";
const post = (email: string) =>
  new Request("http://localhost/api/login/code", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email }),
  });

describe("BRK-C-1 — una ráfaga de códigos equivocados prueba más de 5 antes del bloqueo (A-008)", () => {
  it("BRK-C-1 — 20 códigos a la vez: solo 5 deberían probarse", async () => {
    const now = new Date();
    const wrong = Array.from({ length: BURST }, (_, i) => String(100000 + i));
    const results = await Promise.all(wrong.map((code) => verifyAccessCode(db, { code }, { now, hashSecret: SECRET })));
    const { rows } = await pool.query("select failed_attempts from login_lockout where id = 1");
    const tried = rows[0].failed_attempts as number;
    const answered = results.map((r) => r.kind).join(",");
    console.log(`BRK-C-1: códigos probados contra la base = ${tried}; respuestas = ${answered}`);
    expect(tried, "códigos que se probaron contra la base (A-008: 5 y bloqueo)").toBeLessThanOrEqual(5);
  }, 60_000);

  it("BRK-C-1b — el código bueno al final de una ráfaga de 19 equivocados entra pese al bloqueo", async () => {
    const now = new Date();
    await createAccessCode(db, { now, hashSecret: SECRET, generateCode: () => "999999" });
    const codes = [...Array.from({ length: BURST - 1 }, (_, i) => String(100000 + i)), "999999"];
    const results = await Promise.all(codes.map((code) => verifyAccessCode(db, { code }, { now, hashSecret: SECRET })));
    const last = results[BURST - 1].kind;
    console.log(`BRK-C-1b: el código bueno (enviado el último de ${BURST}) respondió ${last}`);
    expect(last, "con 19 equivocados antes, la entrada está bloqueada").toBe("locked");
  }, 60_000);
});

describe("BRK-C-2 — pedidos a la vez saltan el límite de 1 código por minuto (C-020, A-012)", () => {
  async function burst(email: string, sendDelayMs: number) {
    const sent: EmailMessage[] = [];
    const sendEmail = async (m: EmailMessage) => {
      await new Promise((r) => setTimeout(r, sendDelayMs)); // lo que tarda Resend en responder
      sent.push(m);
    };
    const deps = { db, authorizedEmail: OWNER, hashSecret: SECRET, sendEmail };
    const responses = await Promise.all(Array.from({ length: 10 }, () => requestAccessCodeHandler(post(email), deps)));
    const statuses = responses.map((r) => r.status);
    const { rows } = await pool.query("select count(*)::int as n from access_code_requests");
    return { statuses, sent, recorded: rows[0].n as number };
  }

  it("BRK-C-2 — 10 pedidos a la vez con el correo autorizado (envío de 300 ms): debería salir 1 correo", async () => {
    const { statuses, sent, recorded } = await burst(OWNER, 300);
    console.log(`BRK-C-2: respuestas = ${statuses.join(",")}; correos enviados = ${sent.length}; pedidos anotados = ${recorded}`);
    expect(sent.length, "correos enviados en el mismo minuto (A-012: 1)").toBe(1);
  }, 60_000);

  it("BRK-C-2b — igual, con un envío instantáneo", async () => {
    const { statuses, sent, recorded } = await burst(OWNER, 0);
    console.log(`BRK-C-2b: respuestas = ${statuses.join(",")}; correos enviados = ${sent.length}; pedidos anotados = ${recorded}`);
    expect(sent.length, "correos enviados en el mismo minuto (A-012: 1)").toBe(1);
  }, 60_000);

  it("BRK-C-2c — 10 pedidos a la vez con otro correo: debería aceptarse 1", async () => {
    const { statuses, recorded } = await burst("otra.persona@gmail.com", 0);
    console.log(`BRK-C-2c: respuestas = ${statuses.join(",")}; pedidos anotados = ${recorded}`);
    expect(statuses.filter((s) => s === 200).length, "pedidos aceptados en el mismo minuto").toBe(1);
  }, 60_000);
});

describe("BRK-C-3 — pedidos a la vez dejan varios códigos que sirven (C-016)", () => {
  it("BRK-C-3 — de los códigos que llegaron al correo, solo el último debería entrar", async () => {
    const sent: EmailMessage[] = [];
    const sendEmail = async (m: EmailMessage) => {
      await new Promise((r) => setTimeout(r, 300));
      sent.push(m);
    };
    const deps = { db, authorizedEmail: OWNER, hashSecret: SECRET, sendEmail };
    await Promise.all(Array.from({ length: 10 }, () => requestAccessCodeHandler(post(OWNER), deps)));
    let signedIn = 0;
    for (const mail of sent) {
      const r = await verifyAccessCode(db, { code: codeOf(mail) }, { now: new Date(), hashSecret: SECRET });
      if (r.kind === "signedIn") signedIn += 1;
    }
    console.log(`BRK-C-3: correos con código = ${sent.length}; códigos que abrieron sesión = ${signedIn}`);
    expect(signedIn, "códigos que abren sesión (C-016: solo vale el último)").toBeLessThanOrEqual(1);
  }, 60_000);

  it("BRK-C-3b — 5 createAccessCode a la vez dejan más de un código pendiente", async () => {
    const now = new Date();
    await Promise.all(
      ["111111", "222222", "333333", "444444", "555555"].map((c) =>
        createAccessCode(db, { now, hashSecret: SECRET, generateCode: () => c }),
      ),
    );
    const { rows } = await pool.query(
      "select count(*)::int as n from access_codes where used_at is null and voided_at is null and expires_at > $1",
      [now],
    );
    console.log(`BRK-C-3b: códigos pendientes = ${rows[0].n}`);
    expect(rows[0].n, "códigos pendientes (C-016: como máximo 1)").toBeLessThanOrEqual(1);
  }, 60_000);
});
```

### BRK-C-1
Salida (corrida 1; las corridas 2 y 3 dan lo mismo, cambia solo el orden de las respuestas):
```
BRK-C-1: códigos probados contra la base = 20; respuestas = invalidCode,locked,locked,locked,locked,locked,locked,locked,invalidCode,invalidCode,locked,locked,locked,locked,locked,locked,locked,locked,locked,invalidCode
AssertionError: códigos que se probaron contra la base (A-008: 5 y bloqueo): expected 20 to be less than or equal to 5
BRK-C-1b: el código bueno (enviado el último de 20) respondió signedIn
AssertionError: con 19 equivocados antes, la entrada está bloqueada: expected 'signedIn' to be 'locked'
```
Las respuestas ya dicen `locked` desde el 5.º equivocado, pero los 20 llegaron a probarse contra la base (`failed_attempts = 20`). En 1b el bueno entra, y `resetFailedAttempts` deja el conteo en 0.

### BRK-C-2
```
BRK-C-2: respuestas = 200,200,200,200,200,200,200,200,200,200; correos enviados = 10; pedidos anotados = 10
AssertionError: correos enviados en el mismo minuto (A-012: 1): expected 10 to be 1
BRK-C-2b: respuestas = 200,200,200,200,200,200,200,200,200,200; correos enviados = 10; pedidos anotados = 10
AssertionError: correos enviados en el mismo minuto (A-012: 1): expected 10 to be 1
BRK-C-2c: respuestas = 200,200,200,200,200,200,200,200,200,200; pedidos anotados = 10
AssertionError: pedidos aceptados en el mismo minuto: expected 10 to be 1
```
El envío es falso (una lista en memoria): ningún correo real salió.

### BRK-C-3
```
BRK-C-3: correos con código = 10; códigos que abrieron sesión = 10
AssertionError: códigos que abren sesión (C-016: solo vale el último): expected 10 to be less than or equal to 1
BRK-C-3b: códigos pendientes = 5
AssertionError: códigos pendientes (C-016: como máximo 1): expected 5 to be less than or equal to 1
```

**Corridas:** 3 de 3, a las 12:05:45, 12:06:13 y 12:06:30. En las tres fallan los 7 casos con los mismos números. Ningún timeout de conexión (L-083).

## Sospechas sin confirmar
- **Agotar el cupo de Resend con una ráfaga de 100:** es la extensión de BRK-C-2 (corrí 10). No lo corrí con 100; con un envío falso el mecanismo es el mismo.
- **Por HTTP en Vercel:** reproduje a nivel de función, con un grupo de 20 conexiones, contra PostgreSQL real. No probé la ruta HTTP: no se levanta servidor ni se usa la previsualización. En Vercel cada instancia tiene su propio grupo de conexiones (`pg` usa 10 por defecto) y puede haber varias instancias, así que espero lo mismo. No está verificado.
- **Fallo de la base entre enviar y anotar** (`request-access-code-handler.ts:51-54`): si `recordCodeRequest` falla después de enviar el correo, el dueño ve el error general (500). Sin embargo, el código le llegó y sirve, y ese pedido no cuenta para el límite. Lo leí en el código; no lo provoqué.
- **Fallo de la base entre marcar el código y abrir la sesión** (`verify-access-code.ts:32-50`): el código queda gastado y el dueño ve el error general; tiene que pedir otro. Lo leí en el código; no lo provoqué.

## Lo que revisé y resistió
- **Bordes de tiempo** (leídos en el código; el tester los cubre con reloj fijo, no los repetí): código `gt(expires_at, now)` → vencido a los 10 min exactos; sesión `gt(expires_at, now)` → vencida a los 7 días exactos; bloqueo `lte(locked_until, now)` → termina a los 15 min exactos; minuto y hora con `gt(requested_at, now − X)` → se acepta a los 60 s y a los 60 min exactos; día `gte(00:00 UTC)` con `setUTCHours`. Todas las columnas son `timestamp with time zone` (migraciones 0001-0003): no dependen de la zona horaria del portátil.
- **`parseEmail` / `OUTER_BLANKS`:** quita solo espacios y tabuladores de los extremos. La mirada atrás de la expresión regular evita el retroceso cuadrático con muchos espacios. Solo acepta ASCII. Un valor que no es texto → `""` → inválido. La longitud se mide después de quitar los espacios. El correo **se envía a `AUTHORIZED_EMAIL`**, no a lo que se escribió (`:51`).
- **`verifyAccessCode`:** la forma `^[0-9]{6}$` es solo ASCII (dígitos de ancho completo → forma inválida). Un número JSON → `""` → forma inválida, que no cuenta. Marcar el código como usado es una sola sentencia (el mismo código dos veces a la vez: lo prueba el coder).
- **Sesión y panel:** `findValidSession` falla cerrado sin token o con un secreto corto. `proxy.ts` falla cerrado si la base cae. `createLinkHandler` revisa la sesión **antes** de leer el cuerpo. `readSessionToken` toma la primera cookie con el nombre exacto. El token tiene 256 bits y en la base solo está su huella. `Max-Age=604800` = 7 días.
- **Lo que ya existía:** la redirección (`[shortCode]/route.ts`) solo agregó la captura de `getDb()` y no lee la cookie. `messagePageResponse` solo pasó a exportarse. `ShortenForm` solo movió `TextField` a su propio archivo (sin cambio de comportamiento: `help` pasó a ser opcional y `aria-describedby` se arma solo con lo que existe). Rutas: `/login` y `/admin` tienen 5 caracteres y no chocan con un código corto de 6.
- **Configuración:** sin `AUTHORIZED_EMAIL`, o con `AUTH_HASH_SECRET` de menos de 32 caracteres → 500 sin guardar nada. Sin `DATABASE_URL` → 500 en las 4 rutas.
- **Pantalla:** `if (sending) return` en los dos formularios evita el doble envío por clic. Por eso BRK-C-2 y BRK-C-3 no ocurren usando la pantalla.

## Lecciones propuestas
- **Una transacción no garantiza "como máximo uno":** en READ COMMITTED (el aislamiento por defecto de PostgreSQL), "anular lo pendiente e insertar el nuevo" deja varios pendientes si dos transacciones corren a la vez. Y "mirar un límite → actuar → anotar" deja pasar ráfagas. Para que se cumpla hace falta que la base lo imponga: un candado (`pg_advisory_xact_lock` o `SELECT … FOR UPDATE` sobre una fila) o un índice único parcial. **Por qué:** el plan dio BRK-C-3 por mitigado con la transacción, y R-9 dio por atómico el bloqueo. **Cómo aplicarla:** toda regla de concurrencia se prueba contra PostgreSQL real (la CI ya tiene PostgreSQL 17), no contra PGlite, que atiende en serie. → VEGU
- **Herramienta:** Vitest pone `process.env.BASE_URL = "/"` (la base de Vite). Una guarda "nunca contra `BASE_URL`" en una prueba de Vitest debe exigir que empiece por `http`; si no, siempre se dispara.

## Autorrevisión
**Rondas:** 2 · **Ronda 1:** 2 ❌ → (5) en la prosa del impacto de BRK-C-2 hablaba de agotar el cupo con 100 pedidos sin haberlo corrido: lo pasé a "Sospechas". (10) No había dicho que la reproducción no se pone en rojo con PGlite: lo agregué en "Reproducciones" y en la tabla · **Ronda 2:** 0 ❌

**Matriz de cobertura** (H = hallazgo · R = resistió · NA = no aplica):

| Archivo del diff | Validación | Límites | Valores exactos | Fechas | Base de datos / a la vez | Errores |
|---|---|---|---|---|---|---|
| `auth/verify-access-code.ts` | R (forma ASCII, no texto → forma) | **H BRK-C-1** (más de 5 probados) | NA (sin cantidades) | R (`gt` en 10 min) | **H BRK-C-1** | Sospecha (sesión que falla tras gastar el código) |
| `auth/login-lockout.ts` | NA | **H BRK-C-1** (revisar y contar por separado) | R (5, 15 min) | R (`lte`) | **H BRK-C-1** (la suma es atómica; la revisión no) | R (se propaga al manejador → 500) |
| `auth/access-code.ts` | NA | R (código de 6 con ceros, `randomInt` 0–999999) | R | R (+10 min) | **H BRK-C-3** | R (al fallar el envío se anula) |
| `auth/request-access-code-handler.ts` | R (configuración, cuerpo, correo) | **H BRK-C-2** | NA | R (un solo `now`) | **H BRK-C-2** | Sospecha (falla al anotar tras enviar) |
| `auth/code-request-limits.ts` | NA | R (≥20, ≥10, >0) | R | R (UTC, `gt`/`gte`) | **H BRK-C-2** (solo lectura) | R |
| `auth/email.ts` | R | R (254 tras quitar espacios) | NA | NA | NA | R (nunca lanza) |
| `auth/session.ts` | R (sin token o secreto corto → falso) | NA | R (7 días en ms) | R (`gt`) | R (token único de 256 bits) | R (se propaga; el proxy falla cerrado) |
| `auth/session-cookie.ts` | R (nombre exacto, primera cookie) | NA | R (`Max-Age=604800`) | NA | NA | R |
| `auth/secret-hash.ts` · `access-code-email.ts` | NA | NA | R (HMAC en hexadecimal, código en su propia línea) | NA | NA | NA |
| `auth/verify-access-code-handler.ts` | R (secreto, cuerpo) | NA | NA | R (un solo `now`) | ver BRK-C-1 | R (try → 500) |
| `email/email-sender.ts` | NA | R (10 s de espera máxima) | NA | NA | NA | R (`error` de Resend → rechaza) |
| `http/json.ts` | R (tipo antes del `;`, minúsculas) | NA | NA | NA | NA | R (JSON roto → null) |
| `proxy.ts` | R | NA | NA | R (`new Date()`) | R | R (falla cerrado) |
| `links/create-link-handler.ts` | R (sesión antes del cuerpo) | NA | NA | R (mismo `now`) | NA | R |
| `app/**/route.ts` (4) · `app/login/page.tsx` | R | NA | NA | NA | NA | R (sin `DATABASE_URL` → 500) |
| `db/schema.ts` · `drizzle/0001-0003` | R (no nulos) | NA | NA | R (`timestamptz`) | R (índice único de sesiones; ninguno para "un pendiente", ver BRK-C-3) | NA |
| `ui/LoginScreen.tsx` · `SentToEmail.tsx` · `TextField.tsx` · `ShortenForm.tsx` · `Alert.tsx` · `texts.ts` | R (la validación real está en el servidor) | NA | NA | NA | R (`if (sending) return`) | R (`catch` → error general) |

| # | Punto | Resultado | Evidencia |
|---|---|---|---|
| 1 | Matriz de cobertura | ✅ | La matriz de arriba: cada archivo de código del diff por las 6 categorías; el catálogo `edge-cases` §3 (código de acceso), §4 (vigencia, sesión, bloqueo, intentos 4/5/6) y §7 (doble envío, dos dispositivos a la vez) |
| 2 | Lo que llama al código nuevo | ✅ | La redirección, `createLinkHandler`, `proxy.ts` y `ShortenForm`/`TextField` revisados ("Lo que ya existía"); las rutas de `app/` llaman a los manejadores con `getDb()` |
| 3 | No repetí al tester | ✅ | El tester cubre los bordes de tiempo, la forma, TC-089 (4 a la vez con PGlite: "la cuenta no pierde ninguno") y deja R-9 sin prueba (tester.md:415). Lo mío es la ráfaga contra PostgreSQL real, que no está en su reporte |
| 4 | Cada reproducción falla por la razón que dice | ✅ | BRK-C-1: `failed_attempts` 20 > 5 y `signedIn` ≠ `locked`. BRK-C-2: correos 10 ≠ 1 y aceptados 10 ≠ 1. BRK-C-3: sesiones abiertas 10 > 1 y pendientes 5 > 1. No hay fallos de conexión ni de preparación |
| 5 | Cada variante en prosa, corrida | ✅ | Corridas: 1, 1b, 2 (300 ms), 2b (0 ms), 2c (otro correo), 3, 3b. "100 a la vez" y "por HTTP" están en Sospechas |
| 6 | 3 corridas | ✅ | 3 de 3 en los 7 casos (12:05:45, 12:06:13, 12:06:30) |
| 7 | Código completo y que corre solo | ✅ | El archivo completo está copiado arriba. Solo depende de la app (`@/…`), de `pg`/`drizzle` ya instalados y de `DATABASE_URL` |
| 8 | Nada de "Fuera de alcance", "Bordes que esperan" ni `tech-debt.md` | ✅ | §5 y §7 de VS-002 no hablan de peticiones a la vez; `tech-debt.md` llega hasta DT-017 y no las menciona. Sí está en el plan como **R-9** y en P-2/P-5: lo reporto como **más grave** y lo digo en el Resumen y en la tabla |
| 9 | Gravedad razonada | ✅ | Impacto y probabilidad en cada fila de la tabla |
| 10 | Prueba del coder | ✅ | **Sí, contra PostgreSQL real** (rama de Neon o el PostgreSQL 17 de la CI) en los 3. **No con PGlite** (atiende en serie; no lo corrí). El Manager decide dónde corre esa prueba en rojo |
| 11 | "Qué se rompe" como lo vería alguien usando la app | ✅ | Escrito en términos de códigos, correos y entrada al panel |
| 12 | Causa en el diff; nada de estilo ni de seguridad pura | ✅ | `verify-access-code.ts:29,45,49`, `login-lockout.ts:19-27`, `request-access-code-handler.ts:47,51,54`, `code-request-limits.ts:16-25` y `access-code.ts:26-34` son archivos nuevos del diff. Los hallazgos rompen reglas del dominio (A-008, C-016, C-020); BRK-C-1 toca además seguridad y lo dejo dicho para security |

STATUS: DONE
