# VS-002 ronda 1

# Reporte del breaker-user — VS-002
**Fecha:** 2026-12-11 · **Base probada:** commit `12de7b6`, servidor local (`npm run dev`), rama de Neon `break-uso`, correos a la carpeta de las E2E. Nada contra `BASE_URL`, previsualización ni producción.

## Resumen
3 hallazgos, todos al mandar **peticiones a la vez** (con un script; por la pantalla, un clic cada vez, todo resistió). Los más graves: **BRK-U-6** (el límite de envíos se salta: 25 pedidos → 25 correos) y **BRK-U-8** (después de 20 códigos equivocados, el bueno todavía entra).
El plan ya nombra el riesgo de dos pedidos a la vez (R-9, "casi inalcanzable"). Los reporto porque son **más graves de lo que R-9 supone**: la ruta está abierta sin sesión (no es "un solo dueño"), no son 2 pedidos sino todos los que se manden, y R-9 da por resuelto el caso de los intentos porque "la suma es atómica", y no basta.

## Hallazgos
| ID | Qué se rompe | Cómo reproducirlo | Esperado vs. obtenido | Gravedad propuesta | Restricción o criterio afectado | Evidencia |
|---|---|---|---|---|---|---|
| BRK-U-6 | Quien mande muchos pedidos a la vez recibe (o le hace llegar al dueño) un correo por cada uno: ni el límite por minuto, ni el de la hora, ni el del día lo frenan | 25 `POST /api/login/code` simultáneos con el correo autorizado | Esperado: 1 correo y el resto 429. Obtenido: 25 aceptados y 25 correos (en 4 corridas: 25, 25, 18, 25) | **Alta** | C-020 (dura), A-012, A-013; CA-24, CA-25, CA-42 | `evidence/breaker-user/resultados.txt` |
| BRK-U-7 | Si salen dos pedidos casi al mismo tiempo, llegan dos correos y **los dos códigos abren el panel**, no solo el último | 2 `POST /api/login/code` simultáneos y escribir cada código | Esperado: solo uno abre sesión. Obtenido: 200 y 200 | **Media** | C-016 (dura), CA-23 | `resultados.txt` |
| BRK-U-8 | El bloqueo de 5 intentos no frena a quien manda los intentos a la vez: después de 20 equivocados, el código bueno todavía abre sesión | Con un código pendiente: 20 equivocados juntos y, 100 ms después, el bueno | Esperado: 429 `LOGIN_LOCKED`. Obtenido: 200 `SIGNED_IN` | **Alta** | A-008, CA-36 | `resultados.txt` |

### Impacto y probabilidad
| ID | Impacto (qué ve o pierde el dueño) | Probabilidad |
|---|---|---|
| BRK-U-6 | Gmail lleno de códigos; se gasta el cupo de 100 correos diarios que comparten producción, previsualizaciones y portátil; con 20 o más registrados, el dueño ya no puede pedir hasta las 19:00 (esto último ya es un riesgo aceptado de VS-002 §6; lo nuevo es que salgan más de 1, 10 o 20 correos) | **Baja** usando la app normalmente (el botón impide el doble envío; dos pestañas pulsadas "a la vez" enviaron 1 solo correo). Requiere alguien que sepa el correo autorizado y use un script, sin ninguna sesión. Propongo Alta porque rompe una restricción dura |
| BRK-U-7 | Poco visible: dos correos y dos códigos válidos por 10 minutos | **Muy baja**: hace falta que los dos pedidos salgan con unos 0,3 s de diferencia o menos (0, 100 y 300 ms: 2 correos; 600 y 1000 ms: 1). Media por ser restricción dura; si solo pesa el daño, Baja |
| BRK-U-8 | Quien adivine el código entra al panel completo. El límite de 5 intentos deja de proteger un código de 6 números | **Baja**: solo sirve mientras hay un código pendiente (hasta 10 min) y hay que acertar entre un millón. Probé hasta 60 equivocados juntos (el bueno entró); no medí cuántos aguanta el servidor publicado |

**Efecto combinado (razonado, no ejecutado como ataque completo):** BRK-U-6 deja varios códigos pendientes a la vez (observado en una corrida: 15 pedidos → 15 correos y 9 códigos pendientes), así que cada intento de BRK-U-8 tendría más de un código que acertar. Conviene corregirlos juntos.

## Reproducciones
Archivo `web/tests/breakers/brk-vs002.spec.ts`. Correr desde `web/`: `npx playwright test tests/breakers/brk-vs002.spec.ts`. Necesita `.env.local` (`DATABASE_URL` de pruebas, `AUTHORIZED_EMAIL`); vacía las 4 tablas de acceso antes y después.

