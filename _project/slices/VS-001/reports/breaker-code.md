# Ronda 1 - VS-001

# Reporte del breaker-code — VS-001
**Fecha:** 2026-12-08 · **Base:** `main...HEAD` (commit 4e6ca12) · **Nivel:** Alto · **Reproducciones:** `web/tests/breakers/vs001-breaker-code.test.ts` (hallazgos, en rojo) y `web/tests/breakers/vs001-breaker-code-probes.test.ts` (sondas de causa y de lo que resistió, en verde)

## Resumen
**4 hallazgos, todos de gravedad propuesta Baja.** Ninguno pierde datos ni deja entrar sin clave. El más relevante es **BRK-C-2**: la regla de repetidas (C-002, C-015, restricciones duras) se salta con formas raras de escribir la misma dirección (`https:///…`, `\` en vez de `/`, `%2E` en el dominio). Así se guardan dos enlaces que abren exactamente el mismo destino. Los otros tres son entradas o configuraciones que terminan en un error genérico (500) en vez de en una respuesta clara: U+0000, una dirección que crece al pasarla a minúsculas y `DATABASE_URL` ausente.
**Borde asignado** (el filtro de forma de `openShortLinkHandler`): con la base caída **resiste**, porque responde 404 sin consultar (sonda con control). La excepción es la configuración sin `DATABASE_URL`: ahí la ruta real lanza antes de llegar al filtro (BRK-C-3).

## Hallazgos
| ID | Qué se rompe | Causa (archivo:línea) | Esperado vs. obtenido | Gravedad propuesta (Alta/Media/Baja) | Restricción o criterio afectado |
|---|---|---|---|---|---|
| BRK-C-1 | El dueño pega una descripción o una dirección que trae un carácter nulo invisible (U+0000; puede venir de un PDF o de otra app). Al pulsar **Acortar** ve "No se pudo crear el enlace. Revise su conexión e inténtelo de nuevo.", y reintentar nunca funciona: el mensaje lo manda a revisar una conexión que está bien. Lo escrito no se pierde | `web/src/server/links/validate-link-input.ts:30` (el rechazo de espacios en blanco, `/\s/`, no cubre U+0000, y `new URL` lo acepta y lo codifica) y `:44-47` (la descripción no revisa caracteres de control). PostgreSQL rechaza el texto en `create-link.ts:31-42` (`invalid byte sequence for encoding "UTF8": 0x00`) y el manejador lo convierte en 500 en `create-link-handler.ts:64-65` | **Esperado:** 201 (se guarda) o 400 con un mensaje del campo; cuál de los dos lo decide el usuario. **Obtenido:** 500 `{"error":"INTERNAL_ERROR"}`, en la descripción y en la dirección larga | **Baja.** Impacto: mensaje engañoso y un enlace que no se puede crear, sin pérdida de datos. Probabilidad: muy baja, porque U+0000 casi nunca llega al portapapeles | C-001 y C-004 (el servidor acepta una entrada que no puede guardar). Plan §5.1.1 |
| BRK-C-2 | El dueño puede guardar **dos enlaces cortos que abren exactamente la misma página**, sin el aviso "Esta dirección larga ya está guardada", si una de las dos direcciones está escrita de forma rara: `https:///ejemplo.com/a` (tres barras), `https://ejemplo.com\a` (barra invertida) o `https://ejemplo%2Ecom/a` (punto codificado). Con tres barras, incluso `https:///EJEMPLO.COM/a` y `https:///ejemplo.com/a` quedan como distintas, aunque C-015 dice que el dominio se compara sin mayúsculas | `web/src/server/links/normalize-long-url.ts:3`: la normalización separa la autoridad por el texto literal, hasta el primer `/`. En cambio, `validate-link-input.ts:32` (y la redirección, `open-short-link-handler.ts:36`) leen la dirección con `new URL`, que trata `\` como `/`, se salta las barras de más y decodifica `%2E`. Las dos lecturas no coinciden | **Esperado:** 409 `DUPLICATE_LONG_URL` y un solo enlace en la tabla. **Obtenido:** 201 y un segundo enlace. El control de la prueba confirma que los dos `Location` son idénticos (`https://ejemplo.com/a`) | **Baja.** Impacto: una restricción dura incumplida (dos enlaces al mismo destino), sin pérdida de datos y con la redirección correcta. Probabilidad: baja; las tres barras o la `\` salen de un error de tecleo o de pegar una ruta escrita en Windows. **El Manager puede subirla a Media** por tratarse de una restricción dura | **C-002, C-015** (duras). Plan §5.1.2 |
| BRK-C-3 | Si en un entorno publicado falta la variable `DATABASE_URL` (por ejemplo, una previsualización nueva en la que la integración de Neon no creó la rama), quien abre cualquier dirección corta ve la página de error genérica de Next.js, no "No se pudo abrir el enlace". También la ve con un código mal formado como `/aB3x-9`, que debía dar "Enlace no encontrado" sin tocar la base | `web/src/app/[shortCode]/route.ts:7`: `getDb()` se evalúa **antes** de entrar en `openShortLinkHandler`, fuera de su `try` y antes del filtro de forma. Y `web/src/db/client.ts:17` lanza `DATABASE_URL_MISSING`. Lo mismo pasa en `web/src/app/api/links/route.ts:7` (no lo corrí; ver "Sospechas") | **Esperado:** `/aB3x-9` → 404 "Enlace no encontrado"; `/aB3xY9` → 500 con la página "No se pudo abrir el enlace" (F-002, estado 3). **Obtenido:** la ruta lanza `Error: DATABASE_URL_MISSING` en los dos casos | **Baja.** Impacto: quien recibió el enlace ve una página genérica en inglés en vez de la página de la app; el enlace no se abre en ningún caso. Probabilidad: baja, porque solo pasa con una configuración incompleta. **Más que el borde que espera:** la fila de §7 dice "hoy 404 sin consultar" con la base caída; eso es cierto si la conexión falla (lo verifiqué), pero no si la variable falta | F-002, estado 3. Plan §5.1 ("nunca lanza") y §5.4. Borde de §7 asignado a esta revisión |
| BRK-C-4 | Una dirección válida de **exactamente 2048 caracteres** (el máximo, A-009) que lleva la letra `İ` (I mayúscula con punto, del turco) antes del dominio no se puede guardar: el dueño ve "No se pudo crear el enlace. Revise su conexión…" | `web/src/server/links/normalize-long-url.ts:13`: `toLowerCase()` convierte `İ` en **dos** caracteres (`i` + punto combinante), así que la dirección normalizada pasa de 2048. `validate-link-input.ts:40` solo mide `longUrl`, y la columna `normalized_url varchar(2048)` (`drizzle/0000_create_links.sql:5`) la rechaza: `value too long for type character varying(2048)` | **Esperado:** 201 (la dirección es válida y mide 2048). **Obtenido:** 500 `INTERNAL_ERROR` | **Baja.** Impacto: un enlace no se puede crear, con mensaje engañoso. Probabilidad: casi nula, porque exige estar en el máximo **y** usar `İ` en el usuario o el dominio | A-009, C-015. Plan §5.1.1 y §5.3 |

**Qué esperado decide el usuario:**
- **BRK-C-1:** ¿se acepta el carácter (y se guarda sin él) o se rechaza con un mensaje del campo?
- **BRK-C-2:** ¿las tres formas raras cuentan como repetidas, o la app las rechaza por formato?

Las dos respuestas son decisiones de alcance; no las elijo yo.

## Reproducciones
Archivo `web/tests/breakers/vs001-breaker-code.test.ts`. Corre solo, dentro de `web/`, con `npx vitest run tests/breakers/vs001-breaker-code.test.ts`. Usa únicamente `createTestDb`, `links`, `createLinkHandler`, `openShortLinkHandler` (plan §5.1 y §5.2) y la ruta real `@/app/[shortCode]/route` (§3 P-9).

```ts
// Reproducciones del breaker-code, VS-001 ronda 1. Cada prueba FALLA hoy y muestra un hallazgo.
// Solo usa las interfaces públicas del plan (§5.1, §5.2) y la ruta real de Next.js de §3 P-9.
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { createTestDb } from "@/db/test-db";
import { links } from "@/db/schema";
import { createLinkHandler } from "@/server/links/create-link-handler";
import { openShortLinkHandler } from "@/server/links/open-short-link-handler";

const USER = "breaker-user";
const KEY = "breaker-key";
const NUL = String.fromCharCode(0);
const DOTTED_I = String.fromCharCode(0x130); // "İ": en minúsculas son 2 caracteres ("i" + punto combinante)

function postLink(body: unknown): Request {
  return new Request("https://app.test/api/links", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: "Basic " + Buffer.from(`${USER}:${KEY}`).toString("base64"),
    },
    body: JSON.stringify(body),
  });
}

function codes(...list: string[]): () => string {
  let i = 0;
  return () => list[i++];
}

describe("BRK-C-1 — un carácter nulo (U+0000) pasa la validación y la base lo rechaza: 500", () => {
  it("BRK-C-1 — descripción con U+0000 en medio: se esperaba 201 o 400, no 500", async () => {
    const { db, close } = await createTestDb();
    try {
      const res = await createLinkHandler(
        postLink({ longUrl: "https://ejemplo.com/nulo-desc", description: "Informe" + NUL + "2026" }),
        { db, adminUser: USER, adminKey: KEY, generateCode: codes("aaaaa1") },
      );
      const body = await res.json();
      expect(body, "la entrada pasó validateLinkInput; crearla no debe terminar en INTERNAL_ERROR").not.toEqual({
        error: "INTERNAL_ERROR",
      });
      expect([201, 400]).toContain(res.status);
    } finally {
      await close();
    }
  });

  it("BRK-C-1 — dirección larga con U+0000 en la ruta: se esperaba 201 o 400, no 500", async () => {
    const { db, close } = await createTestDb();
    try {
      const res = await createLinkHandler(
        postLink({ longUrl: "https://ejemplo.com/a" + NUL + "b", description: "Nulo en la dirección" }),
        { db, adminUser: USER, adminKey: KEY, generateCode: codes("aaaaa2") },
      );
      const body = await res.json();
      expect(body, "la entrada pasó validateLinkInput; crearla no debe terminar en INTERNAL_ERROR").not.toEqual({
        error: "INTERNAL_ERROR",
      });
      expect([201, 400]).toContain(res.status);
    } finally {
      await close();
    }
  });
});

describe("BRK-C-2 — con tres barras (https:///dominio) el dominio no se compara sin mayúsculas (C-015)", () => {
  it("BRK-C-2 — https:///EJEMPLO.COM/a tras https:///ejemplo.com/a: se esperaba 409 (mismo dominio, mismo destino)", async () => {
    const { db, close } = await createTestDb();
    try {
      const deps = { db, adminUser: USER, adminKey: KEY, generateCode: codes("bbbbb1", "bbbbb2") };
      const first = await createLinkHandler(postLink({ longUrl: "https:///ejemplo.com/a", description: "uno" }), deps);
      expect(first.status, "la primera se crea").toBe(201);
      const second = await createLinkHandler(postLink({ longUrl: "https:///EJEMPLO.COM/a", description: "dos" }), deps);
      // Las dos llevan al mismo sitio: el navegador y la app leen el dominio como ejemplo.com.
      const l1 = (await openShortLinkHandler("bbbbb1", { db })).headers.get("location");
      const l2 = (await openShortLinkHandler("bbbbb2", { db })).headers.get("location");
      expect({ l1, l2 }, "control: si se guardaron las dos, abren el mismo destino").toSatisfy(
        (v: { l1: string | null; l2: string | null }) => v.l2 === null || v.l1 === v.l2,
      );
      expect(second.status, "C-015: el dominio se compara sin distinguir mayúsculas → repetida").toBe(409);
      expect(await db.select().from(links), "no se guarda un segundo enlace").toHaveLength(1);
    } finally {
      await close();
    }
  });

  it("BRK-C-2 — variante: https:///ejemplo.com/a tras https://ejemplo.com/a: se esperaba 409 (mismo destino)", async () => {
    const { db, close } = await createTestDb();
    try {
      const deps = { db, adminUser: USER, adminKey: KEY, generateCode: codes("ccccc1", "ccccc2") };
      const first = await createLinkHandler(postLink({ longUrl: "https://ejemplo.com/a", description: "uno" }), deps);
      expect(first.status, "la primera se crea").toBe(201);
      const second = await createLinkHandler(postLink({ longUrl: "https:///ejemplo.com/a", description: "dos" }), deps);
      expect(second.status, "C-002: la misma dirección (mismo destino) no se registra dos veces").toBe(409);
    } finally {
      await close();
    }
  });

  for (const variant of ["https://ejemplo.com\\a", "https://ejemplo%2Ecom/a"]) {
    it(`BRK-C-2 — variante: ${variant} tras https://ejemplo.com/a: se esperaba 409 (mismo destino)`, async () => {
      const { db, close } = await createTestDb();
      try {
        const deps = { db, adminUser: USER, adminKey: KEY, generateCode: codes("eeeee1", "eeeee2") };
        expect((await createLinkHandler(postLink({ longUrl: "https://ejemplo.com/a", description: "uno" }), deps)).status).toBe(201);
        const second = await createLinkHandler(postLink({ longUrl: variant, description: "dos" }), deps);
        const l1 = (await openShortLinkHandler("eeeee1", { db })).headers.get("location");
        const l2 = (await openShortLinkHandler("eeeee2", { db })).headers.get("location");
        expect(l2 === null || l1 === l2, `control: si se guardó, abre el mismo destino (${l1} / ${l2})`).toBe(true);
        expect(second.status, "C-002: la misma dirección (mismo destino) no se registra dos veces").toBe(409);
      } finally {
        await close();
      }
    });
  }
});

