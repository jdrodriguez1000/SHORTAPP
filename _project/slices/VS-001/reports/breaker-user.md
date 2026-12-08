# Ronda 1 - VS-001

# Reporte del breaker-user — VS-001
**Fecha:** 2026-12-08 · **Carpeta:** `SHORTAPP-VS-001-break-uso` (commit 4e6ca12, sin rama) · **Base:** rama `break-uso` de Neon · **Servidor:** `npm run dev` local, levantado por Playwright

## Resumen
Encontré **5 hallazgos**, todos reproducidos 3 de 3 veces. El más grave es **BRK-U-1** (Media): una descripción con una palabra larga, como un nombre de archivo, ensancha la pantalla entera. Pasa en el celular (498 px en una pantalla de 320) y también en el portátil (1539 px en 1366). **BRK-U-2** (Media) es de seguridad: una página de otro sitio crea un enlace en el panel si el navegador del dueño recuerda la clave. Los otros tres son de uso con la red lenta y los propongo como Baja: lo escrito mientras dice «Acortando…» se borra, enviar antes de que la página cargue deja los datos en la barra de direcciones, y recargar mientras envía crea el enlace sin mostrarlo. El acceso al panel resistió 15 variantes de ruta y de encabezados.

## Hallazgos
| ID | Qué se rompe | Cómo reproducirlo | Esperado vs. obtenido | Gravedad propuesta (Alta/Media/Baja) | Restricción o criterio afectado | Evidencia |
|---|---|---|---|---|---|---|
| BRK-U-1 | Tras crear un enlace cuya descripción tiene una palabra larga sin espacios (un nombre de archivo, una dirección pegada como descripción), **toda la pantalla se ensancha**. La cabecera queda angosta y la tarjeta del formulario y la del resultado se salen por la derecha, así que hay que desplazarse de lado. En la sonda, con 132 caracteres a 320 px (página de 1023 px), el texto del botón Copiar quedó fuera de la pantalla (`explore-320-desc.png`) | En el celular (320 px), acortar cualquier dirección con la descripción `Informe_final_presupuesto_2027_version_definitiva_revisada.pdf` (62 caracteres). En el portátil (1366 px), con 150 caracteres sin espacios | **Esperado:** sin desplazamiento horizontal; la descripción se parte dentro de la tarjeta. **Obtenido:** la página mide 498 px en 320, y 1539 px en 1366 | **Media.** Impacto: la pantalla del resultado se ve rota y hay que desplazarse de lado para ver la descripción y Copiar; dura hasta el siguiente envío. Probabilidad: media-baja; casi todas las descripciones llevan espacios, pero pegar un nombre de archivo, una etiqueta o una dirección como descripción es plausible | F-001 §5.5 y design-system principio 1: "celular sin desbordes (desde 320 px)" | `evidence/breaker-user/BRK-U-1-320.png`, `BRK-U-1-1366.png`, `explore-320-desc.png` |
| BRK-U-2 | Con el navegador del dueño recordando la clave, **una página de otro sitio crea un enlace en su panel** sin que él lo pida: un formulario que se envía solo a `/api/links` con el contenido como texto plano. El enlace queda guardado (no hay borrado) y la dirección queda "ocupada": cuando el dueño la acorta después, ve el aviso de repetida | Entrar a `/admin` con usuario y clave. En la misma ventana, abrir una página ajena que envía sola un `<form method="POST" action="<app>/api/links" enctype="text/plain">` cuyo campo arma el JSON `{"longUrl":…,"description":…}`. Después, acortar esa misma dirección desde el panel | **Esperado:** el envío desde otro sitio se rechaza y la dirección sigue libre (201 para el dueño). **Obtenido:** el envío ajeno responde 201, y el dueño recibe 409 `DUPLICATE_LONG_URL` | **Media.** Impacto: alguien de afuera crea enlaces permanentes en el panel (sin borrado; inhabilitar llega en VS-006) que redirigen a donde quiera, y puede ocupar direcciones del dueño. Probabilidad: baja; hace falta que el dueño abra una página maliciosa mientras el navegador recuerda la clave (D-003: no hay "salir" hasta VS-002) | C-012 y D-003 (solo el dueño, con su clave, crea enlaces) | `evidence/breaker-user/BRK-U-2.png` (la página de la app con la respuesta 201 del envío ajeno) |
| BRK-U-3 | Si la respuesta tarda (la base despierta, plan R-7) y mientras dice «Acortando…» el usuario apurado ya pega la **siguiente** dirección, al llegar el resultado **lo que pegó se borra sin aviso**. Los campos se pueden editar mientras envía | Acortar una dirección con la respuesta retenida. Mientras dice «Acortando…», borrar la Dirección larga y escribir `https://ejemplo.com/siguiente-enlace`. Soltar la respuesta | **Esperado:** lo escrito después de pulsar Acortar se conserva, o los campos no dejan escribir mientras envía. **Obtenido:** el campo queda vacío (`""`) | **Baja.** Impacto: pierde lo que acababa de pegar y lo vuelve a pegar. Probabilidad: baja; solo con respuestas lentas, aunque la primera petición tras 5 min sin uso es lenta (R-7) | F-001 §5.2/§5.5 punto 2 (201 vacía los campos) no prevé lo escrito durante el envío; catálogo §7 "no se pierde el dato en silencio" | `evidence/breaker-user/BRK-U-3.png` |
| BRK-U-4 | Si el usuario escribe y pulsa **Enter antes de que la pantalla termine de cargar** (red lenta en el celular), el formulario se envía "a la antigua". La página se recarga vacía, **no se crea nada, no sale ningún aviso**, y la dirección larga y la descripción quedan en la barra de direcciones (`/admin?longUrl=…&description=…`), en el historial del navegador y en los registros del servidor | Abrir `/admin` con los archivos de JavaScript de la página sin llegar todavía, llenar los dos campos y pulsar Enter en Descripción | **Esperado:** no se envía nada hasta que la pantalla esté lista, o se crea el enlace; en ningún caso lo escrito termina en la barra de direcciones. **Obtenido:** la URL es `http://localhost:3000/admin?longUrl=https%3A%2F%2Fejemplo.com%2F…&description=Nota+privada` | **Baja.** Impacto: el usuario cree que envió, no se crea nada y lo escrito queda en el historial. Probabilidad: baja; solo en la ventana de carga con la red lenta | F-001 §5.6 (Enter en Descripción envía igual que Acortar); C-013 en espíritu (los datos no deberían quedar en los registros) | `evidence/breaker-user/BRK-U-4.png` |
| BRK-U-5 | Si el usuario **recarga mientras dice «Acortando…»** y la petición ya había llegado al servidor, el enlace **se crea pero nunca ve su dirección corta**. Al intentarlo otra vez, solo sale "Esta dirección larga ya está guardada. No se creó un enlace nuevo." En VS-001 no hay ninguna forma de recuperar esa dirección corta | Acortar con la red lenta. Cuando la petición ya llegó al servidor y la respuesta aún no, recargar. Acortar de nuevo la misma dirección | **Esperado:** el usuario puede ver la dirección corta del enlace creado. **Obtenido:** se ve el aviso de repetida, sin `short-url` | **Baja.** Impacto: el enlace existe, pero no se puede copiar ni compartir hasta VS-003 (listado). Probabilidad: baja; requiere recargar justo durante una respuesta lenta | Relacionado con el borde que espera "Doble clic en Acortar… ¿qué ve el usuario en el segundo envío?" (VS-003). **Lo reporto porque es más grave:** con el doble clic el usuario sí vio su resultado la primera vez; aquí nunca lo ve | `evidence/breaker-user/BRK-U-5.png` |