### BRK-U-6, BRK-U-7 y BRK-U-8 (archivo completo)
```ts
// Reproducciones del breaker-user, VS-002 ronda 1. Contrato: plan VS-002 §5.4, §5.5, §5.7.
// Solo contra el servidor local (nunca BASE_URL): vacía las tablas de acceso y lee la carpeta de correos.
import { appendFile, mkdir, readdir, readFile } from "node:fs/promises";
import { expect, test, type APIRequestContext } from "@playwright/test";
import { Client } from "pg";

const EVIDENCE = "../_project/slices/VS-002/evidence/breaker-user";
test.describe.configure({ timeout: 90_000 });

async function resetAccessTables() {
  if (process.env.BASE_URL || !process.env.EMAIL_OUTBOX_DIR) throw new Error("Solo en local, con carpeta de correos.");
  const db = new Client({ connectionString: process.env.DATABASE_URL, connectionTimeoutMillis: 10_000 });
  await db.connect();
  try {
    for (const table of ["access_codes", "sessions", "access_code_requests", "login_lockout"]) {
      await db.query(`DELETE FROM ${table}`);
    }
  } finally {
    await db.end();
  }
}

const mails = async () => (await readdir(process.env.EMAIL_OUTBOX_DIR!).catch(() => [] as string[])).sort();

async function newCodes(before: string[]): Promise<string[]> {
  const codes: string[] = [];
  for (const name of (await mails()).filter((n) => !before.includes(n))) {
    const mail = JSON.parse(await readFile(`${process.env.EMAIL_OUTBOX_DIR}/${name}`, "utf8")) as { text: string };
    codes.push(/\n([0-9]{6})\n/.exec(mail.text)![1]);
  }
  return codes;
}

const ask = (request: APIRequestContext) =>
  request.post("/api/login/code", { data: { email: process.env.AUTHORIZED_EMAIL!.trim() } });
const verify = (request: APIRequestContext, code: string) => request.post("/api/login/verify", { data: { code } });

async function note(line: string) {
  await mkdir(EVIDENCE, { recursive: true });
  await appendFile(`${EVIDENCE}/resultados.txt`, `${line}\n`);
}

test.beforeEach(async ({ request }) => {
  // En desarrollo, la primera petición compila la ruta: se calienta sin pedir ni comprobar nada.
  await request.post("/api/login/code", { data: { email: "calentar" } });
  await request.post("/api/login/verify", { data: { code: "calentar" } });
  await resetAccessTables();
});

test.afterAll(async () => {
  await resetAccessTables(); // no dejar la base bloqueada ni con el cupo gastado
});

test("BRK-U-6 — muchos pedidos a la vez se saltan el límite de envíos: llega un correo por cada uno", async ({ request }) => {
  const before = await mails();
  const responses = await Promise.all(Array.from({ length: 25 }, () => ask(request)));
  const accepted = responses.filter((r) => r.status() === 200).length;
  const sent = (await newCodes(before)).length;
  await note(`BRK-U-6: 25 pedidos a la vez -> ${accepted} aceptados, ${sent} correos`);
  expect(sent, "C-020: como máximo 1 correo por minuto").toBeLessThanOrEqual(1);
});

test("BRK-U-7 — dos pedidos casi a la vez dejan dos códigos que abren el panel", async ({ request }) => {
  const before = await mails();
  await Promise.all([ask(request), ask(request)]);
  const codes = await newCodes(before);
  const statuses: number[] = [];
  for (const code of codes) statuses.push((await verify(request, code)).status());
  await note(`BRK-U-7: ${codes.length} correos; al escribir cada código: ${statuses.join(", ")}`);
  expect(statuses.filter((s) => s === 200).length, "C-016: solo vale el último código pedido").toBe(1);
});

test("BRK-U-8 — con los intentos mandados a la vez, el código entra después de 20 equivocados", async ({ request }) => {
  const before = await mails();
  expect((await ask(request)).status(), "preparación").toBe(200);
  const [code] = await newCodes(before);
  const wrong = Array.from({ length: 20 }, (_, i) => String((Number(code) + 1 + i) % 1_000_000).padStart(6, "0"));

  const wrongOnes = wrong.map((w) => verify(request, w));
  await new Promise((resolve) => setTimeout(resolve, 100)); // el bueno sale después de los 20 equivocados
  const good = await verify(request, code);
  const statuses = (await Promise.all(wrongOnes)).map((r) => r.status());

  await note(
    `BRK-U-8: equivocados -> ${statuses.filter((s) => s === 400).length} con 400 y ${statuses.filter((s) => s === 429).length} con 429; el bueno, enviado después -> ${good.status()}`,
  );
  expect(good.status(), "A-008: tras 5 equivocados ningún código abre sesión (429 LOGIN_LOCKED)").toBe(429);
});
```