describe("BRK-C-3 — sin DATABASE_URL, las rutas reales lanzan en vez de responder su página o su JSON", () => {
  let saved: string | undefined;
  beforeEach(() => {
    saved = process.env.DATABASE_URL;
    delete process.env.DATABASE_URL;
  });
  afterEach(() => {
    if (saved !== undefined) process.env.DATABASE_URL = saved;
  });

  it("BRK-C-3 — GET /aB3x-9 (forma inválida): se esperaba 404 'Enlace no encontrado' sin tocar la base, no una excepción", async () => {
    const { GET } = await import("@/app/[shortCode]/route");
    let thrown: unknown = null;
    let res: Response | null = null;
    try {
      res = await GET(new Request("https://app.test/aB3x-9"), { params: Promise.resolve({ shortCode: "aB3x-9" }) });
    } catch (error) {
      thrown = error;
    }
    expect(thrown, "la ruta no debe lanzar (Next mostraría su 500 genérico)").toBeNull();
    expect(res?.status).toBe(404);
  });

  it("BRK-C-3 — GET /aB3xY9: se esperaba 500 con la página 'No se pudo abrir el enlace', no una excepción", async () => {
    const { GET } = await import("@/app/[shortCode]/route");
    let thrown: unknown = null;
    let res: Response | null = null;
    try {
      res = await GET(new Request("https://app.test/aB3xY9"), { params: Promise.resolve({ shortCode: "aB3xY9" }) });
    } catch (error) {
      thrown = error;
    }
    expect(thrown, "la ruta no debe lanzar (Next mostraría su 500 genérico)").toBeNull();
    expect(res?.status).toBe(500);
    expect(await res!.text()).toContain("No se pudo abrir el enlace");
  });
});