## Reproducciones
Las cinco reproducciones están en un solo archivo, `web/tests/breakers/vs001-breaker-user.spec.ts`, que corre solo: necesita únicamente `@playwright/test`, `ADMIN_USER` y `ADMIN_KEY` en el entorno, y la app en `http://localhost:3000`. Cada prueba lleva su ID en el nombre (`BRK-U-1` a `BRK-U-5`). Se corre con `cd web` y después `npx playwright test tests/breakers/vs001-breaker-user.spec.ts`. Las capturas van a `_project/slices/VS-001/evidence/breaker-user/`; para usarla como prueba del coder, basta cambiar o quitar `EVIDENCE` y las líneas `page.screenshot`.

### BRK-U-1 a BRK-U-5 (archivo completo)
```ts
// Reproducciones del breaker-user — VS-001, revisión de cierre, ronda 1.
// Cada prueba FALLA mientras el defecto exista. Solo usa rutas e identificadores del plan (§5.4, §5.5).
// Usuario y clave: solo desde process.env.ADMIN_USER y ADMIN_KEY (los carga playwright.config.ts).
import { test, expect, type Browser, type APIRequestContext } from "@playwright/test";

const ORIGIN = "http://localhost:3000";
const creds = () => ({ username: process.env.ADMIN_USER ?? "", password: process.env.ADMIN_KEY ?? "" });
const authHeader = () =>
  "Basic " + Buffer.from(`${process.env.ADMIN_USER ?? ""}:${process.env.ADMIN_KEY ?? ""}`).toString("base64");
const stamp = () => `${Date.now()}${Math.floor(Math.random() * 1e6)}`;

async function createViaApi(request: APIRequestContext, longUrl: string, description = "breaker") {
  const r = await request.post("/api/links", {
    headers: { Authorization: authHeader(), "Content-Type": "application/json" },
    data: JSON.stringify({ longUrl, description }),
  });
  return { status: r.status(), body: await r.text() };
}

async function openPanel(browser: Browser, viewport = { width: 1366, height: 768 }) {
  const ctx = await browser.newContext({ httpCredentials: creds(), viewport });
  const page = await ctx.newPage();
  await page.goto("/admin");
  await expect(page.getByTestId("shorten-form")).toBeVisible();
  await page.waitForLoadState("networkidle"); // la pantalla ya responde (hidratada)
  return { ctx, page };
}

const EVIDENCE = "../_project/slices/VS-001/evidence/breaker-user";

test.describe("BRK-U-1 — una descripción con una palabra larga ensancha toda la página", () => {
  const cases = [
    { name: "celular 320 px, nombre de archivo de 62 caracteres", width: 320, height: 640,
      description: "Informe_final_presupuesto_2027_version_definitiva_revisada.pdf" },
    { name: "portátil 1366 px, 150 caracteres sin espacios", width: 1366, height: 768,
      description: "x".repeat(150) },
  ];
  for (const c of cases) {
    test(`BRK-U-1 — ${c.name}: sin desplazamiento horizontal tras crear`, async ({ browser }) => {
      const { ctx, page } = await openPanel(browser, { width: c.width, height: c.height });
      await page.getByTestId("long-url-input").fill(`https://ejemplo.com/brk/${stamp()}/u1`);
      await page.getByTestId("description-input").fill(c.description);
      await page.getByTestId("shorten-button").click();
      await expect(page.getByTestId("short-url-result")).toBeVisible();
      await expect(page.getByTestId("saved-description")).toHaveText(c.description);
      const m = await page.evaluate(() => ({
        scrollWidth: document.documentElement.scrollWidth,
        clientWidth: document.documentElement.clientWidth,
      }));
      await page.screenshot({ path: `${EVIDENCE}/BRK-U-1-${c.width}.png`, fullPage: true });
      await ctx.close();
      expect(
        m.scrollWidth,
        `la página no debe desplazarse a lo ancho (design-system principio 1): ancho de la página ${m.scrollWidth} px en una ventana de ${m.clientWidth} px`,
      ).toBeLessThanOrEqual(m.clientWidth);
    });
  }
});

