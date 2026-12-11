# DBG-003 — ¿Por qué, en el portátil, las pruebas contra la base Neon remota a veces tardan 30 s o más (o pasan de 5 s en la primera petición), cuando lo normal son 3 a 5 s?
**Fecha:** 2026-12-11 · **Disparador:** (b) repetido (3 veces en 3 lotes) y (d) entorno o herramienta · **Origen:** VS-002, lotes 5 (tester), 6 (coder) y 7 (tester) · **Tiempo usado:** ~22 min de 45 (la guarda no permite `date`; cuento con los "Start at" de Vitest: primer comando ≈07:39, primera corrida 07:42:17)

## Veredicto
**No reproducido** (los cuelgues de 30 s), con **el arranque en frío descartado por medición** y un **defecto que los vuelve mudos, probado con una prueba en rojo**.
En palabras sencillas:
1. **No es el arranque en frío de Neon.** Lo medí: tras 6,5 min sin uso la base sí se había dormido (al conectar, el servidor llevaba 0 s encendido), pero despertarla solo sumó **~0,7 s** (1,1 s la primera conexión frente a 0,42 s las siguientes). Además, en los lotes 5 y 7 las pruebas que se colgaron **no eran las primeras** de la corrida: la base estaba despierta por las anteriores.
2. **Tampoco vi cortes de red, DNS ni del pooler**: 311 conexiones nuevas seguidas (como las de cada prueba) y 194 rondas más con la prueba y un "servidor" (grupo de 3 conexiones, 8 consultas cada una) usando la base a la vez; ninguna pasó de 1,03 s. Lo normal es ~65 ms por ida y vuelta hasta Neon (us-east-1) y ~0,7 s por conexión con 4 consultas; eso explica los "3 a 5 s" de siempre.
3. **Lo que sí está probado:** ni las pruebas (`withDb`) ni la app (`getDb`) le ponen **límite de tiempo a la conexión** (`pg` trae 0, "esperar para siempre"). Si en algún momento un paquete se pierde o el pooler no contesta, la espera no se corta en pocos segundos con un error claro: se queda colgada hasta que Playwright la corta a los 30 s, sin decir qué pasó. Por eso hoy no se puede saber en qué paso se colgaron aquellas pruebas.
4. **Lote 7 tiene otra explicación posible** que no se puede descartar: la corrida que falló tenía un daño distinto en cada repetición, y la repetición "en verde" pasó por otros daños (ver "Otros hallazgos").
El caso del lote 6 (TC-058, >5 s en la primera petición) es distinto: es la **primera petición a un servidor de desarrollo recién arrancado**: Next.js compila la ruta en ese momento, y a eso se suman la primera conexión (~0,4–1,1 s) y 8 consultas seguidas (~0,55 s). Es un límite de 5 s ajustado para ese primer caso, no un cuelgue. No lo medí (necesita Playwright).
**De quién es el arreglo:** **Manager** (entorno de pruebas contra una base remota en el portátil). Ojo: un límite de conexión **no evita** un corte; lo vuelve rápido y legible, para que el próximo fallo diga su causa en vez de "Test timeout". Encargos que él decide:
- **tester** — `withDb` en `web/tests/acceptance/e2e/access-support.ts`: conexión con un límite propio y corto (menor que el de la prueba), para que un corte de red falle rápido y con un mensaje que diga "la base no contestó", en vez de "Test timeout of 30000ms exceeded". Mi prueba en rojo (caso 1) debe pasar a verde.
- **coder** (si el Manager y el usuario lo aprueban; toca la app) — `getDb` en `web/src/db/client.ts`: límite de conexión en el `Pool` (Neon lo recomienda para Node, p. ej. 10 s). Mi prueba en rojo (caso 2) debe pasar a verde.
- Para el primer pedido de TC-058: que el Manager "caliente" el servidor (una petición a la ruta antes de las pruebas) o que el tester dé más margen a la primera petición; decisión del Manager.