describe("BRK-C-4 — una dirección de 2048 caracteres que crece al pasar a minúsculas: 500", () => {
  it("BRK-C-4 — 'İ' en el usuario de la dirección, 2048 en total: se esperaba 201, no 500", async () => {
    const head = "https://" + DOTTED_I.repeat(10) + "@ejemplo.com/";
    const longUrl = head + "a".repeat(2048 - head.length);
    expect(longUrl.length, "control: exactamente el máximo de A-009").toBe(2048);
    const { db, close } = await createTestDb();
    try {
      const res = await createLinkHandler(postLink({ longUrl, description: "Largo justo" }), {
        db,
        adminUser: USER,
        adminKey: KEY,
        generateCode: codes("ddddd1"),
      });
      expect(await res.json(), "una dirección válida de 2048 se guarda (A-009)").not.toEqual({ error: "INTERNAL_ERROR" });
      expect(res.status).toBe(201);
    } finally {
      await close();
    }
  });
});
```

**Salida** (corrida 3 de 3, resumida; las tres corridas dan lo mismo):
```
 ❯ tests/breakers/vs001-breaker-code.test.ts (9 tests | 9 failed)
 BRK-C-1 descripción      → la entrada pasó validateLinkInput; crearla no debe terminar en INTERNAL_ERROR: expected { error: 'INTERNAL_ERROR' } to not deeply equal { error: 'INTERNAL_ERROR' }
 BRK-C-1 dirección larga  → (el mismo mensaje)
 BRK-C-2 EJEMPLO.COM      → C-015: el dominio se compara sin distinguir mayúsculas → repetida: expected 201 to be 409
 BRK-C-2 https:///        → C-002: la misma dirección (mismo destino) no se registra dos veces: expected 201 to be 409
 BRK-C-2 \a               → (el mismo mensaje; el control de destino idéntico pasó antes)
 BRK-C-2 %2E              → (el mismo mensaje; el control de destino idéntico pasó antes)
 BRK-C-3 /aB3x-9          → la ruta no debe lanzar (Next mostraría su 500 genérico): expected Error: DATABASE_URL_MISSING to be null
 BRK-C-3 /aB3xY9          → (el mismo mensaje)
 BRK-C-4                  → una dirección válida de 2048 se guarda (A-009): expected { error: 'INTERNAL_ERROR' } to not deeply equal { error: 'INTERNAL_ERROR' }
 Test Files  1 failed (1) · Tests  9 failed (9)
