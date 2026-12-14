// Entregar una página de enlaces (VS-003, lote 1, paso P-1): TC-110, TC-111, TC-112, TC-115, TC-118, TC-119 y la
// parte de integración de TC-128 contra listLinksHandler. TC-130 y "pedir el panel" de TC-128 están en
// e2e/list-links-access.spec.ts (lo prueba el servidor real: los 4 encabezados de D-026 los pone next.config.ts).
// Contrato: plan VS-003 §3 P-1, §5.1 (PAGE_SIZE, parsePage, listLinks, listLinksHandler), §5.2 (GET /api/links: orden
// sesión → número de página → consulta, cuerpos exactos, sin Set-Cookie, sin WWW-Authenticate, sin CORS);
// F-005 CA-45 a CA-47, CA-49, CA-51 y CA-56; plan VS-002 §5.4 (el 401 de siempre) y A-007 (sesión de 7 días).
// Datos: base en memoria (create-link-support.ts, plan VS-003 §5.6). Una base por beforeAll (L-064 y L-069).
// L-034: cada valor se compara con el dato exacto. L-090: los datos se guardan EN DESORDEN, para que el orden por
// `id` solo (o por `updatedAt`, o por el código) no pase TC-110.
// Rojo esperado antes del código: el módulo list-links-handler no existe.
import { beforeAll, describe, expect, it } from "vitest";
import { links, sessions } from "@/db/schema";
import { listLinksHandler } from "@/server/links/list-links-handler";
import {
  call,
  expectJsonNoStore,
  expectRejection,
  expectUnauthorized,
  basicAuth,
  HASH_SECRET,
  N_TILDE,
  openSession,
  ORIGIN,
  prepareOwnDbs,
  prepareSharedDb,
  type HandlerResult,
  type TestDb,
  withDb,
  withOwnDb,
} from "./create-link-support";

type ListLinksHandler = (
  request: Request,
  deps: { db: TestDb; hashSecret: string | undefined; now?: () => Date },
) => Promise<Response>;

const handler: ListLinksHandler = listLinksHandler;

const NOW = new Date("2026-12-14T15:00:00.000Z");
const BASE = new Date("2026-12-01T10:00:00.000Z");
const MINUTE = 60_000;
const DAY = 86_400_000;
const WEEK = 7 * DAY;
const minutesAfter = (base: Date, minutes: number) => new Date(base.getTime() + minutes * MINUTE);

type Spec = { description?: string; longUrl?: string; createdAt: Date; updatedAt?: Date; isActive?: boolean };
type Row = {
  index: number;
  shortCode: string;
  longUrl: string;
  description: string;
  createdAt: Date;
  isActive: boolean;
};

/** Código de 6 caracteres (A-001, A-002) que NO sigue el orden de guardado ni el alfabético. */
function codeOf(index: number): string {
  return `c${String((index * 37) % 101).padStart(5, "0")}`;
}

/** Guarda los enlaces uno por uno, en el orden dado: el `id` crece con cada uno. Devuelve lo guardado. */
async function seedLinks(db: TestDb, specs: Spec[]): Promise<Row[]> {
  const rows: Row[] = [];
  for (const [position, spec] of specs.entries()) {
    const index = position + 1;
    const row: Row = {
      index,
      shortCode: codeOf(index),
      longUrl: spec.longUrl ?? `https://ejemplo.com/enlace/${index}`,
      description: spec.description ?? `Enlace ${index}`,
      createdAt: spec.createdAt,
      isActive: spec.isActive ?? true,
    };
    await db.insert(links).values({
      shortCode: row.shortCode,
      longUrl: row.longUrl,
      normalizedUrl: row.longUrl.toLowerCase(),
      description: row.description,
      isActive: row.isActive,
      createdAt: row.createdAt,
      updatedAt: spec.updatedAt ?? row.createdAt,
    });
    rows.push(row);
  }
  return rows;
}

/** `count` enlaces activos con fechas distintas y EN DESORDEN respecto del orden de guardado (L-090). */
function scrambled(count: number): Spec[] {
  return Array.from({ length: count }, (_, i) => ({ createdAt: minutesAfter(BASE, ((i + 1) * 5) % 23) }));
}