## Reproducción
- No reproduje un cuelgue de 30 s: mi guarda no corre Playwright. Medí con Vitest contra mi rama `debug-003` (copia de `dev`), desde `web/`, en el mismo portátil y la misma red:
  - Base despierta: `npx vitest run tests/debug/dbg-003-probe.test.ts` → 15 de 15 rondas tipo `withDb` en 0,71–0,79 s.
  - Base dormida: `npx vitest run tests/debug/dbg-003-cold.test.ts` (6,5 min sin uso) → primera conexión 1 099 ms, servidor con 0 s encendido.
  - Cola: `npx vitest run tests/debug/dbg-003-tail.test.ts` → 311 de 311 rondas por debajo de 1 s (máx. 970 ms), 0 errores.
  - En paralelo (prueba + servidor a la vez): `npx vitest run tests/debug/dbg-003-parallel.test.ts` → 194 de 194 por debajo de 1,1 s (prueba máx. 1 030 ms, servidor máx. 952 ms).
  - **Espera de más de 2 s: 0 de 525 rondas** (15 + 5 + 311 + 194). No reproducido.
- Fallo original: falló 1 de 2 (lote 5), 1 de 4 (lote 6) y 2 de 44 (lote 7). Nunca en la CI (PostgreSQL 17 local, sin red de por medio).