test("BRK-U-2 — una página de otro sitio crea un enlace en el panel sin que el dueño lo pida", async ({ browser, request }) => {
  // El dueño ya entró a su panel: el navegador recuerda el usuario y la clave para este origen.
  const ctx = await browser.newContext({ httpCredentials: { ...creds(), origin: ORIGIN } });
  const page = await ctx.newPage();
  await page.goto("/admin");
  await expect(page.getByTestId("shorten-form")).toBeVisible();

  // Luego abre una página ajena que envía sola un formulario a /api/links.
  const target = `https://ejemplo.com/brk/${stamp()}/otro-sitio`;
  const fieldName = `{"longUrl":"${target}","description":"Creado por otro sitio","x":"`;
  const evil = "https://sitio-ajeno.example/";
  await page.route(evil, (route) =>
    route.fulfill({
      contentType: "text/html",
      body: `<form id="f" method="POST" action="${ORIGIN}/api/links" enctype="text/plain"><input name='${fieldName}' value='"}'></form><script>document.getElementById("f").submit()</script>`,
    }),
  );
  const responseP = page.waitForResponse((r) => r.url() === `${ORIGIN}/api/links` && r.request().method() === "POST");
  await page.goto(evil);
  const response = await responseP;
  const crossSiteStatus = response.status();
  await page.screenshot({ path: `${EVIDENCE}/BRK-U-2.png` });
  await ctx.close();

  // ¿Quedó guardada? Si la dirección sigue libre, el dueño puede crearla él mismo (201).
  const owner = await createViaApi(request, target, "control del dueño");
  expect.soft(crossSiteStatus, "un envío desde otro sitio no debe crear el enlace (no 201)").not.toBe(201);
  expect(owner.status, `la dirección debe seguir libre para el dueño (201); respuesta: ${owner.body}`).toBe(201);
});