/** El orden que fija CA-46: del más reciente al más antiguo y, si empatan, el guardado de último primero. */
function newestFirst(rows: Row[]): Row[] {
  return rows
    .filter((row) => row.isActive)
    .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime() || b.index - a.index);
}

const pageOf = (rows: Row[], page: number) => rows.slice((page - 1) * 10, page * 10);

function wire(row: Row, origin = ORIGIN) {
  return {
    shortCode: row.shortCode,
    shortUrl: `${origin}/${row.shortCode}`,
    longUrl: row.longUrl,
    description: row.description,
    createdAt: row.createdAt.toISOString(),
  };
}

type GetOptions = {
  /** Token de la cookie de sesión; `null` = sin cookie. Por defecto, una sesión nueva abierta en NOW. */
  session?: string | null;
  /** Encabezado Cookie completo; si se da, `session` se ignora. */
  cookie?: string;
  headers?: Record<string, string>;
  origin?: string;
  deps?: Partial<Parameters<ListLinksHandler>[1]>;
};

/** GET /api/links con exactamente la cookie y los encabezados indicados. `query` incluye el `?`, tal cual. */
async function get(db: TestDb, query: string, options: GetOptions = {}): Promise<HandlerResult> {
  const needsSession = options.session === undefined && options.cookie === undefined;
  const token = needsSession ? await openSession(db, NOW) : options.session;
  const headers: Record<string, string> = { ...options.headers };
  const cookie = options.cookie ?? (token ? `shortapp_session=${token}` : undefined);
  if (cookie !== undefined) headers.Cookie = cookie;
  const request = new Request(`${options.origin ?? ORIGIN}/api/links${query}`, { method: "GET", headers });
  return call(handler(request, { db, hashSecret: HASH_SECRET, now: () => NOW, ...options.deps }));
}

function parse(result: HandlerResult): unknown {
  try {
    return JSON.parse(result.text);
  } catch {
    return `<<no es JSON: ${result.text.slice(0, 80)}>>`;
  }
}

/** Ni cookies, ni WWW-Authenticate, ni permisos para otros sitios (plan §5.2). */
function expectNoSideHeaders(result: HandlerResult): void {
  expect(result.headers.get("set-cookie"), "sin Set-Cookie (plan §5.2)").toBeNull();
  expect(result.headers.get("www-authenticate"), "sin WWW-Authenticate (plan §5.2)").toBeNull();
  const cors = Array.from(result.headers.keys()).filter((name) => name.toLowerCase().startsWith("access-control-"));
  expect(cors, "sin encabezados de permiso a otros sitios (CORS, plan §5.2)").toStrictEqual([]);
}

/** 200 con el cuerpo exacto de §5.2: solo los 5 campos, la página pedida y la cantidad de páginas. */
function expectPage(result: HandlerResult, expected: { rows: Row[]; page: number; pageCount: number; origin?: string }) {
  expect(result.status, `código HTTP 200 (plan §5.2): ${result.text.slice(0, 80)}`).toBe(200);
  expectJsonNoStore(result);
  expectNoSideHeaders(result);
  expect(parse(result), "cuerpo exacto (plan §5.2)").toStrictEqual({
    links: expected.rows.map((row) => wire(row, expected.origin)),
    page: expected.page,
    pageCount: expected.pageCount,
  });
}

const EMPTY = { links: [], page: 1, pageCount: 0 };