```

**Causa confirmada en la base** (sonda en `vs001-breaker-code-probes.test.ts`, que llama a `createLink` directamente):
```
BRK-C-1 error de la base: … || causa: invalid byte sequence for encoding "UTF8": 0x00
BRK-C-4 error de la base: … || causa: value too long for type character varying(2048)
```
La sonda comprueba además que `validateLinkInput(...)` devuelve `ok: true` en los dos casos, y que la dirección de BRK-C-4 normalizada mide 2058 puntos de código.

### Sondas (en verde; causa de los 500 y filtro de forma) — `web/tests/breakers/vs001-breaker-code-probes.test.ts`
```ts
// Sondas del breaker-code (VS-001 ronda 1): NO son hallazgos. Pasan en verde y documentan la causa
// de BRK-C-1 y BRK-C-4 y lo que resistió (filtro de forma de openShortLinkHandler con la base caída).
import { describe, expect, it } from "vitest";
import { createTestDb } from "@/db/test-db";
import { createLink } from "@/server/links/create-link";
import { openShortLinkHandler } from "@/server/links/open-short-link-handler";
import { validateLinkInput } from "@/server/links/validate-link-input";

const NUL = String.fromCharCode(0);
const DOTTED_I = String.fromCharCode(0x130);

async function dbErrorOf(input: { longUrl: string; description: string }): Promise<string> {
  const { db, close } = await createTestDb();
  try {
    await createLink(db, input, { now: () => new Date(), generateCode: () => "zzzzz1" });
    return "SIN ERROR";
  } catch (error) {
    const e = error as Error & { cause?: Error };
    return `${e.message} || causa: ${e.cause?.message ?? "-"}`;
  } finally {
    await close();
  }
}

