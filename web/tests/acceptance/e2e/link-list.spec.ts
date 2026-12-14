// Ver los enlaces en el panel (VS-003, lote 2, paso P-3): TC-114, TC-117, TC-131 (al abrir), la base de TC-109 y las
// pruebas sin TC LIST-1, LIST-2, LIST-3 y LIST-4, más "Cargando al abrir" (QP-1) y el aspecto de la maqueta.
// Contrato: plan VS-003 §3 P-3, §5.2, §5.4, §5.5, §5.6 y §6; F-005 §5.1 a §5.6 y CA-45, CA-48 a CA-52, CA-56, CA-57, CA-62.
// Datos (plan §5.6): cantidades exactas SOLO en la base en memoria (link-list-support.ts); la sesión y los casos que
// piden el servidor real (LIST-3) solo AGREGAN un enlace inventado a la base real; nunca la vacían ni la cambian.
// Rojo esperado antes del código: el panel de hoy no tiene `link-list-section` ni pide el listado.
// LIST-3 puede pasar en `next dev`, que pone sus propios encabezados: su rojo es contra la app compilada, antes de P-3
// (plan §3 P-3; lo corre el Manager). La prueba "la página no trae enlaces escritos" pasa hoy: protege QP-1.
import { randomBytes } from "node:crypto";
import { expect, test } from "@playwright/test";
import { links } from "@/db/schema";
import {
  scenarioAppearance,
  scenarioDatesInBrowserZone,
  scenarioEmptyList,
  scenarioListOpens,
  scenarioListOpensAt,
  scenarioListUnauthorized,
  scenarioLoadingLooksLikeEmpty,
  scenarioLoadingOnOpen,
  scenarioLongText,
  scenarioOpenFails,
} from "./link-list-checks";
import { createListSupport, type ListSupport } from "./link-list-support";
import { e2eDb, sessionCookieHeader } from "./session-support";
import { withRun } from "./shorten-checks";

test.skip(!!process.env.BASE_URL, "Necesita la base de las E2E y la base en memoria (plan VS-003 §5.6).");

test.describe("con enlaces inventados en una base en memoria (plan §5.6)", () => {
  let support: ListSupport;

  test.beforeAll(async () => {
    test.setTimeout(180_000); // el primer arranque de PGlite tarda (L-059, L-064, L-069)
    support = await createListSupport();
  });
  test.beforeEach(async () => {
    await support.reset();
  });
  test.afterAll(async () => {
    await support?.close();
  });

  test('LIST-1 — con 3 enlaces (uno con <b>Año</b> & "ñ" y otro con dos espacios seguidos) el panel muestra 3 filas con cada texto exacto, la fecha y "Página 1 de 1"', async ({
    page,
  }) => {
    await scenarioListOpens(page, support);
  });

  test.describe("LIST-1 — lo que haya después de ? se pide tal cual (plan §5.4 punto 1)", () => {
    const cases = [
      { address: "/admin", request: "/api/links?page=1", shown: { number: 1, pages: 3 } },
      { address: "/admin?", request: "/api/links?page=1", shown: { number: 1, pages: 3 } },
      { address: "/admin?page=abc", request: "/api/links?page=abc", shown: { number: 1, pages: 3 } },
      { address: "/admin?page=2", request: "/api/links?page=2", shown: { number: 2, pages: 3 } },
    ];
    for (const c of cases) {
      test(`LIST-1 — abrir ${c.address} con 21 enlaces: pide ${c.request} y muestra la página ${c.shown.number} de ${c.shown.pages}`, async ({
        page,
      }) => {
        await scenarioListOpensAt(page, support, c.address, c.request, c.shown);
      });
    }
  });

  test("TC-114 — con 0 enlaces activos: el mensaje exacto de vacío, 0 filas, sin controles de página y el formulario disponible", async ({
    page,
  }) => {
    await scenarioEmptyList(page, support, 0);
  });

  test("TC-114 — con 2 enlaces inhabilitados y ninguno activo: se ve lo mismo que sin enlaces (CA-49)", async ({ page }) => {
    await scenarioEmptyList(page, support, 2);
  });

  test.describe("TC-117 — la fecha es la de Bogotá sin importar la zona del navegador", () => {
    test.describe("navegador en Asia/Tokyo", () => {
      test.use({ timezoneId: "Asia/Tokyo" });
      test("TC-117 — un enlace creado el 2027-01-01 04:30 UTC muestra 31/12/2026 (y los dos bordes del cambio de día)", async ({
        page,
      }) => {
        await scenarioDatesInBrowserZone(page, support, "Asia/Tokyo");
      });
    });
    test.describe("navegador en Pacific/Honolulu", () => {
      test.use({ timezoneId: "Pacific/Honolulu" });
      test("TC-117 — con el navegador atrás de Bogotá: el mismo enlace de 04:30 UTC muestra 31/12/2026 y el de 05:00:00 UTC, 01/01/2027", async ({
        page,
      }) => {
        await scenarioDatesInBrowserZone(page, support, "Pacific/Honolulu");
      });
    });
  });

  test.describe("TC-131 — al abrir, la consulta de los enlaces falla", () => {
    test("TC-131 — el servidor responde 500: aviso exacto con role=alert, sin el mensaje de vacío, y se puede acortar un enlace", async ({
      page,
    }) => {
      await scenarioOpenFails(page, support, "server");
    });
    test("TC-131 — la petición se corta (sin conexión): el mismo aviso exacto, y se puede acortar un enlace", async ({
      page,
    }) => {
      await scenarioOpenFails(page, support, "network");
    });
  });

  test.describe("LIST-2 — texto largo sin espacios (descripción de 150 y dirección de 2048): nada se ensancha ni se sale de su tarjeta", () => {
    test("LIST-2 — a 1366 px", async ({ page }) => {
      await scenarioLongText(page, support, 1366);
    });
    test("LIST-2 — a 320 px", async ({ page }) => {
      await scenarioLongText(page, support, 320);
    });
  });

  test("LIST-4 — si el listado responde 401 al abrir, se ve la pantalla de entrada, sin mensaje y sin enlaces", async ({
    page,
  }) => {
    await scenarioListUnauthorized(page, support);
  });

  test('QP-1 — al abrir, mientras llega la respuesta se ve "Cargando…" (sin filas, posición ni Pager), el formulario sirve y luego llegan las filas', async ({
    page,
  }) => {
    await scenarioLoadingOnOpen(page, support);
  });

  test.describe("LIST-1 — aspecto de la sección y de las filas (maqueta, bloque NUEVO VS-003)", () => {
    const looks = [
      { width: 1366, scheme: "light" },
      { width: 640, scheme: "light" },
      { width: 639, scheme: "light" },
      { width: 320, scheme: "light" },
      { width: 1366, scheme: "dark" },
    ] as const;
    for (const look of looks) {
      test(`LIST-1 — aspecto a ${look.width} px, modo ${look.scheme === "light" ? "claro" : "oscuro"}`, async ({ page }) => {
        await scenarioAppearance(page, support, look.width, look.scheme);
      });
    }
    test('LIST-1 — "Cargando al abrir" usa la misma tarjeta y la misma letra que el mensaje de vacío', async ({ page }) => {
      await scenarioLoadingLooksLikeEmpty(page, support);
    });
  });
});