describe("GET /api/links entrega una página de enlaces (plan VS-003 §5.2)", () => {
  beforeAll(prepareSharedDb);

  // -------------------------------------------------------------------------------------------------------------
  // Cuerpo exacto (CA-45): la base de TC-110
  // -------------------------------------------------------------------------------------------------------------

  for (const origin of [ORIGIN, "http://localhost:3000"]) {
    it(`TC-110 (cuerpo) — un enlace con HTML, ñ y dos espacios en la descripción: los 5 campos exactos, shortUrl con el origen de la petición (${origin})`, () =>
      withDb(async (db) => {
        const description = `<b>A${N_TILDE}o</b> & "${N_TILDE}"  dos espacios`;
        const [row] = await seedLinks(db, [
          {
            description,
            longUrl: "https://Ejemplo.com/Ruta/Larga?a=1&b=2",
            createdAt: new Date("2026-12-14T15:00:00.000Z"),
            updatedAt: new Date("2026-12-14T16:30:00.000Z"),
          },
        ]);
        expect(row.description, "preparación: la descripción tiene los dos espacios y la ñ").toBe(description);
        expectPage(await get(db, "?page=1", { origin }), { rows: [row], page: 1, pageCount: 1, origin });
      }));
  }

  // -------------------------------------------------------------------------------------------------------------
  // TC-110 — orden por fecha, del más reciente al más antiguo (CA-46)
  // -------------------------------------------------------------------------------------------------------------

  const stamps = {
    today: new Date("2026-12-14T14:00:00.000Z"),
    yesterday: new Date("2026-12-13T14:00:00.000Z"),
    month: new Date("2026-11-14T14:00:00.000Z"),
  };
  const insertionOrders: [string, (keyof typeof stamps)[]][] = [
    ["hoy, hace un mes, ayer", ["today", "month", "yesterday"]],
    ["hace un mes, ayer, hoy", ["month", "yesterday", "today"]],
    ["ayer, hoy, hace un mes", ["yesterday", "today", "month"]],
    ["hoy, ayer, hace un mes", ["today", "yesterday", "month"]],
    ["hace un mes, hoy, ayer", ["month", "today", "yesterday"]],
    ["ayer, hace un mes, hoy", ["yesterday", "month", "today"]],
  ];
  for (const [name, order] of insertionOrders) {
    it(`TC-110 — guardados en este orden: ${name}; se entregan hoy, ayer, hace un mes (aunque la modificación más reciente sea la del más viejo)`, () =>
      withDb(async (db) => {
        const rows = await seedLinks(
          db,
          order.map((key) => ({
            description: key,
            createdAt: stamps[key],
            // updatedAt va al revés de createdAt: ordenar por la modificación daría otro orden
            updatedAt: key === "month" ? new Date("2026-12-14T14:59:00.000Z") : stamps[key],
          })),
        );
        const byName = (name: string) => rows.find((row) => row.description === name)!;
        expectPage(await get(db, "?page=1"), {
          rows: [byName("today"), byName("yesterday"), byName("month")],
          page: 1,
          pageCount: 1,
        });
      }));
  }

  // -------------------------------------------------------------------------------------------------------------
  // TC-111 — empates (CA-46, CA-47)
  // -------------------------------------------------------------------------------------------------------------

  it("TC-111 — 11 enlaces con el mismo createdAt: la página 1 trae los 10 guardados de último, del último al segundo; la 2, el primero; ninguno se repite ni falta", () =>
    withDb(async (db) => {
      const tie = new Date("2026-12-10T12:00:00.000Z");
      const rows = await seedLinks(
        db,
        Array.from({ length: 11 }, () => ({ createdAt: tie })),
      );
      const newest = [...rows].reverse(); // el guardado de último primero (plan §3 P-1, "Empate")
      const first = await get(db, "?page=1");
      const second = await get(db, "?page=2");
      expectPage(first, { rows: newest.slice(0, 10), page: 1, pageCount: 2 });
      expectPage(second, { rows: [rows[0]], page: 2, pageCount: 2 });
      const seen = [...(parse(first) as { links: { shortCode: string }[] }).links, ...(parse(second) as { links: { shortCode: string }[] }).links]
        .map((link) => link.shortCode)
        .sort();
      expect(seen, "los 11 códigos, una vez cada uno").toStrictEqual(rows.map((row) => row.shortCode).sort());
    }));

  it("TC-111 (variante) — empate parcial: dos con la fecha T y dos un minuto antes; entre los empatados, el guardado de último va primero", () =>
    withDb(async (db) => {
      const t = new Date("2026-12-10T12:00:00.000Z");
      const before = minutesAfter(t, -1);
      const rows = await seedLinks(db, [{ createdAt: t }, { createdAt: before }, { createdAt: t }, { createdAt: before }]);
      expectPage(await get(db, "?page=1"), {
        rows: [rows[2], rows[0], rows[3], rows[1]],
        page: 1,
        pageCount: 1,
      });
    }));

  // -------------------------------------------------------------------------------------------------------------
  // TC-112 — cantidades límite (CA-47, A-004)
  // -------------------------------------------------------------------------------------------------------------

  const counts: [number, number, number][] = [
    [1, 1, 1],
    [9, 1, 9],
    [10, 1, 10],
    [11, 2, 1],
    [20, 2, 10],
    [21, 3, 1],
  ];
  for (const [count, pageCount, lastSize] of counts) {
    it(`TC-112 — con ${count} enlaces activos hay ${pageCount} página(s) y la última trae ${lastSize}`, () =>
      withDb(async (db) => {
        const ordered = newestFirst(await seedLinks(db, scrambled(count)));
        for (let page = 1; page <= pageCount; page += 1) {
          const size = page === pageCount ? lastSize : 10;
          expect(pageOf(ordered, page).length, `preparación: la página ${page} esperada tiene ${size}`).toBe(size);
          expectPage(await get(db, `?page=${page}`), { rows: pageOf(ordered, page), page, pageCount });
        }
      }));
  }

  it("TC-112 (cero) — con 0 enlaces: {links: [], page: 1, pageCount: 0}, también al pedir la página 3", () =>
    withDb(async (db) => {
      for (const query of ["?page=1", "?page=3", ""]) {
        const result = await get(db, query);
        expect(result.status, `${query || "(sin page)"}: 200`).toBe(200);
        expectJsonNoStore(result);
        expect(parse(result), `${query || "(sin page)"}: cuerpo exacto del listado vacío (plan §5.2)`).toStrictEqual(EMPTY);
      }
    }));

});