test("BRK-U-3 — lo que se escribe mientras dice «Acortando…» se borra sin aviso al llegar el resultado", async ({ browser }) => {
  const { ctx, page } = await openPanel(browser);
  let release: () => void = () => {};
  const gate = new Promise<void>((r) => (release = r));
  await page.route("**/api/links", async (route) => {
    await gate; // respuesta lenta (p. ej. la base que despierta, plan R-7)
    await route.continue();
  });
  await page.getByTestId("long-url-input").fill(`https://ejemplo.com/brk/${stamp()}/u3`);
  await page.getByTestId("description-input").fill("Primer enlace");
  await page.getByTestId("shorten-button").click();
  await expect(page.getByTestId("shorten-button")).toHaveText("Acortando…");

  // Mientras espera, el usuario apurado ya pega la siguiente dirección.
  const next = "https://ejemplo.com/siguiente-enlace";
  await page.getByTestId("long-url-input").click();
  await page.keyboard.press("Control+A");
  await page.keyboard.type(next);
  const typed = await page.getByTestId("long-url-input").inputValue();
  release();
  await expect(page.getByTestId("short-url-result")).toBeVisible();
  const after = await page.getByTestId("long-url-input").inputValue();
  await page.screenshot({ path: `${EVIDENCE}/BRK-U-3.png` });
  await ctx.close();
  test.skip(typed !== next, "el campo no deja escribir mientras envía: no hay nada que perder");
  expect(after, "lo escrito después de pulsar Acortar no debe desaparecer sin aviso").toBe(next);
});

test("BRK-U-4 — pulsar Enter antes de que la pantalla termine de cargar pone la dirección y la descripción en la barra de direcciones y no crea nada", async ({ browser }) => {
  const ctx = await browser.newContext({ httpCredentials: creds() });
  const page = await ctx.newPage();
  // Red lenta: los programas de la página (JavaScript) todavía no llegan.
  await page.route("**/_next/static/**/*.js", () => {});
  await page.goto("/admin", { waitUntil: "commit" });
  await expect(page.getByTestId("shorten-form")).toBeVisible();
  const longUrl = `https://ejemplo.com/brk/${stamp()}/u4`;
  await page.getByTestId("long-url-input").fill(longUrl);
  await page.getByTestId("description-input").fill("Nota privada");
  await page.getByTestId("description-input").press("Enter");
  await page.waitForURL(/longUrl=/, { timeout: 5000 }).catch(() => {});
  const url = page.url();
  await page.screenshot({ path: `${EVIDENCE}/BRK-U-4.png` });
  await ctx.close();
  expect(url, "lo escrito en el formulario no debe terminar en la barra de direcciones ni en el historial").not.toContain("longUrl=");
});