describe("Sondas — causa de los 500", () => {
  it("SONDA BRK-C-1 — validateLinkInput acepta U+0000 y la base lo rechaza", async () => {
    const input = { longUrl: "https://ejemplo.com/a" + NUL + "b", description: "Informe" + NUL + "2026" };
    expect(validateLinkInput(input).ok).toBe(true);
    const message = await dbErrorOf(input);
    console.log("BRK-C-1 error de la base:", message.replace(NUL, "\\0").slice(-160));
    expect(message).toMatch(/0x00/);
  });

  it("SONDA BRK-C-4 — validateLinkInput acepta 2048 y normalized_url pasa de 2048 al pasar a minúsculas", async () => {
    const head = "https://" + DOTTED_I.repeat(10) + "@ejemplo.com/";
    const longUrl = head + "a".repeat(2048 - head.length);
    expect(validateLinkInput({ longUrl, description: "x" }).ok).toBe(true);
    expect(Array.from(longUrl.slice(0, head.length).toLowerCase() + longUrl.slice(head.length)).length).toBe(2058);
    const message = await dbErrorOf({ longUrl, description: "x" });
    console.log("BRK-C-4 error de la base:", message.slice(-120));
    expect(message).toMatch(/character varying\(2048\)/);
  });
});

describe("Sondas — filtro de forma de openShortLinkHandler (borde asignado a esta revisión)", () => {
  for (const code of ["aB3x-9", "aB3xY9z", "aB3x" + NUL + "9", "x".repeat(5000)]) {
    it(`RESISTE — con la base cerrada, ${JSON.stringify(code.slice(0, 12))} responde 404 sin consultar`, async () => {
      const { db, close } = await createTestDb();
      await close();
      const res = await openShortLinkHandler(code, { db });
      expect(res.status).toBe(404);
      expect(await res.text()).toContain("Enlace no encontrado");
    });
  }

  it("CONTROL — sin el filtro (forma válida, base cerrada) la misma base da 500: el 404 de arriba lo da el filtro", async () => {
    const { db, close } = await createTestDb();
    await close();
    expect((await openShortLinkHandler("aB3xY9", { db })).status).toBe(500);
  });
});
```
Salida: `Tests 7 passed (7)` en las 3 corridas.

## Sospechas sin confirmar
- **BRK-C-3 en `POST /api/links`:** `web/src/app/api/links/route.ts:7` también evalúa `getDb()` antes de `createLinkHandler`. Sin `DATABASE_URL`, una petición **sin clave** recibiría el 500 genérico en vez del 401. El formulario lo mostraría como error general, porque `postLink` atrapa el JSON que no se puede leer. No lo corrí.
- **Neon frente a PGlite:** los dos errores de base (U+0000 y `varchar(2048)`) son del núcleo de PostgreSQL y deberían repetirse en Neon y en el PostgreSQL 17 de la CI. Solo los corrí en PGlite, como pidió el Manager.
- **Mitad de un emoji suelta en la descripción** (un sustituto UTF-16 sin pareja, enviado a mano en el JSON): sospecho que el controlador `pg` la guarda en silencio como `�` (U+FFFD). No lo corrí; para el usuario sería un carácter cambiado sin aviso, y solo pasa con una petición armada a mano.

## Lo que revisé y resistió
- **Filtro de forma de `openShortLinkHandler` (borde de §7 asignado):** con la base **cerrada**, `aB3x-9`, `aB3xY9z`, un código con U+0000 y uno de 5000 caracteres responden 404 "Enlace no encontrado" sin consultar. El **control** (`aB3xY9`, forma válida, con la misma base cerrada) da 500, lo que demuestra que el 404 lo pone el filtro (4 sondas en verde, 3 de 3). Sin el filtro, esos códigos darían 500 con la base caída, y el de U+0000 también con la base viva, porque PostgreSQL rechaza 0x00. **Ninguna prueba del tester ni del coder lo vigila:** todos los `notFound` de TC-045 y TC-046 usan la base viva, así que quitar el filtro no pone nada en rojo. Eso le toca a la mutación o al reviewer, no es un fallo de la app. La forma usa `^…$` sin la bandera `m`: un salto de línea al final no la engaña.
- **`validate-link-input.ts`:**
  - límites de 2048 y 150, medidos después de recortar, como dice §5.1.1;
  - un solo error por campo;
  - un cuerpo que no es objeto, o un campo que no es texto, se trata como vacío (`null`, arreglo, número);
  - el `shortCode` enviado se ignora;
  - el largo en UTF-16 (`.length`) es igual o mayor que el que cuenta PostgreSQL (puntos de código), así que `long_url varchar(2048)` nunca se desborda;
  - la descripción se mide en puntos de código, igual que `varchar(150)`.
- **`normalize-long-url.ts`** con direcciones normales: `/` frente a vacío, `?` y `#` justo después del dominio (`https://ejemplo.com/?x` = `https://ejemplo.com?x`) y el esquema en mayúsculas. Lo que falla son solo las formas raras de BRK-C-2.
- **`create-link.ts`:**
  - un solo `now()` para las dos fechas, guardadas en UTC con `timestamptz`;
  - `onConflictDoNothing` + `returning()` responde 409 sin lanzar;
  - un choque del código corto entre dos peticiones simultáneas da 500, ya aceptado en el plan (§3 P-6, punto c).