test.describe("el servidor real (solo se AGREGAN enlaces inventados a la base real, plan §5.6)", () => {
  const ALPHABET = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";

  /** AGREGA un enlace inventado con la hora actual. No borra ni cambia nada. */
  async function addRealLink() {
    const shortCode = Array.from(randomBytes(6), (byte) => ALPHABET[byte % ALPHABET.length]).join("");
    const longUrl = withRun("https://ejemplo.com/list-3");
    const description = `Descripcion list-3 ${shortCode} ${Date.now()}`;
    const createdAt = new Date();
    await e2eDb()
      .insert(links)
      .values({ shortCode, longUrl, normalizedUrl: longUrl, description, isActive: true, createdAt, updatedAt: createdAt });
    return { shortCode, longUrl, description };
  }

  test("LIST-3 — GET /admin con sesión responde 200 con un Cache-Control que contiene no-store (CA-62)", async ({ request }) => {
    const response = await request.get("/admin", { maxRedirects: 0, headers: { Cookie: await sessionCookieHeader() } });
    expect(response.status(), "con sesión vigente: 200 (plan §5.2)").toBe(200);
    expect(response.headers()["cache-control"] ?? "", "el panel no se guarda en la caché del navegador (plan §5.2, CA-62)").toContain("no-store");
    await response.body();
  });

  test("LIST-3 — la página /admin no trae descripciones, direcciones largas ni códigos escritos dentro: llegan solo por GET /api/links (plan §5.2)", async ({
    request,
    baseURL,
  }) => {
    const saved = await addRealLink();
    const cookie = await sessionCookieHeader();
    for (const query of ["", "?page=2", "?page=abc"]) {
      const response = await request.get(`/admin${query}`, { maxRedirects: 0, headers: { Cookie: cookie } });
      expect(response.status(), `/admin${query} con sesión: 200 (plan §5.2: "responde igual")`).toBe(200);
      expect(response.headers()["cache-control"] ?? "", `/admin${query} lleva no-store`).toContain("no-store");
      const html = await response.text();
      for (const secret of [saved.description, saved.longUrl, `${new URL(baseURL!).origin}/${saved.shortCode}`]) {
        expect(html.includes(secret), `/admin${query} no trae datos del enlace guardado (plan §5.2, QP-1)`).toBe(false);
      }
    }
  });
});