## Bitácora
| # | Hipótesis | Experimento (comando) | Resultado | Conclusión |
|---|---|---|---|---|
| 0 | Revisar primero lo conocido (skill §5, lecciones, reportes) | Lectura: §5 "Cortes con una base remota", L-059/DBG-001, `tester.md` lotes 5 y 7, `coder.md` lote 6, `access-support.ts`, `src/db/client.ts`, `node_modules/pg/lib/client.js` y `connection-parameters.js`; docs de Neon (`npx ctx7@latest docs /websites/neon …`) | §5 dice "red o tiempos de espera cortos", sin probar. DBG-001 es PGlite (no aplica). `withDb` abre un `Client` nuevo en cada llamada (3–5 por prueba) y `getDb` un `Pool`, **ambos sin `connectionTimeoutMillis`**; en `pg` vale 0 ("si `_connectionTimeoutMillis > 0`" arma el reloj, si no, no). Neon Free duerme a los 5 min y despertar "suele tardar unos cientos de ms" | Dos sospechosos: arranque en frío o una espera sin límite |
| 1 | Con la base despierta, ¿dónde se va el tiempo (DNS, TCP, TLS + clave, consulta)? | `npx vitest run tests/debug/dbg-003-probe.test.ts` (07:42:17) → `evidence/probe-1796992949431.json` | DNS 59, 2, 1 ms (3 IPv4, 0 IPv6). TCP 70–76 ms. Conectar (TCP + TLS + clave) 394–450 ms. Consulta 64–74 ms. Ronda tipo `withDb` (conectar + 4 consultas) 710–791 ms. Pooler: sí. Servidor encendido hacía 173 s | Lo normal: ~65 ms por ida y vuelta (Neon en us-east-1). Una prueba E2E con 3–5 conexiones y unas 15 consultas del servidor (estimado leyendo el código: pedir un código son 8) da los 3–5 s "normales". DNS y TCP sanos |
| 2 | **H1: arranque en frío.** Refuta: la primera conexión tras >5 min sin uso tarda casi lo mismo | `npx vitest run tests/debug/dbg-003-cold.test.ts` (07:42:56, 390 s quieto; en ese rato nada mío tocó Neon: solo pruebas unitarias para leer la hora y la prueba en rojo contra 10.255.255.1) → `evidence/cold-1796993370884.json` | Antes: 472 ms (servidor 212 s encendido). Después de 6,5 min: **1 099 ms**, `serverUptimeS: 0` (la base sí durmió y despertó). Siguientes: 421, 410, 424 ms | **H1 refutada como causa de los 30 s**: el frío suma ~0,7 s. Puede sumar a un límite justo de 5 s (lote 6), no a 30 s |
| 3 | H1 contra los fallos reales: ¿eran la primera prueba tras un rato sin uso? | Lectura de `request-code.spec.ts` (orden de los TC-072) y `verify-code.spec.ts` | Lote 5: `--grep "TC-072"` corre ~10 pruebas y "(320 px, light)" es la ~7.ª; cada `beforeEach` usa la base, así que estaba despierta. Lote 7: con `--repeat-each=11` (44 pruebas seguidas) falló "forma inválida", que no es la primera | Refuerza #2: los cuelgues de 30 s ocurrieron **con la base despierta** |
| 4 | **H2: la conexión no tiene límite propio**: si la red no contesta, `withDb` y `getDb` esperan sin fin y el corte lo pone Playwright (30 s). Refuta: se rinden solos en <10 s | `npx vitest run tests/debug/dbg-003-no-connect-timeout.test.ts --reporter=verbose` (07:46:41; dirección 10.255.255.1, que no contesta; no toca Neon) → `evidence/red-no-connect-timeout-0746.txt` | `withDb: sigue esperando (10005 ms)` ✗ · `getDb: sigue esperando (10005 ms)` ✗ · control `pg` con `connectionTimeoutMillis: 5000`: `falló: timeout expired (5013 ms)` ✓ | **H2 confirmada como mecanismo**: cualquier corte durante la conexión se vuelve una espera muda hasta el límite de la prueba |
| 5 | **H3: en esta red hay cortes o esperas largas ocasionales** al abrir conexiones nuevas (como `withDb` en cada prueba). Refuta: cientos de conexiones sin ninguna >2 s | `npx vitest run tests/debug/dbg-003-tail.test.ts` (07:49:48, 242 s; límite de 15 s por conexión; además 10 TCP a cada IP del pooler) → `evidence/tail-1796993630655.json` | TCP a las 3 IP: 64–74 ms (30 de 30). **311 rondas** (conectar + 4 consultas): mediana 687 ms, p95 918, p99 959, **máx. 970 ms**; **0 por encima de 2 s, 0 errores** | **H3 no reproducida** en 4 min: en esta red y a esta hora no hubo cortes. No la refuta (los fallos fueron 1 de 2, 1 de 4 y 2 de 44, en otros momentos), pero no hay evidencia a favor |
| 6 | **H4: competencia** — la prueba (`withDb`) y el servidor (`Pool` de `getDb`) usando la base a la vez se estorban (pooler, límite de conexiones). Refuta: rondas en paralelo sin esperas >2 s | `npx vitest run tests/debug/dbg-003-parallel.test.ts` (07:53:56, 150 s; `Client` nuevo + 4 consultas en paralelo con un `Pool` haciendo 3×8 consultas; límite 15 s) → `evidence/parallel-1796993787377.json` | 194 rondas; prueba mediana 756 ms, **máx. 1 030 ms**; servidor **máx. 952 ms**; 0 por encima de 2 s, 0 errores | **H4 refutada** a esta escala (la de una E2E con 1 trabajador) |

## Prueba en rojo
Archivo `web/tests/debug/dbg-003-no-connect-timeout.test.ts` (no toca Neon; usa una dirección privada que no responde para simular un corte). Demuestra el **mecanismo** (H2), no el corte de red de aquel día. Debe pasar a verde cuando `withDb` (caso 1) y `getDb` (caso 2) tengan su propio límite de conexión menor a 10 s.