describe("GET /api/links: inhabilitados, páginas inválidas y tipo de contenido (plan VS-003 §5.2)", () => {
  beforeAll(prepareSharedDb);

  // -------------------------------------------------------------------------------------------------------------
  // TC-115 — los inhabilitados no cuentan (CA-49, C-006)
  // -------------------------------------------------------------------------------------------------------------

  const newestOfAll = minutesAfter(BASE, 60);

  it("TC-115 — 10 activos y 1 inhabilitado que es el más reciente: 1 página con los 10 activos, sin el inhabilitado", () =>
    withDb(async (db) => {
      const rows = await seedLinks(db, [...scrambled(10), { createdAt: newestOfAll, isActive: false }]);
      const active = newestFirst(rows);
      expect(active.length, "preparación: 10 activos").toBe(10);
      expectPage(await get(db, "?page=1"), { rows: active, page: 1, pageCount: 1 });
      expectPage(await get(db, "?page=2"), { rows: active, page: 1, pageCount: 1 }); // no existe la 2: la 1
    }));

  it("TC-115 — 11 activos y 1 inhabilitado que es el más reciente: 2 páginas, la 2 con el activo más antiguo", () =>
    withDb(async (db) => {
      const rows = await seedLinks(db, [...scrambled(11), { createdAt: newestOfAll, isActive: false }]);
      const active = newestFirst(rows);
      expect(active.length, "preparación: 11 activos").toBe(11);
      expectPage(await get(db, "?page=1"), { rows: pageOf(active, 1), page: 1, pageCount: 2 });
      expectPage(await get(db, "?page=2"), { rows: pageOf(active, 2), page: 2, pageCount: 2 });
    }));

  it("TC-115 — 0 activos y 1 inhabilitado: 0 enlaces, como un listado vacío", () =>
    withDb(async (db) => {
      await seedLinks(db, [{ createdAt: newestOfAll, isActive: false }]);
      for (const query of ["?page=1", "?page=2"]) {
        const result = await get(db, query);
        expect(result.status, `${query}: 200`).toBe(200);
        expect(parse(result), `${query}: cuerpo exacto del listado vacío`).toStrictEqual(EMPTY);
      }
    }));

  it("TC-115 (variante) — un inhabilitado en medio de 11 activos: no aparece y no ocupa lugar en la página 1", () =>
    withDb(async (db) => {
      const specs = scrambled(12);
      specs[5] = { ...specs[5], isActive: false };
      const active = newestFirst(await seedLinks(db, specs));
      expect(active.length, "preparación: 11 activos").toBe(11);
      expectPage(await get(db, "?page=1"), { rows: pageOf(active, 1), page: 1, pageCount: 2 });
      expectPage(await get(db, "?page=2"), { rows: pageOf(active, 2), page: 2, pageCount: 2 });
    }));

  // -------------------------------------------------------------------------------------------------------------
  // TC-118 — página inválida o que no existe: siempre la 1, sin error (CA-51)
  // -------------------------------------------------------------------------------------------------------------

  const invalidNumbers: [string, string][] = [
    ["vacío", "?page="],
    ["0", "?page=0"],
    ["-1", "?page=-1"],
    ["4 (la última es la 3)", "?page=4"],
    ["1.5", "?page=1.5"],
    ["abc", "?page=abc"],
    ["99999999999999999999", "?page=99999999999999999999"],
    ["2147483648 (más que un entero de 32 bits)", "?page=2147483648"],
    ["9007199254740993 (más que el entero seguro)", "?page=9007199254740993"],
    ["sin el parámetro page", ""],
    ["sin page y con otro parámetro", "?otro=2"],
    ["con el parámetro escrito Page", "?Page=2"],
  ];
  for (const [name, query] of invalidNumbers) {
    it(`TC-118 — con 21 enlaces, page ${name}: la página 1, sin error`, () =>
      withDb(async (db) => {
        const ordered = newestFirst(await seedLinks(db, scrambled(21)));
        expectPage(await get(db, query), { rows: pageOf(ordered, 1), page: 1, pageCount: 3 });
      }));
  }

  for (const page of [1, 2, 3]) {
    it(`TC-118 (control) — con 21 enlaces, page=${page} entrega la página ${page}${page === 3 ? " con 1 enlace" : ""}`, () =>
      withDb(async (db) => {
        const ordered = newestFirst(await seedLinks(db, scrambled(21)));
        expectPage(await get(db, `?page=${page}`), { rows: pageOf(ordered, page), page, pageCount: 3 });
      }));
  }

  // -------------------------------------------------------------------------------------------------------------
  // TC-119 — un número válido con algo pegado, o dos números (CA-51)
  // -------------------------------------------------------------------------------------------------------------

  const glued: [string, string][] = [
    ["2abc", "?page=2abc"],
    ["2 y un espacio pegado al final (2%20)", "?page=2%20"],
    ["2 y un espacio de ancho cero pegado al final (2%E2%80%8B)", "?page=2%E2%80%8B"],
    ["02", "?page=02"],
    ["+2 (%2B2)", "?page=%2B2"],
    ["２ de ancho completo (%EF%BC%92)", "?page=%EF%BC%92"],
    ["un espacio y 2 (%202)", "?page=%202"],
    ["2 y un salto de línea al final (2%0A)", "?page=2%0A"],
    ["dos números a la vez: 2 y 3", "?page=2&page=3"],
    ["el mismo número dos veces: 2 y 2", "?page=2&page=2"],
    ["vacío y 2", "?page=&page=2"],
  ];
  for (const [name, query] of glued) {
    it(`TC-119 — con 21 enlaces, page ${name}: la página 1, sin error`, () =>
      withDb(async (db) => {
        const ordered = newestFirst(await seedLinks(db, scrambled(21)));
        expectPage(await get(db, query), { rows: pageOf(ordered, 1), page: 1, pageCount: 3 });
      }));
  }

  for (const [name, query, page] of [
    ["2", "?page=2", 2],
    ["2 con otros parámetros antes y después (se ignoran)", "?x=1&page=2&y=3", 2],
    ["3", "?page=3", 3],
  ] as const) {
    it(`TC-119 (control) — con 21 enlaces, page ${name}: entrega la página ${page}`, () =>
      withDb(async (db) => {
        const ordered = newestFirst(await seedLinks(db, scrambled(21)));
        expectPage(await get(db, query), { rows: pageOf(ordered, page), page, pageCount: 3 });
      }));
  }

  // -------------------------------------------------------------------------------------------------------------
  // El tipo de contenido de la petición no importa; pedir el listado no cambia nada
  // -------------------------------------------------------------------------------------------------------------

  for (const contentType of ["application/json", "text/plain; charset=utf-8", "application/x-www-form-urlencoded", "no/es-un-tipo"]) {
    it(`TC-110 (tipo de contenido) — la petición lleva Content-Type: ${contentType}: la misma respuesta que sin él`, () =>
      withDb(async (db) => {
        const ordered = newestFirst(await seedLinks(db, scrambled(12)));
        expectPage(await get(db, "?page=2", { headers: { "Content-Type": contentType } }), {
          rows: pageOf(ordered, 2),
          page: 2,
          pageCount: 2,
        });
      }));
  }

  it("TC-110 (solo lectura) — pedir páginas no cambia ningún enlace (updatedAt incluido) ni alarga la sesión", () =>
    withDb(async (db) => {
      await seedLinks(db, scrambled(12));
      const token = await openSession(db, NOW);
      const snapshot = async () => ({
        links: (await db.select().from(links)).sort((a, b) => a.id - b.id),
        sessions: (await db.select().from(sessions)).sort((a, b) => a.id - b.id),
      });
      const before = await snapshot();
      for (const query of ["?page=1", "?page=2", "?page=9", "?page=abc"]) {
        expect((await get(db, query, { session: token })).status, `${query}: 200`).toBe(200);
      }
      expect(await snapshot(), "las tablas links y sessions quedaron idénticas").toStrictEqual(before);
    }));

});

