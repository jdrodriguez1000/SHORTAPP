# DBG-001 — ¿Por qué `npm test` (vitest run) agota tiempos al crear PGlite en el portátil del usuario (Windows), y cuál es el cambio mínimo que lo hace confiable?
**Fecha:** 2026-12-09 · **Disparador:** (b) repetido y (d) herramienta o entorno · **Origen:** VS-001, lote 7 y ronda 1 (coder, Manager, reviewer); T-007, D-027 · **Tiempo usado:** ~27 min de 45 (primer comando 12:04, último 12:23; la guarda no permite `date`, así que cuento con los "Start at" de Vitest)

## Veredicto
**Causa confirmada** — En palabras sencillas: cada archivo de pruebas arranca su propio PostgreSQL de juguete (PGlite, hecho en WebAssembly). **La primera vez** que un proceso lo arranca, el trabajo es pesado: ~1 s con la máquina libre y ~4,5 s cuando la suite arranca los 8 archivos con base a la vez (sin `maxWorkers`, Vitest reparte los archivos en varios procesos según los 16 hilos del portátil; no verifiqué el número exacto, y la suite llega a ocupar ~7 GB de RAM). Si al mismo tiempo corre otra suite (probado) u otro programa que arranque PGlite, ese primer arranque sube a 10–25 s. Playwright o Stryker no los probé: es probable que tengan el mismo efecto, porque solo la CPU ocupada no bastó. Las pruebas del coder lo hacen dentro de un `beforeEach`, y Vitest corta los hooks a los **10 s** por defecto: la base sí se iba a crear, pero el reloj se acaba antes. No es un defecto de la app ni de PGlite: es **un límite de tiempo demasiado corto** para un arranque en frío bajo carga.
**De quién es el arreglo:** **Manager** (configuración de la herramienta, `web/vitest.config.mts`). El cambio mínimo probado es **subir `hookTimeout`** en la configuración de Vitest (probado con 60 000 ms: 4 de 4 suites en verde en el mismo escenario que dio 4 de 4 en rojo). Complemento recomendado para el **tester**: sus `it(..., 20_000)` fijan su propio límite y no lo hereda la configuración; con carga extrema la primera base tardó 22–25 s (> 20 s), así que también deberían quedar cubiertos por el valor de la configuración. DT-012 (una base por archivo) reduce trabajo pero **no** quita el fallo: la que falla es siempre la **primera** base del archivo, que seguiría creándose en un hook de 10 s.

## Reproducción
- **Aislado:** `npx vitest run` → **0 de 2** fallos (271/271, ~18 s). Con la máquina en reposo no falla.
- **Contexto donde falló** (dos suites a la vez, como reviewer ∥ security): desde `web/`, `npx vitest run --exclude=tests/debug/**` en segundo plano y la misma orden en primer plano → **4 de 4 suites en rojo** (corridas 06 y 07), siempre `Error: Hook timed out in 10000ms.` en el `beforeEach` de `src/db/schema.test.ts:24`, `src/server/links/create-link.test.ts:14` y `src/server/links/create-link-handler.test.ts:20` (este último, en 2 de 4), en la **primera** prueba de cada archivo, con 10,6–16,7 s medidos.
- **Con el cambio** (`--hookTimeout=60000` en ambas): **0 de 4** fallos (corrida 10).
- Máquina: 16 hilos lógicos, 16 108 MB de RAM, ~6,5–7,9 GB libres en reposo; Node v24.19.0; Vitest 5.0.3. Base: PGlite en memoria (no aplica una base del agente). Sin E2E.