test("BRK-U-5 — recargar mientras dice «Acortando…» crea el enlace pero el usuario nunca ve su dirección corta", async ({ browser }) => {
  const { ctx, page } = await openPanel(browser);
  const longUrl = `https://ejemplo.com/brk/${stamp()}/u5`;
  let reached: () => void = () => {};
  const atServer = new Promise<void>((r) => (reached = r));
  // La petición llega al servidor, pero la respuesta tarda (red lenta) y el usuario recarga.
  await page.route("**/api/links", async (route) => {
    await route.fetch();
    reached();
    await new Promise(() => {}); // la respuesta nunca llega a la pantalla
  });
  await page.getByTestId("long-url-input").fill(longUrl);
  await page.getByTestId("description-input").fill("Recargué");
  await page.getByTestId("shorten-button").click();
  await atServer;
  await page.unroute("**/api/links");
  await page.reload();
  await page.waitForLoadState("networkidle");

  // Lo intenta otra vez con la misma dirección.
  await page.getByTestId("long-url-input").fill(longUrl);
  await page.getByTestId("description-input").fill("Recargué");
  await page.getByTestId("shorten-button").click();
  await expect(page.getByTestId("duplicate-alert").or(page.getByTestId("short-url-result"))).toBeVisible();
  const shortUrlShown = await page.getByTestId("short-url").count();
  const duplicateShown = await page.getByTestId("duplicate-alert").count();
  await page.screenshot({ path: `${EVIDENCE}/BRK-U-5.png` });
  await ctx.close();
  expect(
    shortUrlShown,
    `el usuario debe poder ver la dirección corta del enlace que sí se creó (aviso de repetida visible: ${duplicateShown})`,
  ).toBe(1);
});
```

Razón exacta del fallo de cada una, igual en las 3 corridas:
- **BRK-U-1:** `la página no debe desplazarse a lo ancho … Expected: <= 320, Received: 498` y `Expected: <= 1366, Received: 1539`. Antes pasaron `short-url-result` visible y `saved-description` = la descripción, así que el enlace sí se creó.
- **BRK-U-2:** `un envío desde otro sitio no debe crear el enlace (no 201) — Expected: not 201`, y `la dirección debe seguir libre para el dueño (201); respuesta: {"error":"DUPLICATE_LONG_URL"} — Expected 201, Received 409`.
- **BRK-U-3:** `lo escrito después de pulsar Acortar no debe desaparecer sin aviso — Expected "https://ejemplo.com/siguiente-enlace", Received ""`. El campo sí aceptó lo escrito (`typed === next`), por eso la prueba no se saltó.
- **BRK-U-4:** `not.toContain("longUrl=") — Received "http://localhost:3000/admin?longUrl=https%3A%2F%2Fejemplo.com%2Fbrk%2F…%2Fu4&description=Nota+privada"`.
- **BRK-U-5:** `el usuario debe poder ver la dirección corta del enlace que sí se creó (aviso de repetida visible: 1) — Expected 1, Received 0`.

## Sospechas sin confirmar
- **BRK-U-2 en un Chrome real.** Lo comprobé con Playwright, que responde el desafío de usuario y clave igual que un navegador que los recuerda (`httpCredentials` limitado al origen de la app). No lo probé a mano en Chrome con la clave recordada. Lo esperable es que Chrome use la clave guardada en un envío de página completa a ese mismo origen, pero no lo verifiqué. Observación de apoyo: `/api/links` acepta un cuerpo con `Content-Type: text/plain` (201) y rechaza `application/x-www-form-urlencoded` con `INVALID_BODY`.
- **Bordes sin resultado definido (catálogo §1 regla 4: no los invento como hallazgos).** Los dejo como preguntas:
  - El carácter NUL (U+0000) en la descripción o en la dirección larga responde **500 `INTERNAL_ERROR`**, y en la pantalla sale "No se pudo crear el enlace. Revise su conexión…". Por la API se ve con las dos variantes. En la pantalla lo vi con la descripción `a\u0000b` escrita con `fill`. Pegarlo desde el portapapeles real no lo probé. Probabilidad casi nula, pero el mensaje engaña.
  - Una dirección con `İ` (I mayúscula con punto) en el dominio, cerca del máximo de 2048, responde **500**. Con la misma `İ` en la ruta y el mismo largo, se acepta (201). Mi sospecha: al pasar el dominio a minúsculas, la dirección normalizada crece y pasa del máximo. Es de la familia del borde "dominio con tildes o ñ" (VS-005), pero el resultado (500 en lugar de un mensaje de campo) es peor que "¿es válida?".
  - `https:///ejemplo.com/a` (tres barras) se acepta como dirección **distinta** de `https://ejemplo.com/a` (201). Según §5.1.2 son distintas, porque la autoridad queda vacía. No verifiqué a dónde redirige la de tres barras. Si va al mismo destino, es de la familia del borde "puerto explícito" (VS-005): propongo agregarla a esa fila.