describe("GET /api/links exige sesión y falla cerrado (plan VS-003 §5.2)", () => {
  beforeAll(prepareSharedDb);

  // -------------------------------------------------------------------------------------------------------------
  // TC-128 — sin sesión no se entrega nada (CA-56, C-012)
  // -------------------------------------------------------------------------------------------------------------

  const SECRET_DESCRIPTION = "Descripcion-secreta-TC128";
  const SECRET_LONG_URL = "https://ejemplo.com/ruta-secreta-tc128";

  async function seedSecret(db: TestDb): Promise<Row> {
    const [row] = await seedLinks(db, [
      { description: SECRET_DESCRIPTION, longUrl: SECRET_LONG_URL, createdAt: new Date("2026-12-10T12:00:00.000Z") },
    ]);
    return row;
  }

  /** 401 exacto (plan §5.2) y ni rastro del enlace guardado en la respuesta. */
  function expectDenied(result: HandlerResult, row: Row): void {
    expectUnauthorized(result);
    expectNoSideHeaders(result);
    for (const secret of [SECRET_DESCRIPTION, SECRET_LONG_URL, row.shortCode]) {
      expect(result.text.includes(secret), "la respuesta no trae datos del enlace guardado (CA-56)").toBe(false);
    }
  }

  it("TC-128 — sin cookie, aunque haya una sesión abierta en la base: 401 UNAUTHORIZED exacto y sin datos del enlace", () =>
    withDb(async (db) => {
      const row = await seedSecret(db);
      await openSession(db, NOW);
      expectDenied(await get(db, "?page=1", { session: null }), row);
    }));

  for (const [name, cookie] of [
    ["solo otras cookies", "a=1; tema=oscuro"],
    ["la cookie de sesión vacía", "shortapp_session="],
    ["un token inventado de 43 caracteres", "shortapp_session=Zk3_-qP9wXr7Tn2Lm5Vb8Yc1Ha4Sd6Fg0JjKkLlMmNn"],
  ]) {
    it(`TC-128 — con ${name}: 401 UNAUTHORIZED exacto y sin datos del enlace`, () =>
      withDb(async (db) => {
        const row = await seedSecret(db);
        await openSession(db, NOW);
        expectDenied(await get(db, "?page=1", { cookie }), row);
      }));
  }

  it("TC-128 — el token real en una cookie con otro nombre: 401", () =>
    withDb(async (db) => {
      const row = await seedSecret(db);
      const token = await openSession(db, NOW);
      expectDenied(await get(db, "?page=1", { cookie: `session=${token}` }), row);
    }));

  it("TC-128 — la huella guardada usada como cookie no sirve: 401", () =>
    withDb(async (db) => {
      const row = await seedSecret(db);
      await openSession(db, NOW);
      const [stored] = await db.select().from(sessions);
      expectDenied(await get(db, "?page=1", { session: stored.tokenHash }), row);
    }));

  it("TC-128 — sesión abierta hace 8 días (vencida): 401 UNAUTHORIZED exacto y sin datos del enlace", () =>
    withDb(async (db) => {
      const row = await seedSecret(db);
      const token = await openSession(db, new Date(NOW.getTime() - 8 * DAY));
      expectDenied(await get(db, "?page=1", { session: token }), row);
    }));

  it("TC-128 (límite) — sesión abierta hace 7 días exactos: 401; un milisegundo antes de cumplirlos: 200", () =>
    withDb(async (db) => {
      const row = await seedSecret(db);
      const expired = await openSession(db, new Date(NOW.getTime() - WEEK));
      expectDenied(await get(db, "?page=1", { session: expired }), row);
      const alive = await openSession(db, new Date(NOW.getTime() - WEEK + 1));
      expectPage(await get(db, "?page=1", { session: alive }), { rows: [row], page: 1, pageCount: 1 });
    }));

  it("TC-128 — Authorization Basic (las credenciales de VS-001) sin cookie: exactamente lo mismo que sin nada", () =>
    withDb(async (db) => {
      const row = await seedSecret(db);
      const nothing = await get(db, "?page=1", { session: null });
      const basic = await get(db, "?page=1", { session: null, headers: { Authorization: basicAuth("test-user", "test-key-not-secret") } });
      expectDenied(basic, row);
      expect(basic.text, "el mismo cuerpo que sin nada").toBe(nothing.text);
    }));

  for (const [name, hashSecret] of [
    ["ausente", undefined],
    ["vacío", ""],
  ] as const) {
    it(`TC-128 — secreto ${name} con una cookie que sí sería válida: 401 (falla cerrado)`, () =>
      withDb(async (db) => {
        const row = await seedSecret(db);
        const token = await openSession(db, NOW);
        expectDenied(await get(db, "?page=1", { session: token, deps: { hashSecret } }), row);
      }));
  }

  it("TC-128 — secreto de 31 caracteres: 401; de 32 caracteres, la sesión sirve", () =>
    withDb(async (db) => {
      const row = await seedSecret(db);
      const short = "s".repeat(31);
      const exact = "s".repeat(32);
      const shortToken = await openSession(db, NOW, short);
      expectDenied(await get(db, "?page=1", { session: shortToken, deps: { hashSecret: short } }), row);
      const exactToken = await openSession(db, NOW, exact);
      expectPage(await get(db, "?page=1", { session: exactToken, deps: { hashSecret: exact } }), {
        rows: [row],
        page: 1,
        pageCount: 1,
      });
    }));

  for (const query of ["?page=abc", "?page=2", "?page=99999999999999999999", ""]) {
    it(`TC-128 (orden: sesión antes que número de página) — sin sesión y con ${query || "(sin page)"}: 401, no 200`, () =>
      withDb(async (db) => {
        const row = await seedSecret(db);
        expectDenied(await get(db, query, { session: null }), row);
      }));
  }

  // -------------------------------------------------------------------------------------------------------------
  // La base falla → 500 (plan §3 P-1, condiciones defensivas)
  // -------------------------------------------------------------------------------------------------------------
  describe("con la base cerrada", () => {
    beforeAll(() => prepareOwnDbs(1));

    it("la base falla con la sesión ya abierta: 500 INTERNAL_ERROR exacto, no-store y sin Set-Cookie", () =>
      withOwnDb(async (db, close) => {
        const token = await openSession(db, NOW);
        await seedLinks(db, [{ createdAt: BASE }]);
        await close();
        const result = await get(db, "?page=1", { session: token });
        expectRejection(result, 500, { error: "INTERNAL_ERROR" });
        expectNoSideHeaders(result);
      }));
  });
});