**Nota para el coder:** las tres dependen de que la base tarde en responder (Neon: decenas de ms o más). Con un PostgreSQL local o el de la CI la ventana se achica y podrían **pasar con el fallo presente** (sobre todo BRK-U-8, por la espera de 100 ms). El rojo hay que verlo contra Neon; no las corrí contra una base local.

## Sospechas sin confirmar
- **"Atrás" después de entrar, en la versión publicada.** El plan dice que "Entrar" se queda en "Entrando…" hasta que cambia la página. Si el navegador restaura `/login` desde su memoria al volver atrás, podría verse ese botón congelado. En desarrollo no se puede probar: Chrome no la restaura (`/login` sale con `Cache-Control: no-store` y hay un WebSocket); ahí "Atrás" muestra el paso 1 vacío (probado). Cómo confirmarlo a mano en la previsualización: entrar con el código y pulsar Atrás; debe verse el paso 1 con "Enviar código".
- **Una repetición de BRK-U-7 sin causa vista.** En la primera tanda (`--repeat-each=3`), la 2.ª repetición de BRK-U-7 falló **sin escribir su línea** en `resultados.txt` (tardó 10,1 s) y la salida llegó recortada: no sé si fue la conexión a la base (L-083). No la cuento. Después BRK-U-7 se corrió 4 veces más y falló las 4 por su aserción.
- **Falla del servicio de correo con pedidos a la vez:** desde fuera no se puede hacer fallar el envío.

## Observaciones que no cuento como hallazgo
- **Enter antes de que cargue la pantalla de entrada** (JavaScript retrasado 6 s, 1 corrida): la página se recarga en `/login?email=…`, el campo queda vacío y no se pide nada. Es la misma familia de **BRK-U-4** (VS-001, espera a VS-003), no más grave; conviene que VS-003 incluya también `/login`. Si se escribe antes de cargar y se pulsa después, funciona (1 corrida).
- **Dos cookies `shortapp_session` a la vez:** con "inventada; buena", `/admin` abre (200) pero crear responde 401; con "buena; inventada", al revés. La app nunca crea dos y ambos casos exigen tener una sesión buena: no abre nada.

## Lo que intenté y resistió
- Dos pestañas pulsando "Enviar código" a la vez desde la pantalla: 1 correo (1 corrida). La segunda pestaña pidiendo después: aviso de espera.
- 15 pedidos a la vez con otro correo: solo 2 aceptados, 0 correos (1 corrida; se saltó el minuto por 1).
- El mismo código correcto 8 veces a la vez: 1 sola sesión. Las otras 7 contaron como equivocadas y dejaron el bloqueo puesto (esperado: un código usado cuenta).
- Correo: NBSP, salto de línea, carácter nulo, 5.000.000 de caracteres, `<script>`, `ſ`, `K` de Kelvin, `İ`: `INVALID_EMAIL`.
- Código: número, lista, `null`, salto de línea, nulo, 5.000.000 de dígitos: `INVALID_CODE_FORMAT`.
- `GET`, `PUT`, `DELETE`, `HEAD` en las dos rutas nuevas: 405.
- Cookie recortada, con un carácter de más, `%` roto, vacía, de 7.000 caracteres, entre comillas, con otro nombre en mayúsculas: 307 en `/admin` y 401 al crear. Una cookie ajena rota junto a la buena no estorba.
- `/admin/`, `//admin`, `/admin%2F`, `/%61dmin`, `/admin/x`, `/admin.rsc`, `/admin.segments/_tree.segment.rsc`, `?_rsc=1`, `x-middleware-subrequest`, encabezados de precarga: ninguno muestra el panel (307, 308 a `/admin` o 404). `/Admin`, `/ADMIN`, `/admin.txt`: 404.
- Pegar en el código un texto con saltos de línea, 3.000 dígitos o "Su código es 012345": mensaje correcto, sin recorte y sin desbordar en 320 × 480 oscuro. (La frase completa es un borde que espera.)
- "Cambiar correo": vuelve con el correo y el foco en él; pedir de inmediato da el aviso de espera (DT-017, conocido), visible sin desplazar en 320 × 480.
- Cambiar el campo mientras dice "Enviando…" (respuesta retrasada 2 s): el paso 2 y "Cambiar correo" muestran el correo que se envió.
- Código con espacio y tabulador, con Enter: entra; otra pestaña abre `/admin` sin volver a entrar. Cookie `HttpOnly`, `Lax`, 7 días.
- Lo de antes: acortar un enlace tras entrar por la pantalla funciona; `/` 200, `/styles.css` 200 y un código inexistente 404, sin sesión.