```ts
// DBG-003 — prueba en rojo: si la red no contesta durante la conexión, withDb (apoyo de las E2E) y getDb (la app)
// esperan sin límite propio; el corte lo da otro (Playwright a los 30 s, el expect de la pantalla a los 5 s).
// 10.255.255.1 es una dirección privada que no responde: simula un paquete perdido o un pooler que no contesta.
// Debe fallar HOY y pasar cuando la conexión tenga su propio límite (p. ej. connectionTimeoutMillis) menor a 10 s.
import { afterEach, expect, it, vi } from "vitest";

const BLACKHOLE = "postgresql://u:p@10.255.255.1:5432/db?sslmode=require";
const LIMIT_MS = 10_000;

/** Lo que tarde en resolverse `work`, o "sigue esperando" si pasan LIMIT_MS. */
async function settleWithin(work: () => Promise<unknown>): Promise<string> {
  const t0 = performance.now();
  const outcome = await Promise.race([
    work().then(() => "conectó", (e: Error) => `falló: ${e.message}`),
    new Promise<string>((r) => setTimeout(() => r("sigue esperando"), LIMIT_MS)),
  ]);
  return `${outcome} (${Math.round(performance.now() - t0)} ms)`;
}

afterEach(() => {
  vi.unstubAllEnvs();
});

it("DBG-003 — withDb de las E2E se rinde antes de 10 s si la red no contesta", async () => {
  vi.stubEnv("DATABASE_URL", BLACKHOLE);
  vi.stubEnv("BASE_URL", "");
  const { withDb } = await import("../acceptance/e2e/access-support");
  const result = await settleWithin(() => withDb((db) => db.query("SELECT 1")));
  console.log("withDb:", result);
  expect(result).toMatch(/^falló/);
}, 20_000);

it("DBG-003 — getDb de la app se rinde antes de 10 s si la red no contesta", async () => {
  vi.stubEnv("DATABASE_URL", BLACKHOLE);
  const { getDb } = await import("@/db/client");
  const { sql } = await import("drizzle-orm");
  const result = await settleWithin(() => getDb().execute(sql`SELECT 1`));
  console.log("getDb:", result);
  expect(result).toMatch(/^falló/);
}, 20_000);

it("DBG-003 — control: el mismo cliente pg con connectionTimeoutMillis=5000 sí se rinde a tiempo", async () => {
  const { Client } = await import("pg");
  const client = new Client({ connectionString: BLACKHOLE, connectionTimeoutMillis: 5_000 });
  const result = await settleWithin(() => client.connect());
  console.log("control:", result);
  expect(result).toMatch(/^falló/);
}, 20_000);
```

Salida (07:46:41, 25,72 s):
```
withDb: sigue esperando (10005 ms)
 × DBG-003 — withDb de las E2E se rinde antes de 10 s si la red no contesta 10065ms
   → expected 'sigue esperando (10005 ms)' to match /^falló/
getDb: sigue esperando (10005 ms)
 × DBG-003 — getDb de la app se rinde antes de 10 s si la red no contesta 10454ms
   → expected 'sigue esperando (10005 ms)' to match /^falló/
control: falló: timeout expired (5013 ms)
 ✓ DBG-003 — control: el mismo cliente pg con connectionTimeoutMillis=5000 sí se rinde a tiempo 5015ms
 Tests  2 failed | 1 passed (3)
```
Qué demuestra y qué no: demuestra que **un** corte durante la conexión se vuelve una espera muda hasta el límite de la prueba (falla por la falta de límite propio: el control idéntico con `connectionTimeoutMillis` pasa). **No** demuestra que en los lotes 5 y 7 hubo un corte de red: no hay trazas guardadas, mi guarda no corre Playwright y en 525 rondas contra Neon no vi ninguno. Por eso el veredicto de la pregunta es "no reproducido" y no "confirmada".

## Siguiente experimento
Lo corre el Manager (necesita Playwright y el puerto 3000 libre), desde `web/`, con la base `dev` o una rama propia:
1. **Confirmar el corte:** `npx playwright test tests/acceptance/e2e/verify-code.spec.ts --repeat-each=20 --retries=0 --workers=1 --max-failures=1 --trace=retain-on-failure`, varias veces. En un fallo, el `trace.zip` muestra en qué paso quedó esperando: si es dentro de `resetAccessTables`/`withDb` (lado de la prueba) o en una petición a `/api/...` (lado del servidor). ~10–20 min. Para que la causa quede **confirmada**, ese paso debe ser una conexión o consulta a la base; con `withDb` ya con límite, el fallo debería cambiar de "Test timeout of 30000ms" a un error de conexión en <10 s.
2. **Lote 6 (primer pedido):** arrancar `npm run dev`, medir con el navegador o `curl` el primer `POST /api/login/code` y el segundo. Si el primero pasa de 5 s y el segundo no, es la compilación de la ruta (con la base dormida suma ~0,7 s más). ~5 min.