- **Marco ajeno (clickjacking).** La respuesta de `/admin` solo trae `Cache-Control: no-store`, sin `X-Frame-Options` ni `Content-Security-Policy`. No intenté cargar el panel dentro de otra página. Es terreno del agente de seguridad.
- **Dirección corta partida en dos líneas a 320 px** (`…/JJ` + `cHun` en la captura de modo oscuro). No es un desborde. Es una decisión de diseño que ya miden las pruebas de anchos del tester y la revisión visual, así que no la reporto.

## Lo que intenté y resistió
- **Acceso al panel sin clave**, 15 rutas: `/admin`, `/%61dmin`, `/admin%2F`, `/./admin`, `/admin?x=1` y `/admin/index` → 401 "Acceso restringido". `/ADMIN`, `/Admin`, `/admin;x`, `/admin.txt` e `/index` → 404 "Enlace no encontrado", sin formulario. `/admin/`, `//admin` y `/admin/.` → 308 a `/admin`. `/api/links` con GET → 405. Ninguna mostró el formulario — resistió.
- **Saltarse el filtro del panel con encabezados:** `x-middleware-subrequest` con 4 valores (`proxy`, `src/proxy`, `middleware`, `src/middleware` repetidos) y `RSC: 1` → 401 — resistió.
- **Doble clic real** en Acortar (sin retener la respuesta) → 1 sola petición, resultado sin aviso de repetida. **Triple Enter** en Descripción → 1 petición — resistió.
- **`<script>alert(1)</script>`, comillas dobles y simples, `<img onerror>`, `&` y `ñ` en la descripción**, y `"'<>` en la dirección → la descripción guardada se muestra idéntica y no se abrió ningún diálogo. La redirección codifica `<>"'` en `Location` — resistió.
- **Redirección:** código codificado (`/%76iRrP9`) → 307 al mismo destino. `/<código>?a=1` → 307 sin pasar los parámetros. `/<código>/` → 308 a `/<código>`, que responde 307 con `no-store`. Una ruta con `ñ` → `Location` codificada. `%zz` y usuario y clave dentro de la dirección → 307 tal cual. `/%00aaaaa`, `/aB3xY9%00` y un segmento de 5000 caracteres → 404 con `no-store` — resistió.
- **Esquemas peligrosos:** ` javascript:…`, `data:…`, `https:ejemplo.com` y `https:\\ejemplo.com` → 400 `INVALID_FORMAT`. `https://ejemplo.com\@evil.com/…` se acepta y se guarda tal cual. No verifiqué su redirección: no lo cuento como resistido ni como hallazgo.
- **Cuerpo enorme** (un campo extra de 2 MB) → 201, ignorado — resistió.
- **Atrás y adelante** después de crear: el panel vuelve vacío y sin resultado, y adelante vuelve a `/` — resistió.
- **Modo oscuro a 320 px** (errores y resultado): todo es legible — resistió (`explore-oscuro-320-*.png`).
- **Lo que ya existía:** `/` responde 200, `/styles.css` 200 y `/favicon.ico` 200; ninguno lo captura la ruta de códigos — resistió.