- **`create-link-handler.ts`:**
  - orden acceso → cuerpo → validación → creación;
  - todo dentro de `try`;
  - `Cache-Control: no-store` en todas las respuestas.
- **`open-short-link-handler.ts`:** `new URL(longUrl).href` codifica los controles C0, `DEL` y lo que no es ASCII, así que el encabezado `Location` siempre es válido. La entrada guardada ya pasó `new URL` al validarse, así que no lanza.
- **`short-code.ts`:** `randomInt(62)` cubre el alfabeto completo (sin el error de uno de menos) y `maxAttempts` hace exactamente 5 intentos (lo prueba la unitaria del coder).
- **`admin-auth.ts` y `proxy.ts`:** usuario o clave vacíos o ausentes dan `false`; un encabezado sin `:` da `false`. No profundicé en el ataque, porque es del security.
- **`ShortenForm.tsx` (lo que llama a la API):** un 500 con cuerpo HTML (BRK-C-3, `/api/links`) hace fallar `response.json()`, y el `catch` lo vuelve error general sin perder lo escrito. La guarda `if (sending) return` evita el doble envío (ya lo cubre el tester en la E2E del estado 4).
- **`message-page-html.ts`:** solo interpola textos fijos de `texts.ts`, nunca la dirección pedida.
- **Lo que existía antes:** es la walking skeleton, así que no hay código previo en `main` que la slice pueda romper. Revisé los llamadores de cada pieza nueva: las rutas `route.ts`, `proxy.ts` y el formulario.