## Bitácora
| # | Hipótesis | Experimento (comando) | Resultado | Conclusión |
|---|---|---|---|---|
| 0 | Revisar primero causas conocidas (skill §5, L-028, DT-012, reportes) | Lectura: `lessons.md` (Herramienta), `tech-debt.md` DT-012, `coder.md`, `reviewer.md`, `clasificacion-9c.md` | §5 no tiene esta causa. L-028: crear base ~4 s. Coder: `Hook timed out in 10000ms` en `beforeEach` y `Test timed out in 20000ms` en archivos del tester, "en frío". Reviewer: mismo hook con `--maxWorkers=2` y otros agentes en paralelo | Patrón: límite de hook de 10 s + arranque en frío + carga |
| 1 | Reproducir en reposo | `npx vitest run` ×2 | 271/271 (18,32 s y 17,69 s) | En reposo no falla (0 de 2) |
| 2 | ¿Cuánto tarda crear una base? | `npx vitest run "tests/debug/DBG-001 — medir" --reporter=verbose` | Sola: `createTestDb ms=1350,960,972,940,925`. `rssMB`: 195→461→…→1290 con 5 abiertas | ~1 s en frío; ~210 MB por base abierta |
| 3 | Margen dentro de la suite | `npx vitest run --reporter=verbose --exclude=tests/debug/**` | Primera prueba con base de cada archivo: 4 211–4 565 ms; las siguientes, 1,1–2,1 s | En reposo, el primer arranque ya usa ~45 % del hook de 10 s; siempre es la **primera** |
| 4 | H1: CPU ocupada por otro programa lo empuja más allá de 10 s. Refuta: suite verde con la CPU saturada | Suite + `DBG-001 — carga de CPU externa` (32 hilos en bucle, 40 s), ×2 | 272/272 ambas; primera base 4 947–5 601 ms | **H1 refutada**: la CPU sola apenas suma ~20 % |
| 5 | H2: memoria. Refuta: la suite no presiona la RAM | Suite + `DBG-001 — muestrear memoria libre` | Sin límite: libre 7 346 → **342 MB** a los 2,5 s. Con `--maxWorkers=2`: mínimo 7 036 MB | La suite sola llega a ~7 GB; con 2 procesos, <1 GB |
| 6 | ¿DT-012 acumula memoria? | `npx vitest run "tests/debug/DBG-001 — crear y cerrar" --reporter=verbose` | `rssMB=196,462,472,474,…,476`; ~0,93–1,34 s por prueba | `close()` libera: DT-012 cuesta tiempo, no memoria |
| 7 | H2b: otro programa que retiene RAM. Refuta: suite verde | Suite + `DBG-001 — memoria ocupada` (relleno constante, y luego 5 888–6 656 MB aleatorios en fondo) | 272/272 y 271/271 (29–53 s) | Memoria **quieta** no basta: Windows la comprime o la manda a disco |
| 8 | H3: otro proceso que **arranca PGlite a la vez** (otra suite) agota el hook. Refuta: dos suites en verde | Dos `npx vitest run --exclude=tests/debug/**` a la vez (06: con proceso de memoria aún activo; 07: sin él) | 06: 3 fallos por suite; 07: 2 por suite. Todos `Hook timed out in 10000ms`, primera prueba, 10,6–16,7 s | **Reproducido** (4 de 4 suites) |
| 9 | ¿`--maxWorkers=2` (D-027) basta junto a otra suite? | Fondo sin límite + frente `--maxWorkers=2` | Ambas en verde (58 s y 87 s) | 1 de 1 en verde, pero el reviewer lo vio fallar con más carga: mitiga, no garantiza |
| 10 | Prueba en rojo: la base **termina**, el límite la corta. Refuta: con más límite sigue fallando o no termina | `npx vitest run "tests/debug/DBG-001 — beforeEach bajo contencion" --reporter=verbose` con N=16/32/48 hilos de PGlite | 4 071 ms ✓ · 7 283 ms ✓ · **22 351 ms × `Hook timed out in 10000ms`** | Rojo con el mensaje exacto del portátil |
| 11 | Una sola variable: el límite | Lo mismo con N=48 y `--hookTimeout=60000` | 24 985 ms ✓ | **Causa probada**: no hay cuelgue; el límite de 10 s es lo que falla |
| 12 | El cambio en el escenario real | Dos suites a la vez con `--hookTimeout=60000`, ×2 | 4 de 4 suites 271/271 (33–34 s) | Cambio mínimo confirmado para los hooks |
| 13 | Valores vigentes | `npx ctx7@latest docs /vitest-dev/vitest/v5.0.3 "...hookTimeout testTimeout..."` | `hookTimeout` por defecto `10_000`, `testTimeout` `5_000`; ambos en `test.*` de la configuración | Confirma de dónde viene el 10 000 |

## Prueba en rojo
Archivo: `web/tests/debug/DBG-001 — beforeEach bajo contencion (rojo).test.ts` (se borra con la carpeta; código completo):

```ts
// DBG-001 — PRUEBA EN ROJO. Mismo patrón que schema.test.ts, create-link.test.ts y create-link-handler.test.ts:
// createTestDb() en beforeEach, con el hookTimeout por defecto de Vitest (10 000 ms). Mientras tanto, 16 hilos
// arrancan PGlite una y otra vez, como lo hace otra suite que corre al mismo tiempo (reviewer ∥ security).
// Falla con "Hook timed out in 10000ms" aunque la base sí se crea (sola tarda ~1 s): el límite es el problema.
import os from "node:os";
import { Worker } from "node:worker_threads";
import { afterAll, afterEach, beforeAll, beforeEach, expect, it } from "vitest";
import type { Db } from "@/db/client";
import { createTestDb } from "@/db/test-db";

const OTHERS = 48;
const RUN_MS = 30_000;
const workers: Worker[] = [];
let db: Db;
let close: () => Promise<void>;
let started = 0;

beforeAll(() => {
  const code = `
    const { PGlite } = require("@electric-sql/pglite");
    (async () => {
      const end = Date.now() + ${RUN_MS};
      while (Date.now() < end) {
        const p = new PGlite();
        await p.exec("create table t (id serial primary key, a text unique, b text unique)");
        await p.close();
      }
    })();`;
  for (let i = 0; i < OTHERS; i++) workers.push(new Worker(code, { eval: true }));
  console.log(`[DBG-001] ${OTHERS} hilos con PGlite (cpus=${os.availableParallelism()})`);
});

afterAll(async () => {
  await Promise.all(workers.map((w) => w.terminate()));
});

beforeEach(async () => {
  started = performance.now();
  ({ db, close } = await createTestDb());
  console.log(`[DBG-001] createTestDb en beforeEach: ${Math.round(performance.now() - started)} ms`);
});

afterEach(async () => {
  await close();
});

it("DBG-001: la primera base de un archivo se crea dentro del hookTimeout por defecto", () => {
  expect(db).toBeDefined();
});
```
(El comentario dice "16 hilos"; la versión que da rojo usa `OTHERS = 48`. Con 16 y 32 pasa en 4,1 y 7,3 s.)