### Matriz de cobertura
| Categoría | Resultado |
|---|---|
| Entradas: vacío, solo espacios, máximo y máximo + 1 | No repetido: el tester lo cubrió (TC-013, TC-017 a TC-022, TC-014 a TC-016, TC-051 a TC-055) |
| Entradas: emojis y letras compuestas | No aplica: es un borde que espera (VS-005) |
| Entradas: `<script>`, comillas, `&` | Resistió |
| Entradas: textos largos sin espacios | **BRK-U-1** |
| Entradas: caracteres de control (NUL), `İ`, tres barras | Sospechas (resultado sin definir) |
| Entradas: pegar con saltos de línea | No lo probé (tratar los saltos de línea al inicio y al final lo cubren TC-048 y TC-049; en medio es un borde que espera) |
| Toques: doble clic, triple Enter | Resistió (el estado 4 con la respuesta retenida es del tester) |
| Toques: tocar o escribir mientras guarda | **BRK-U-3** |
| Toques: recargar mientras guarda | **BRK-U-5** |
| Toques: enviar antes de que cargue | **BRK-U-4** |
| Toques: atrás y adelante | Resistió |
| Fechas y hora | No aplica: la fecha la pone el servidor y no se muestra en VS-001 (mostrarla es VS-003). TC-038 del tester fija el reloj |
| Pantalla: 320 px y 1366 px con contenido largo | **BRK-U-1** |
| Pantalla: modo oscuro | Resistió |
| Pantalla: teclado del celular que tapa el botón | No aplica: no se automatiza en Chromium de escritorio; está en la lista del dispositivo (lote 8) |
| Acceso (C-012): rutas y encabezados | Resistió. Envío desde otro sitio: **BRK-U-2** |
| Redirección (C-007, C-018) | Resistió |
| Catálogo §7: sesión vencida | No aplica: no hay sesión hasta VS-002 |
| Catálogo §7: dos dispositivos a la vez | No repetido: el tester tiene TC-034 |
| Catálogo §7: sin conexión | No aplica: es un borde que espera (VS-003); la red cortada la cubre el estado 11 del tester |
| Lo que ya existía (`/`, `/styles.css`) | Resistió |

## Estado de la carpeta y del servidor
- Playwright levantó `npm run dev` y lo apagó en cada corrida (`reuseExistingServer`, sin `BASE_URL`). No dejé ningún servidor encendido a propósito, pero no lo comprobé con una herramienta de procesos: no tengo comandos para eso.
- Quedan tres **sondas exploratorias** en `web/tests/breakers/` (`explore.spec.ts`, `explore-ui.spec.ts` y `explore2.spec.ts`) que no afirman nada, y sus capturas `explore-*.png` en la evidencia. Mi guarda no me deja borrarlas: se van con la carpeta.
- La base `break-uso` quedó con enlaces de prueba `https://ejemplo.com/brk/<marca>/…`, más algunas direcciones raras de las sondas: `https:///…`, `https://u:p@…`, `https://İİ.com/…`, `https://ñandú.com/…`, una descripción `"  "` y una `"�"`.

## Lecciones propuestas
- Para reproducir un envío desde otro sitio con Playwright: `httpCredentials` con `origin` (simula la clave recordada solo para la app), más `page.route` a un dominio inventado que sirve un formulario que se envía solo. — Categoría Herramienta. Es barato y no necesita un segundo servidor.
- Para simular "la página todavía no cargó" sin desactivar JavaScript: `page.route("**/_next/static/**/*.js", () => {})` y `goto(…, { waitUntil: "commit" })`. Así se ve qué pasa si el usuario envía antes de que la pantalla esté lista. — Categoría Herramienta.
- La guarda de comandos bloquea `|` aunque esté dentro de `-g "a|b"`. Para elegir varias pruebas se usa una clase de caracteres: `-g "BRK-U-[23]"`. — Categoría Herramienta.