**Matriz de cobertura** (H = hallazgo · R = resistió · — = no aplica, con su razón)

| Archivo | Validación | Límites | Valores exactos | Fechas | Base de datos | Errores |
|---|---|---|---|---|---|---|
| `validate-link-input.ts` | **H** BRK-C-1 | R (2048, 150 después de recortar) | R (puntos de código = `varchar`) | — (no hay fechas) | **H** BRK-C-1, BRK-C-4 (acepta lo que la base rechaza) | R (nunca lanza) |
| `normalize-long-url.ts` | **H** BRK-C-2 | **H** BRK-C-4 | R (`/`, `?`, `#`) | — | **H** BRK-C-2 (índice único eludido) | — (no lanza con entrada validada) |
| `create-link.ts` | — (recibe la entrada validada) | R (5 intentos) | — | R (un solo `now()`, UTC) | R (409 sin lanzar; choque de código aceptado en el plan) | R (propaga al manejador) |
| `create-link-handler.ts` | R (orden de las revisiones) | — | — | R (`now` inyectable) | — | R (`try` global; 500 JSON) |
| `open-short-link-handler.ts` | R (filtro de forma) | R (5, 7, 5000 caracteres) | — | — | R (base caída → 500) | R (nunca lanza) |
| `app/[shortCode]/route.ts` | — | — | — | — | **H** BRK-C-3 | **H** BRK-C-3 |
| `app/api/links/route.ts` | — | — | — | — | Sospecha (BRK-C-3) | Sospecha (el formulario lo cubre) |
| `db/client.ts`, `schema.ts`, migración | — | R (`varchar` frente a la validación) salvo BRK-C-4 | — | R (`timestamptz`) | R (índices únicos) | **H** BRK-C-3 (lanza al llamarse, como dice §5.2; el defecto está en quien lo llama) |
| `short-code.ts` | — | R (`randomInt(62)`, 6 caracteres) | — | — | — | R (`SHORT_CODE_EXHAUSTED`) |
| `admin-auth.ts`, `proxy.ts` | R (vacío o ausente → `false`) | — | — | — | — | R (nunca lanza); el ataque es del security |
| `ShortenForm.tsx`, `ShortUrlResult.tsx`, `Alert.tsx` | — (valida el servidor) | — | — | — | — | R (un cuerpo que no es JSON → error general; lo escrito se conserva) |
| `message-page-html.ts`, `texts.ts`, `layout.tsx`, `page.tsx`, `AppHeader.tsx`, `styles.css` | — (sin entrada del usuario) | — | — | — | — | — |

Del catálogo `edge-cases`: §3 (descripción y dirección, límites; código corto), §5 (C-001, C-002/C-015, C-003, C-004, C-007) y §7 (doble envío; el formulario lo cubre el tester). §4 (fechas) solo aplica en `createdAt`, porque mostrarla es de VS-003.