Salida (desde `web/`, `npx vitest run "tests/debug/DBG-001 — beforeEach bajo contencion" --reporter=verbose`, 12:18:54):
```
[DBG-001] 48 hilos con PGlite (cpus=16)
[DBG-001] createTestDb en beforeEach: 22351 ms
 × ... > DBG-001: la primera base de un archivo se crea dentro del hookTimeout por defecto 22674ms
   → Hook timed out in 10000ms.
 ❯ tests/debug/DBG-001 — beforeEach bajo contencion (rojo).test.ts:37:1   beforeEach(async () => {
 Test Files  1 failed (1) · Tests  1 failed (1)
```
Con `--hookTimeout=60000` (12:19:37): `createTestDb en beforeEach: 24985 ms` · `✓` · 1 passed. Falla **por el límite** y no por otra razón: la base termina de crearse en los dos casos.
Para el Manager: la prueba depende de la máquina (48 hilos se eligieron para este portátil de 16). La reproducción más fiel, sin código nuevo, son **dos `npx vitest run` a la vez** (corrida 07).

## Siguiente experimento
No hace falta para los hooks (causa confirmada). Queda **probable** solo la parte del tester: sus pruebas con `it(..., 20_000)` fallarían con carga extrema (primera base de 22–25 s en la corrida 09, y el coder vio `Test timed out in 20000ms` en el lote 7). Para confirmarlo: `npx vitest run tests/acceptance/integration/create-link.test.ts` junto a la prueba en rojo con N=48 en otro proceso (~5 min).

## Otros hallazgos
- La suite sin límite de procesos llega a usar ~7 GB de RAM en 2,5 s (libre: 7 346 → 342 MB). Con `--maxWorkers=2`, menos de 1 GB, pero tarda casi el doble (33 s frente a 18 s, o 87 s con otra suite al lado).
- Cada PGlite abierto suma ~210 MB; `close()` los libera (corrida 6).
- La CI siempre en verde es coherente con la causa (un solo proceso de pruebas en la máquina y menos procesos en paralelo), pero **no lo verifiqué**.
- Al correr varias suites, alguna vez tardaron 58–87 s sin fallar: hay variación de la máquina que no investigué.

## Lecciones propuestas
- **Herramienta:** el `hookTimeout` por defecto de Vitest (10 s) no alcanza para el **primer** arranque de PGlite cuando corre otra suite o un servidor: la primera base pasa de ~1 s a 10–25 s. Se fija el límite en la configuración y no en cada prueba. — Es la causa de D-027 y de los fallos de VS-001.
- **Herramienta:** para probar memoria ocupada en Windows hay que usar datos aleatorios y que la memoria esté en uso; un relleno constante lo comprime el sistema y no presiona nada. — Me costó dos corridas inválidas.
- **Proceso:** al catálogo §5 del skill: "Timeout al crear PGlite en `beforeEach`, solo en la primera prueba del archivo → arranque en frío bajo carga contra `hookTimeout` de 10 s (DBG-001)".

## Autorrevisión
**Ronda única** · **Tiempo usado:** ~3 min (dentro de los ~27 del total)

| # | Exigencia del método | Resultado | Evidencia |
|---|---|---|---|
| 1 | Bitácora completa (§2, §5) | ✅ | Fila 0: causas conocidas y lecciones primero. Filas 1–12: reproducir (aislado y en contexto, con conteo 0 de 2 y 4 de 4), evidencia en `evidence/01-05-mediciones.txt`, `06-…`, `07-10-…`, hipótesis con su refutación (H1 y H2b refutadas), una variable por experimento, causa probada |
| 2 | Veredicto honesto y dueño del arreglo (§6) | ✅ | "Confirmada" solo para los hooks: la prueba en rojo falla con `Hook timed out in 10000ms` y pasa cambiando solo `--hookTimeout` (filas 10–11). La parte del tester (20 s) queda como "probable". Dueño: Manager (configuración), con complemento del tester. No toqué código, configuración ni pruebas fuera de `tests/debug/` |
| 3 | Tiempo dentro del máximo (§3) | ✅ | Primer comando 12:04 (Start at de la corrida 01), última corrida 12:21–12:23, informe ~12:27: ~27 de 45 min |

STATUS: DONE