## Autorrevisión
**Rondas:** 2 · **Ronda 1:** 3 ❌ → (a) Punto 6: en dos corridas la salida se truncó en el detalle de BRK-U-3 (solo se veía `F`). Al releer desde el disco la corrí otra vez aparte, junto con BRK-U-4 y BRK-U-5 (`-g "BRK-U-[345]"`), y los tres mensajes coinciden con "Razón exacta". (b) Punto 5: "pegar con saltos de línea" no lo había corrido; quedó como "No lo probé" en la matriz. (c) Punto 5: BRK-U-1 decía "con 150 caracteres a 320 px, Copiar queda fuera"; lo observado fue con 132 caracteres en la sonda, y quedó corregido con su captura. · **Ronda 2:** 0 ❌

| # | Punto | Resultado | Evidencia |
|---|---|---|---|
| 1 | Matriz de cobertura | ✅ | Tabla "Matriz de cobertura": cada categoría de la sección 2 y del catálogo §3, §4, §5 (C-012, C-007) y §7, con hallazgo, "resistió" o "no aplica" con razón |
| 2 | Lo que ya existía | ✅ | `/` 200, `/styles.css` 200, `/favicon.ico` 200, no capturados por la ruta de códigos. Es la primera slice: no hay pantallas anteriores |
| 3 | No repetí al tester | ✅ | Su reporte cubre límites de campos, el estado 4 con la respuesta retenida, el estado 11, TC-034, TC-041 a TC-046 y los anchos con la dirección corta. Mis ataques son otros: doble clic sin retener, palabra larga en la descripción, otro sitio, escribir o recargar durante el envío, antes de cargar y variantes de ruta del panel |
| 4 | Cada reproducción falla por su razón | ✅ | "Razón exacta del fallo de cada una", con las aserciones leídas en la salida |
| 5 | Variantes en prosa corridas | ✅ | BRK-U-1: 320 y 1366, las dos corridas. BRK-U-3: escribir en Dirección larga, corrida (no dije nada de Descripción). Las variantes sin verificar (Chrome real, redirección de tres barras y de `\@`, saltos de línea) están en Sospechas o marcadas "no lo probé" |
| 6 | 3 corridas | ✅ | 3 corridas del archivo completo, `FFFFFF` en las 3: las 6 pruebas fallaron 3 de 3. El mensaje de BRK-U-3 lo vi completo en una corrida aparte (`-g "BRK-U-[23]"`) y en la primera |
| 7 | Código completo y autónomo | ✅ | El archivo entero está en el reporte; solo importa `@playwright/test` y lee `ADMIN_USER` y `ADMIN_KEY`; no depende de las sondas |
| 8 | Nada fuera de alcance ni en bordes que esperan | ✅ | Revisé §5, §7 de VS-001 y `tech-debt.md` (vacío). BRK-U-5 se relaciona con el borde del doble clic: está dicho, con la razón de por qué es más grave. Los bordes indefinidos (NUL, `İ`, tres barras) van en Sospechas |
| 9 | Gravedad razonada | ✅ | Cada fila tiene impacto y probabilidad |
| 10 | Prueba del coder | ✅ | BRK-U-1: sí. BRK-U-2: sí; pasa con cualquier rechazo del envío ajeno. BRK-U-3: sí; pasa si se conserva lo escrito o si los campos se bloquean (se salta). BRK-U-4: sí; solo exige que lo escrito no termine en la URL. BRK-U-5: **sí, si el usuario decide** que el aviso de repetida muestre la dirección corta existente; si decide otra cosa (por ejemplo, esperar a VS-003), la prueba cambia. Es decisión del usuario y del Manager |
| 11 | Dicho como lo ve el usuario | ✅ | "Qué se rompe" habla de pantalla, campos, barra de direcciones y avisos, sin nombres de código |
| 12 | Solo rutas e identificadores del plan | ✅ | `/admin`, `/api/links` y los `data-testid` de §5.5. La única ruta extra, `/_next/static/**/*.js`, es la de los archivos públicos de Next.js que cualquiera ve en el HTML de la página; no sale del código fuente |

STATUS: DONE