## Lecciones propuestas
- **Validar contra lo que la base puede guardar**, no solo contra la regla de pantalla: el carácter U+0000 y los largos medidos **después** de transformar (minúsculas, normalización) son entradas válidas que la base rechaza. — Categoría Datos y supuestos. Por qué: convierten una entrada "válida" en un 500 con un mensaje que culpa a la conexión.
- **Comparar y validar con el mismo lector de direcciones:** si la validación y la redirección usan `new URL`, pero la normalización parte el texto a mano, las dos lecturas no coinciden (`\`, `///`, `%2E`) y la regla de repetidas se salta. — Categoría Enlaces y acceso.
- **Lo que queda fuera del `try` del manejador** (como `getDb()` en el argumento de la ruta) se prueba importando la ruta real de Next.js en Vitest con la variable borrada. Vitest no carga `web/.env.local`, así que no hace falta tocar la configuración. — Categoría Herramienta.

## Autorrevisión
**Rondas:** 2 · **Ronda 1:** 3 ❌ → (5) mencionaba las variantes `\` y `%2E` sin haberlas corrido; las agregué a la reproducción y las corrí 3 veces. (6) Esas dos variantes y las sondas tenían menos de 3 corridas; las completé (una corrida filtrada con `-t` y dos corridas más de las sondas). (7) El "resistió" del filtro de forma dependía de un archivo que se borra; copié el código de las sondas en el reporte. · **Ronda 2:** 0 ❌ (releí el reporte desde el disco y volví a correr los dos archivos)

| # | Punto | Resultado | Evidencia |
|---|---|---|---|
| 1 | Matriz de cobertura | ✅ | Matriz `archivo × categoría` arriba, con 12 filas que cubren cada archivo de código del diff (`web/src/**` y `styles.css`) |
| 2 | Lo que llama al código nuevo | ✅ | Revisé las dos `route.ts` (allí salió BRK-C-3), `proxy.ts` y `ShortenForm.postLink` (un 500 con HTML → error general). No hay código previo en `main` |
| 3 | No repetí al tester | ✅ | Su lote 7 cubre TC-024 a TC-034 y TC-049/050 (formas normales), y TC-045/046 y el estado 3 con la base viva o cerrada. Nada de U+0000, `///`, `\`, `%2E`, `İ` ni `DATABASE_URL` ausente (búsqueda en `web/tests`: 0 coincidencias) |
| 4 | Cada reproducción falla por su razón | ✅ | BRK-C-1 y BRK-C-4: el cuerpo es `INTERNAL_ERROR`, y la sonda confirma `0x00` y `varchar(2048)`. BRK-C-2: 201 en vez de 409, **después** de pasar el control de destino idéntico. BRK-C-3: `DATABASE_URL_MISSING` lanzado |
| 5 | Variantes corridas | ✅ | Corridas: descripción y dirección (BRK-C-1); `///` + mayúsculas, `///`, `\` y `%2E` (BRK-C-2); `/aB3x-9` y `/aB3xY9` (BRK-C-3). Las que no corrí (`/api/links` sin `DATABASE_URL`, emoji partido, Neon) están en "Sospechas" |
| 6 | 3 corridas | ✅ | 7 casos: 3 de 3 en rojo (corridas 1, 2 y 3). Las 2 variantes nuevas de BRK-C-2: 3 de 3 (corridas 2, 3 y la filtrada con `-t`). Sondas: 7 de 7 en verde |
| 7 | Código completo y autónomo | ✅ | El archivo completo está copiado arriba; solo importa `vitest` y módulos `@/` de la app |
| 8 | Nada de lo fuera de alcance ni de los bordes que esperan | ✅ | Lo que podía cruzarse con la lista lo separé: el dominio con tildes o ñ (§7) lo evité poniendo `İ` en el usuario, no en el dominio. La doble barra final (`/a//`) y el puerto no los uso. Los invisibles en los bordes (§7) no son U+0000 **en medio**. BRK-C-3 es **más grave** que la fila asignada de §7, y lo digo. `tech-debt.md` está vacío |
| 9 | Gravedad razonada | ✅ | Cada fila dice impacto y probabilidad; BRK-C-2 deja al Manager la opción de subirla |
| 10 | Sirve como prueba en rojo del coder | ✅ con condición | BRK-C-3 y BRK-C-4: sí, tal cual. BRK-C-1 y BRK-C-2: sí, una vez que el usuario decida el resultado esperado (BRK-C-1 ya acepta 201 o 400; para BRK-C-2, si elige "rechazar por formato", el 409 pasa a 400). Esa decisión es del usuario o del Manager |
| 11 | "Qué se rompe" en palabras del usuario | ✅ | Cada fila describe lo que ve el dueño o quien abre el enlace, con el texto de pantalla |
| 12 | Causas en el diff, sin estilo ni seguridad | ✅ | Todas las líneas citadas están en archivos nuevos del diff: `validate-link-input.ts:30,32,40,44-47`, `normalize-long-url.ts:3,13`, `create-link.ts:31-42`, `create-link-handler.ts:64-65`, `[shortCode]/route.ts:7`, `api/links/route.ts:7`, `client.ts:17`, `0000_create_links.sql:5` |

STATUS: DONE