## Otros hallazgos
- **Lote 7: la repetición no era comparable.** La corrida que falló (`--repeat-each=11`) tenía puesta la **referencia temporal con un daño distinto por `repeatEachIndex` (0–10)**; la repetición con `--repeat-each=4` solo pasó por los índices 0–3. Un daño de los índices 4–10 que dejara la ruta sin responder daría el mismo "30 s". El propio reporte del tester dice que "el daño de `Secure` quedó tapado por un corte de tiempo". No lo investigué.
- `npx tsc --noEmit` en esta carpeta: `src/app/layout.tsx(8,50): error TS2304: Cannot find name 'LayoutProps'` — tipos que genera Next.js y que aquí no se han generado; no es de esta pregunta.
- Cada `withDb` abre y cierra una conexión nueva (~0,4 s cada una con TLS hasta us-east-1); `verify-code.spec.ts` abre 3 por prueba. No es un fallo, pero explica buena parte de los "3–5 s normales" y multiplica las ocasiones de toparse con un corte.
- `pg` avisa en cada corrida que `sslmode=require` cambiará de significado en `pg` 9 (hoy equivale a `verify-full`). No es de esta pregunta.

## Lecciones propuestas
- Un cliente de base remota sin límite de conexión convierte un corte de red en un "Test timeout" mudo; toda conexión a una base remota (pruebas y app) lleva su propio límite, menor que el de la prueba. — DBG-003: `pg` trae 0 (sin límite).
- El arranque en frío de Neon Free cuesta ~0,7 s (medido: 1,1 s frente a 0,42 s); no explica esperas de 30 s, y no se culpa sin medir `pg_postmaster_start_time()`. — DBG-003, para la fila "Cortes con una base remota" del skill §5.
- Al repetir un fallo intermitente de una corrida con daños por `repeatEachIndex`, repetir los mismos índices (el mismo `--repeat-each`); con menos repeticiones se prueban otros daños. — DBG-003, lote 7.

## Autorrevisión
**Ronda única** · **Tiempo usado:** ~3 min (reporte releído desde el disco a las ~07:57)

| # | Exigencia del método | Resultado | Evidencia |
|---|---|---|---|
| 1 | Bitácora completa (§2, §5) | ✅ | Fila 0: causas conocidas revisadas primero (§5 "Cortes con una base remota", L-059/DBG-001). Filas 1–6: cada una con hipótesis, qué la refuta, comando exacto, hora de "Start at" y resultado tal cual. Evidencia guardada en `evidence/` (probe, cold, tail, parallel `.json` y `red-no-connect-timeout-0746.txt`). Reproducción: "0 de 525" contra los conteos originales (1 de 2, 1 de 4, 2 de 44). Al releer corregí "~350" → 525 y una frase confusa de la fila 2 |
| 2 | Veredicto honesto y dueño del arreglo (§6) | ✅ | "No reproducido" para los 30 s, porque no vi ninguna espera >2 s. La prueba en rojo falla por la falta de límite (el control con `connectionTimeoutMillis` pasa en 5 013 ms), y el reporte dice que demuestra el mecanismo, no el corte de aquel día. Dueño: Manager (entorno), con encargos posibles al tester (`withDb`) y al coder (`getDb`). No escribí ningún arreglo ni toqué código de la app, de configuración ni pruebas ajenas: solo `web/tests/debug/dbg-003-*.test.ts` y `_project/debug/DBG-003/` |
| 3 | Tiempo dentro del máximo (§3) | ✅ | Primer comando ≈07:39 (la guarda no permite `date`), última corrida terminada 07:56:27, revisión ~07:57–08:00: **~22 min de 45** |

STATUS: DONE