## Lecciones propuestas
- Un límite que primero **cuenta** y después **anota** se salta con peticiones a la vez; que la suma sea atómica no basta si la comprobación va antes y aparte. — Es BRK-U-6 y BRK-U-8; un "casi inalcanzable" en una ruta sin sesión se mide contra un script, no contra la pantalla.
- Las capturas de la entrada para la evidencia usan un correo inventado: el paso 2 imprime lo escrito y en el portátil el autorizado es el real (C-013). — Me pasó con 2 capturas; las reemplacé antes de entregar (antes de cualquier commit).

## Estado de la carpeta
- Evidencia: `resultados.txt` y 4 capturas `explore-*.png` (revisadas: ninguna muestra el correo autorizado).
- `web/tests/breakers/` tiene además `explore-api.spec.ts`, `explore-ui.spec.ts` y `explore-more.spec.ts` (barridos que imprimen en consola). No se versionan, pero git los muestra como sin seguimiento: cuidado con `git add -A` en esta carpeta.
- `web/test-results/` (ignorado por git) puede conservar trazas y correos con el correo real: se va con la carpeta.
- La rama `break-uso` quedó con las tablas de acceso vacías (`afterAll`) y 1 enlace de prueba.

## Autorrevisión
**Rondas:** 2 · **Ronda 1:** 2 ❌ → punto 6 (una repetición de BRK-U-7 no mostró su causa: la repetí) y C-013 en la evidencia (2 capturas con el correo real: las reemplacé) · **Ronda 2:** 0 ❌

| # | Punto | Resultado | Evidencia |
|---|---|---|---|
| 1 | Matriz de cobertura | ✅ | Entradas: resistió · Toques (doble pedido, dos pestañas, Enter, cambiar a mitad, atrás): **BRK-U-6, 7, 8** por peticiones a la vez; por pantalla resistió; "atrás" publicado en Sospechas; recargar: no repetido (el tester lo probó en `/login` y en el panel; ver DT-017) · Fechas y hora: no aplica desde fuera (no puedo fijar el reloj del servidor; el tester lo probó con reloj fijado); solo comprobé los 7 días de la cookie · Pantalla 320 y oscuro: resistió · Acceso, cookie y rutas (C-011, C-012): resistió · Sin conexión: no repetido (estado 7 del tester) · Lo anterior: resistió |
| 2 | Lo que ya existía | ✅ | Acortar tras entrar, `/`, estilos, 404, cookie alterada contra crear |
| 3 | No repetí al tester | ✅ | Contra su reporte: sus casos de límite y bloqueo son en serie o PGlite; el de "4 a la vez" cuenta intentos, no mete el código bueno |
| 4 | Falla por la razón dicha | ✅ | BRK-U-6 `Expected <= 1, Received 25`; BRK-U-7 `Expected 1, Received 2`; BRK-U-8 `Expected 429, Received 200` (preparación en 200) |
| 5 | Variantes en prosa corridas | ✅ | 2, 15 y 25 pedidos; separaciones 0/100/300/600/1000 ms; 10, 20 y 60 equivocados; lo no corrido está en Sospechas o marcado como razonado |
| 6 | 3 corridas | ✅ | BRK-U-6: 4 de 4 · BRK-U-7: 6 de 6 válidas, más 1 sin causa vista (Sospechas) · BRK-U-8: 4 de 4 |
| 7 | Código completo y autónomo | ✅ | Solo `@playwright/test`, `pg` y `node:fs`; no importa nada de mi carpeta |
| 8 | Fuera de alcance, bordes, deuda | ✅ | §5 y §7 de `VS-002.md` y `tech-debt.md`: ninguno. R-9 del plan: dicho en el Resumen por qué es más grave. Enter sin cargar: no contado (familia BRK-U-4) |
| 9 | Impacto y probabilidad | ✅ | Tabla propia, una fila por hallazgo |
| 10 | Prueba del coder | ✅ | BRK-U-6: sí. BRK-U-7: sí (pasa si solo sale un correo o solo un código sirve). BRK-U-8: sí contra Neon; ver la nota sobre bases locales |
| 11 | Prueba del usuario | ✅ | "Qué se rompe" habla de correos, códigos y bloqueo |
| 12 | Solo contrato público | ✅ | Rutas y respuestas §5.4, tablas §5.5, carpeta §5.7; no leí `web/src` |

STATUS: DONE
