// Escenarios y comprobaciones del listado "Mis enlaces" al abrir el panel (VS-003, lote 2, paso P-3).
// Los usan link-list.spec.ts, link-list.captures.spec.ts (vía link-list-capture-states.ts) y las pruebas de las pruebas.
// Contrato: plan VS-003 §3 P-3, §5.2 (GET /api/links), §5.4 (comportamiento del listado, puntos 1 y 2), §5.5
// (identificadores y atributos), §5.6 (datos: base en memoria), §5.9 (expectLinkListSettled) y §6 (textos exactos);
// F-005 §5.1 a §5.5 (estados 1, 5, 7 y 11, cargando al abrir); maqueta aprobada _project/design/F-005/mockup-a.html
// (bloque "NUEVO VS-003"); design-system.md (tokens de "Grafito").
// Caracteres especiales por su código (L-020): A_ACUTE = U+00E1, I_ACUTE = U+00ED, N_TILDE = U+00F1,
// ELLIPSIS = U+2026 (un solo carácter, plan §6).
// Conteos y lecturas con document.querySelector dentro de page.evaluate (L-021): sin el shadow DOM de Next.
// Datos: cantidades exactas SOLO en la base en memoria (plan §5.6); la sesión es real.
import { expect, type Page } from "@playwright/test";
import type { FailMode, ListSupport, SeedSpec, SeededLink } from "./link-list-support";
import { expectLoginContent } from "./login-checks";
import { createViaForm, expectSuccessState, withRun } from "./shorten-checks";
import { expectLinkListSettled, expectOnlyTwoTextFields, longUrlInput, openPanel } from "./shorten-form-checks";
import { signIn } from "./session-support";

const A_ACUTE = String.fromCharCode(0x00e1);
const I_ACUTE = String.fromCharCode(0x00ed);
const N_TILDE = String.fromCharCode(0x00f1);
const ELLIPSIS = String.fromCharCode(0x2026);

// Textos exactos (plan §6).
export const LIST_TITLE = "Mis enlaces";
export const LOADING_TEXT = `Cargando${ELLIPSIS}`;
export const EMPTY_TEXT = `No hay enlaces para mostrar. Los que acorte aparecer${A_ACUTE}n aqu${I_ACUTE}.`;
export const LOAD_ERROR_TEXT = `No se pudieron cargar los enlaces. Recargue la p${A_ACUTE}gina para volver a intentarlo.`;
export const position = (page: number, pages: number) => `P${A_ACUTE}gina ${page} de ${pages}`;
export const createdOn = (date: string) => `Creado el ${date}`;

/** Descripción del contrato de TC-109: signos de HTML y una eñe, que deben verse como texto. */
export const HTML_DESCRIPTION = `<b>A${N_TILDE}o</b> & "${N_TILDE}"`;
/** Dos espacios seguidos dentro de la descripción (white-space: pre-wrap, F-005 §5.1). */
export const TWO_SPACES_DESCRIPTION = "Dos  espacios  seguidos";

const DANGER = "rgb(185, 28, 28)"; // --color-danger #B91C1C
const DANGER_SURFACE = "rgb(254, 242, 242)"; // --color-danger-surface #FEF2F2
const DANGER_BORDER = "rgb(252, 165, 165)"; // --color-danger-border #FCA5A5
const TEXT = "rgb(24, 24, 27)"; // --color-text #18181B
const MUTED = "rgb(82, 82, 91)"; // --color-text-muted #52525B
const SURFACE = "rgb(250, 250, 250)"; // --color-surface #FAFAFA
const BORDER = "rgb(228, 228, 231)"; // --color-border #E4E4E7
const TEXT_DARK = "rgb(250, 250, 250)"; // --color-text #FAFAFA (oscuro)
const MUTED_DARK = "rgb(161, 161, 170)"; // --color-text-muted #A1A1AA (oscuro)
const SURFACE_DARK = "rgb(24, 24, 27)"; // --color-surface #18181B (oscuro)
const BORDER_DARK = "rgb(39, 39, 42)"; // --color-border #27272A (oscuro)

// ---------------------------------------------------------------------------------------------------------------
// Peticiones al listado
// ---------------------------------------------------------------------------------------------------------------

/**
 * Anota cada GET a /api/links (con o sin búsqueda) desde este momento. Se llama ANTES de abrir /admin (plan §3 P-3,
 * LIST-1): el panel pide el listado al montarse y la primera petición sale muy pronto.
 */
export function trackListGets(page: Page): { urls: string[] } {
  const urls: string[] = [];
  page.on("request", (request) => {
    const url = new URL(request.url());
    if (request.method() === "GET" && url.pathname === "/api/links") urls.push(`${url.pathname}${url.search}`);
  });
  return { urls };
}

/** §5.4 punto 1 y §5.9 (cruce 2): hubo al menos 1 petición y todas llevan `?`, con el valor esperado. */
export function expectListGets(tracker: { urls: string[] }, expected: string, why: string): void {
  expect(tracker.urls.length, `${why}: el panel pide el listado al abrir (plan §5.4 punto 1)`).toBeGreaterThanOrEqual(1);
  expect(
    [...new Set(tracker.urls)],
    `${why}: todo GET al listado va a ${expected}, nunca sin "?" (plan §5.4 punto 1, §5.9 cruce 2)`,
  ).toEqual([expected]);
}

// ---------------------------------------------------------------------------------------------------------------
// Lectura de la pantalla
// ---------------------------------------------------------------------------------------------------------------

export type RowRead = {
  tag: string;
  description: string | null;
  descriptionTag: string | null;
  descriptionChildren: number;
  shortUrl: string | null;
  shortUrlId: string | null;
  shortUrlIsLink: boolean | null;
  longUrl: string | null;
  longUrlIsLink: boolean | null;
  createdOn: string | null;
};

export type ListRead = {
  counts: Record<string, number>;
  sectionTag: string | null;
  sectionLabelledBy: string | null;
  sectionIsLastInMain: boolean;
  titleTag: string | null;
  titleId: string | null;
  titleText: string | null;
  titleTabindex: string | null;
  titleDescribedBy: string | null;
  positionId: string | null;
  positionText: string | null;
  loadingText: string | null;
  emptyText: string | null;
  errorText: string | null;
  errorRole: string | null;
  errorInsideSection: boolean;
  listTag: string | null;
  listLabelledBy: string | null;
  listBusy: string | null;
  headings: { h2: string[]; h3: number };
  focus: string | null;
  rows: RowRead[];
};

const COUNTED = [
  "link-list-section",
  "link-list-title",
  "page-position",
  "link-list-loading",
  "link-list",
  "link-row",
  "link-list-empty",
  "link-list-error-alert",
  "pager",
];

/** Todo lo que cambia entre los estados del listado, leído en una sola vez (L-021). */
export async function readList(page: Page): Promise<ListRead> {
  return page.evaluate((counted) => {
    const q = (id: string) => document.querySelector(`[data-testid="${id}"]`);
    const text = (el: Element | null) => (el ? el.textContent : null);
    const attr = (el: Element | null, name: string) => (el ? el.getAttribute(name) : null);
    const section = q("link-list-section");
    const title = q("link-list-title");
    const position = q("page-position");
    const list = q("link-list");
    const error = q("link-list-error-alert");
    const main = document.querySelector("main");
    const active = document.activeElement;
    return {
      counts: Object.fromEntries(counted.map((id) => [id, document.querySelectorAll(`[data-testid="${id}"]`).length])),
      sectionTag: section ? section.tagName : null,
      sectionLabelledBy: attr(section, "aria-labelledby"),
      sectionIsLastInMain: !!section && !!main && main.lastElementChild === section,
      titleTag: title ? title.tagName : null,
      titleId: attr(title, "id"),
      titleText: text(title),
      titleTabindex: attr(title, "tabindex"),
      titleDescribedBy: attr(title, "aria-describedby"),
      positionId: attr(position, "id"),
      positionText: text(position),
      loadingText: text(q("link-list-loading")),
      emptyText: text(q("link-list-empty")),
      errorText: text(error),
      errorRole: attr(error, "role"),
      errorInsideSection: !!section && !!error && section.contains(error),
      listTag: list ? list.tagName : null,
      listLabelledBy: attr(list, "aria-labelledby"),
      listBusy: attr(list, "aria-busy"),
      headings: {
        h2: Array.from(document.querySelectorAll("h2"), (h) => h.textContent ?? ""),
        h3: document.querySelectorAll("h3").length,
      },
      focus: active ? (active.getAttribute("data-testid") ?? active.tagName) : null,
      rows: Array.from(document.querySelectorAll('[data-testid="link-row"]'), (row) => {
        const one = (id: string) => row.querySelector(`[data-testid="${id}"]`);
        const description = one("link-description");
        const shortUrl = one("link-short-url");
        const longUrl = one("link-long-url");
        // Texto, no enlace: ni el elemento es <a>, ni está dentro de uno, ni lleva uno dentro.
        const isLink = (el: Element | null) =>
          el ? el.tagName === "A" || el.closest("a") !== null || el.querySelector("a") !== null : null;
        return {
          tag: row.tagName,
          description: text(description),
          descriptionTag: description ? description.tagName : null,
          descriptionChildren: description ? description.children.length : -1,
          shortUrl: text(shortUrl),
          shortUrlId: attr(shortUrl, "id"),
          shortUrlIsLink: isLink(shortUrl),
          longUrl: text(longUrl),
          longUrlIsLink: isLink(longUrl),
          createdOn: text(one("link-created-on")),
        };
      }),
    };
  }, COUNTED);
}

export type ExpectedRow = { link: SeededLink; date: string };

const noCounts = {
  "link-list-section": 1,
  "link-list-title": 1,
  "page-position": 0,
  "link-list-loading": 0,
  "link-list": 0,
  "link-row": 0,
  "link-list-empty": 0,
  "link-list-error-alert": 0,
  pager: 0,
};

/** Lo común a todos los estados: la sección existe siempre, al final de <main>, con su título h2 (plan §5.5). */
function expectSectionBasics(read: ListRead, why: string): void {
  expect(
    {
      sectionTag: read.sectionTag,
      sectionIsLastInMain: read.sectionIsLastInMain,
      sectionLabelledByTitle: read.sectionLabelledBy !== null && read.sectionLabelledBy === read.titleId,
      titleTag: read.titleTag,
      titleText: read.titleText,
      titleTabindex: read.titleTabindex,
    },
    `${why}: sección <section> al final de <main>, con aria-labelledby = el id del título h2 "Mis enlaces" con tabindex -1 (plan §5.5)`,
  ).toEqual({
    sectionTag: "SECTION",
    sectionIsLastInMain: true,
    sectionLabelledByTitle: true,
    titleTag: "H2",
    titleText: LIST_TITLE,
    titleTabindex: "-1",
  });
  expect(read.titleId, `${why}: el título tiene id (plan §5.5)`).toBeTruthy();
}

/**
 * Estado con enlaces (F-005 estado 1; plan §5.5): las filas en el orden dado, con descripción, dirección corta,
 * dirección larga y fecha exactas; "Página P de N"; sin Pager, sin vacío, sin aviso de falla y sin "Cargando…".
 * `origin` es la dirección pública de la app: la dirección corta es origin + "/" + shortCode (CA-45).
 */
export async function expectListState(
  page: Page,
  rows: ExpectedRow[],
  pageLabel: string,
  why: string,
  options: { pager?: "any" } = {},
): Promise<ListRead> {
  const origin = new URL(page.url()).origin;
  await expect
    .poll(async () => (await readList(page)).counts["link-row"], { message: `${why}: se ven ${rows.length} filas (plan §5.5)` })
    .toBe(rows.length);
  const read = await readList(page);
  expectSectionBasics(read, why);
  expect(
    read.counts,
    `${why}: una lista con sus filas y su posición; sin "Cargando…", sin vacío, sin aviso de falla y sin Pager (plan §5.5, F-005 estado 1)`,
  ).toEqual({
    ...noCounts,
    "page-position": 1,
    "link-list": 1,
    "link-row": rows.length,
    pager: options.pager === "any" ? read.counts.pager : 0,
  });
  expect(read.positionText, `${why}: posición exacta (plan §6)`).toBe(pageLabel);
  expect(
    {
      titleDescribedByPosition: read.titleDescribedBy !== null && read.titleDescribedBy === read.positionId,
      listTag: read.listTag,
      listLabelledByTitle: read.listLabelledBy !== null && read.listLabelledBy === read.titleId,
      listBusy: read.listBusy,
    },
    `${why}: el título se describe con la posición; la lista es <ul> nombrada por el título y sin aria-busy (plan §5.5)`,
  ).toEqual({ titleDescribedByPosition: true, listTag: "UL", listLabelledByTitle: true, listBusy: null });
  expectRowsContent(read, rows, origin, why);
  return read;
}

/** Las filas, en el orden dado, con cada texto exacto y la forma de cada pieza (CA-45, CA-46; plan §5.5). */
function expectRowsContent(read: ListRead, rows: ExpectedRow[], origin: string, why: string): void {
  expect(rows.length, "preparación: el estado con enlaces tiene al menos una fila").toBeGreaterThan(0);
  expect(
    read.rows.map((row) => ({
      description: row.description,
      shortUrl: row.shortUrl,
      longUrl: row.longUrl,
      createdOn: row.createdOn,
    })),
    `${why}: las filas, en este orden, con cada texto exacto (CA-45, CA-46; plan §5.5)`,
  ).toEqual(
    rows.map(({ link, date }) => ({
      description: link.description,
      shortUrl: `${origin}/${link.shortCode}`,
      longUrl: link.longUrl,
      createdOn: createdOn(date),
    })),
  );
  const only = (pick: (row: RowRead) => unknown) => [...new Set(read.rows.map(pick))];
  expect(
    {
      tags: only((row) => row.tag),
      descriptionTags: only((row) => row.descriptionTag),
      descriptionChildren: only((row) => row.descriptionChildren),
      shortUrlIsLink: only((row) => row.shortUrlIsLink),
      longUrlIsLink: only((row) => row.longUrlIsLink),
    },
    `${why}: cada fila es <li>; la descripción es un h3 solo de texto (los signos < y & se ven como texto); las direcciones son texto, no enlaces (plan §5.5; CA-45)`,
  ).toEqual({ tags: ["LI"], descriptionTags: ["H3"], descriptionChildren: [0], shortUrlIsLink: [false], longUrlIsLink: [false] });
  const ids = read.rows.map((row) => row.shortUrlId);
  expect(
    new Set(ids).size === rows.length && ids.every((id) => !!id),
    `${why}: cada dirección corta tiene un id único (plan §5.5): ${JSON.stringify(ids)}`,
  ).toBe(true);
  expect(read.headings, `${why}: un solo h2 (el título) y un h3 por fila (F-005 §5.1)`).toEqual({ h2: [LIST_TITLE], h3: rows.length });
}

/** Estado 5 "Vacío" (CA-48): título, mensaje exacto dentro de una tarjeta; sin posición, sin filas y sin Pager. */
export async function expectEmptyListState(page: Page, why: string): Promise<void> {
  await expect(page.getByTestId("link-list-empty"), `${why}: se ve el mensaje de listado vacío (CA-48)`).toBeVisible();
  const read = await readList(page);
  expectSectionBasics(read, why);
  expect(read.counts, `${why}: solo el mensaje de vacío: sin lista, filas, posición, Pager, aviso ni "Cargando…" (plan §5.5)`).toEqual({
    ...noCounts,
    "link-list-empty": 1,
  });
  expect(read.emptyText, `${why}: mensaje exacto de CA-48 (plan §6)`).toBe(EMPTY_TEXT);
  expect(read.titleDescribedBy, `${why}: el título no se describe con una posición que no existe (plan §5.5)`).toBeNull();
  expect(read.focus, `${why}: el foco sigue en "Dirección larga" (F-005 estado 5)`).toBe("long-url-input");
}

/** Estado 7 "No se pudieron cargar, al abrir" (CA-57): aviso exacto con role="alert" en el lugar de la lista. */
export async function expectLoadErrorState(page: Page, why: string): Promise<void> {
  await expect(page.getByTestId("link-list-error-alert"), `${why}: se ve el aviso de falla (CA-57)`).toBeVisible();
  const read = await readList(page);
  expectSectionBasics(read, why);
  expect(read.counts, `${why}: solo el aviso: sin vacío, lista, filas, posición, Pager ni "Cargando…" (plan §5.5)`).toEqual({
    ...noCounts,
    "link-list-error-alert": 1,
  });
  expect(
    { text: read.errorText, role: read.errorRole, insideSection: read.errorInsideSection },
    `${why}: aviso exacto de CA-57 con role="alert", dentro de la sección (plan §5.5 y §6)`,
  ).toEqual({ text: LOAD_ERROR_TEXT, role: "alert", insideSection: true });
  expect(read.titleDescribedBy, `${why}: el título no se describe con una posición que no existe (plan §5.5)`).toBeNull();
  expect(read.focus, `${why}: el foco sigue en "Dirección larga" (F-005 estado 7)`).toBe("long-url-input");
}

/** "Cargando al abrir" (QP-1; plan §5.5): la tarjeta con "Cargando…"; sin filas, sin posición y sin Pager. */
export async function expectLoadingOnOpenState(page: Page, why: string): Promise<void> {
  await expect(page.getByTestId("link-list-loading"), `${why}: se ve "Cargando…" (QP-1)`).toBeVisible();
  const read = await readList(page);
  expectSectionBasics(read, why);
  expect(read.counts, `${why}: solo la tarjeta "Cargando…": sin lista, filas, posición, Pager, vacío ni aviso (plan §5.5)`).toEqual({
    ...noCounts,
    "link-list-loading": 1,
  });
  expect(read.loadingText, `${why}: texto exacto (plan §6)`).toBe(LOADING_TEXT);
  expect(read.titleDescribedBy, `${why}: el título no se describe con una posición que no existe (plan §5.5)`).toBeNull();
  expect(read.focus, `${why}: el foco sigue en "Dirección larga" (plan §5.4 punto 1)`).toBe("long-url-input");
}

// ---------------------------------------------------------------------------------------------------------------
// Escenarios
// ---------------------------------------------------------------------------------------------------------------

/** Tres enlaces de la maqueta (estado 1), guardados EN DESORDEN: ni el orden de guardado ni el alfabético dan el orden. */
export const MOCKUP_LINKS = [
  {
    description: HTML_DESCRIPTION,
    longUrl: "https://www.example.com/buscar?q=a%C3%B1o&orden=fecha",
    shortCode: "p0LwE4",
    createdAt: new Date("2026-12-11T15:00:00.000Z"),
    date: "11/12/2026",
  },
  {
    description: "Horarios de la biblioteca",
    longUrl: "https://biblioteca.example.org/sedes/norte/horarios",
    shortCode: "Zk81sN",
    createdAt: new Date("2026-12-10T15:00:00.000Z"),
    date: "10/12/2026",
  },
  {
    description: TWO_SPACES_DESCRIPTION,
    longUrl: "https://notas.example.com/l/mercado",
    shortCode: "T2yUcA",
    createdAt: new Date("2026-12-14T15:00:00.000Z"),
    date: "14/12/2026",
  },
];

/** Lleva la lista de 3 enlaces al estado 1 y devuelve el orden esperado (el más reciente primero). */
export async function seedMockupLinks(support: ListSupport): Promise<ExpectedRow[]> {
  const saved = await support.seed(MOCKUP_LINKS);
  return [saved[2], saved[0], saved[1]].map((link) => ({ link, date: MOCKUP_LINKS.find((m) => m.shortCode === link.shortCode)!.date }));
}

/**
 * LIST-1 (CA-45, base de TC-109): 3 enlaces, uno con signos de HTML y otro con dos espacios seguidos. Abre el panel con
 * las peticiones anotadas desde antes de abrir.
 */
export async function scenarioListOpens(page: Page, support: ListSupport): Promise<void> {
  const expected = await seedMockupLinks(support);
  await support.connect(page.context());
  const gets = trackListGets(page);
  await openPanel(page);
  await expectLinkListSettled(page);
  await expectListState(page, expected, position(1, 1), "estado 1");
  expectListGets(gets, "/api/links?page=1", "al abrir");
  expect((await readList(page)).focus, "estado 1: el foco sigue en Dirección larga (F-005 estado 1)").toBe("long-url-input");
  await expectOnlyTwoTextFields(page); // el listado no agrega ningún campo (plan §3 P-3)
}

/**
 * Abrir con lo que haya después de "?" tal cual (plan §5.4 punto 1): el servidor decide si el número vale. Sin nada
 * después de "?", se pide ?page=1.
 */
export async function scenarioListOpensAt(
  page: Page,
  support: ListSupport,
  address: string,
  expectedRequest: string,
  shownPage: { number: number; pages: number },
): Promise<void> {
  // 21 enlaces inventados (3 páginas), guardados del más antiguo al más reciente: "Enlace 21" es el de arriba.
  const base = new Date("2026-12-01T12:00:00.000Z").getTime();
  const saved = await support.seed(
    Array.from({ length: 21 }, (_, i) => ({
      description: `Enlace ${i + 1}`,
      createdAt: new Date(base + (i + 1) * 60_000),
    })),
  );
  const newestFirst = [...saved].reverse();
  const shown = newestFirst.slice((shownPage.number - 1) * 10, shownPage.number * 10);
  expect(shown.length, "preparación: la página del caso trae 10 enlaces").toBe(10);
  await support.connect(page.context());
  const gets = trackListGets(page);
  await signIn(page.context());
  await page.goto(address);
  await expect(page.getByTestId("shorten-form"), "el panel se abre").toBeVisible();
  await expectLinkListSettled(page);
  // El Pager llega en P-4 (plan §3): esta prueba no afirma ni su presencia ni su ausencia.
  await expectListState(
    page,
    shown.map((link) => ({ link, date: "01/12/2026" })),
    position(shownPage.number, shownPage.pages),
    `abrir ${address}`,
    { pager: "any" },
  );
  expectListGets(gets, expectedRequest, `abrir ${address}`);
  expect((await readList(page)).focus, "el foco sigue en Dirección larga, como al abrir (F-005 §5.2)").toBe("long-url-input");
}

/** TC-114 (CA-48) y su variante de CA-49: sin enlaces activos se ve el mensaje de vacío y el formulario sirve. */
export async function scenarioEmptyList(page: Page, support: ListSupport, inactive: number): Promise<void> {
  if (inactive > 0) {
    await support.seed(
      Array.from({ length: inactive }, (_, i) => ({
        description: `Inhabilitado ${i + 1}`,
        isActive: false,
        createdAt: new Date(Date.UTC(2026, 11, 14, 15, i, 0)),
      })),
    );
  }
  await support.connect(page.context());
  const gets = trackListGets(page);
  await openPanel(page);
  await expectLinkListSettled(page);
  await expectEmptyListState(page, inactive > 0 ? "todos inhabilitados" : "sin enlaces");
  expectListGets(gets, "/api/links?page=1", "al abrir");
  await expect(page.getByTestId("shorten-form"), "el formulario para acortar sigue disponible (CA-48)").toBeVisible();
  await expect(longUrlInput(page), "se puede escribir en Dirección larga (CA-48)").toBeEnabled();
  await expect(page.getByTestId("shorten-button"), "el botón Acortar sigue disponible (CA-48)").toBeVisible();
}

/** TC-117 (CA-50): la fecha es la del calendario de Bogotá, sin importar la zona del navegador (que fija la prueba). */
export async function scenarioDatesInBrowserZone(page: Page, support: ListSupport, zone: string): Promise<void> {
  const specs = [
    { description: "Cierre de 2026 (04:30 UTC)", createdAt: new Date("2027-01-01T04:30:00.000Z"), date: "31/12/2026" },
    { description: "Un segundo antes del cambio de día (04:59:59 UTC)", createdAt: new Date("2027-01-01T04:59:59.000Z"), date: "31/12/2026" },
    { description: "Justo en el cambio de día (05:00:00 UTC)", createdAt: new Date("2027-01-01T05:00:00.000Z"), date: "01/01/2027" },
  ];
  const saved = await support.seed([specs[1], specs[0], specs[2]]); // en desorden
  const expected = [saved[2], saved[0], saved[1]].map((link) => ({
    link,
    date: specs.find((spec) => spec.description === link.description)!.date,
  }));
  await support.connect(page.context());
  await openPanel(page);
  await expectLinkListSettled(page);
  expect(
    await page.evaluate(() => Intl.DateTimeFormat().resolvedOptions().timeZone),
    `preparación: el navegador está en la zona ${zone}`,
  ).toBe(zone);
  const read = await readList(page);
  expect(
    read.rows.map((row) => row.createdOn),
    `con el navegador en ${zone}, las fechas son las del calendario de Bogotá (CA-50, C-014)`,
  ).toEqual(expected.map((row) => createdOn(row.date)));
}

/** TC-131 al abrir (CA-57): la consulta falla (500 real o petición cortada) y el formulario sigue sirviendo. */
export async function scenarioOpenFails(page: Page, support: ListSupport, mode: FailMode): Promise<void> {
  await support.seed([{ description: "Un enlace que no debe verse" }]);
  const controls = await support.connect(page.context());
  controls.fail(mode);
  const gets = trackListGets(page);
  await openPanel(page);
  await expectLoadErrorState(page, mode === "server" ? "500 del servidor" : "petición cortada");
  expectListGets(gets, "/api/links?page=1", "al abrir");
  expect(
    await page.evaluate(() => (document.body.textContent ?? "").includes("Un enlace que no debe verse")),
    "con la consulta en falla no se ve ningún enlace",
  ).toBe(false);
  // Estilo del aviso (maqueta: Alert danger): borde de 1 px con el izquierdo de 4 px, fondo y texto de peligro.
  await page.emulateMedia({ colorScheme: "light" });
  const read = await page.evaluate(() => {
    const cs = getComputedStyle(document.querySelector('[data-testid="link-list-error-alert"]')!);
    return {
      width: [cs.borderTopWidth, cs.borderRightWidth, cs.borderBottomWidth, cs.borderLeftWidth],
      style: [cs.borderTopStyle, cs.borderRightStyle, cs.borderBottomStyle, cs.borderLeftStyle],
      color: [cs.borderTopColor, cs.borderRightColor, cs.borderBottomColor, cs.borderLeftColor],
      background: cs.backgroundColor,
      text: cs.color,
    };
  });
  expect(read, "Alert danger (maqueta): borde 1 px con el izquierdo de 4 px, color-danger-border, fondo danger-surface, texto danger").toEqual({
    width: ["1px", "1px", "1px", "4px"],
    style: ["solid", "solid", "solid", "solid"],
    color: [DANGER_BORDER, DANGER_BORDER, DANGER_BORDER, DANGER_BORDER],
    background: DANGER_SURFACE,
    text: DANGER,
  });
  // CA-57: se puede acortar un enlace con el formulario (el servidor real de creación, sobre la base en memoria).
  const { body } = await createViaForm(page, { longUrl: withRun("https://ejemplo.com/tras-la-falla"), description: "Acortado con el listado en falla" });
  await expectSuccessState(page, body);
}

/** LIST-4 (CA-56): el listado responde 401 al abrir: se ve la pantalla de entrada, sin mensaje y sin enlaces. */
export async function scenarioListUnauthorized(page: Page, support: ListSupport): Promise<void> {
  await support.seed([{ description: "Un enlace que no debe verse" }]);
  const controls = await support.connect(page.context(), { registerSession: false });
  const gets = trackListGets(page);
  await signIn(page.context());
  await page.goto("/admin");
  await page.waitForURL((url) => url.pathname === "/login", { timeout: 15_000 });
  await expectLoginContent(page);
  expectListGets(gets, "/api/links?page=1", "al abrir");
  expect(controls.gets.length, "el listado se pidió y la ruta lo atendió").toBeGreaterThanOrEqual(1);
  const read = await page.evaluate(() => ({
    roleAlert: document.querySelectorAll('[role="alert"]').length,
    list: document.querySelectorAll('[data-testid="link-list-section"], [data-testid="link-list-error-alert"]').length,
    leaked: (document.body.textContent ?? "").includes("Un enlace que no debe verse"),
  }));
  expect(read, "pantalla de entrada sin mensaje de falla, sin listado y sin datos de enlaces (CA-56, plan §5.4 punto 2)").toEqual({
    roleAlert: 0,
    list: 0,
    leaked: false,
  });
}

/** QP-1 (plan §5.4 punto 1): mientras llega la respuesta se ve "Cargando…"; el formulario sirve; luego llegan las filas. */
export async function scenarioLoadingOnOpen(page: Page, support: ListSupport): Promise<void> {
  const expected = await seedMockupLinks(support);
  const controls = await support.connect(page.context());
  const held = controls.hold();
  await openPanel(page);
  await expectLoadingOnOpenState(page, "con la respuesta retenida");
  await longUrlInput(page).fill("https://ejemplo.com/escribo-mientras-carga");
  await expect(longUrlInput(page), "el formulario sirve mientras carga el listado (QP-1)").toHaveValue("https://ejemplo.com/escribo-mientras-carga");
  held.release();
  await expectLinkListSettled(page);
  await expectListState(page, expected, position(1, 1), "tras la respuesta");
  await expect(longUrlInput(page), "lo escrito sigue en su campo cuando llegan los enlaces").toHaveValue("https://ejemplo.com/escribo-mientras-carga");
}

// ---------------------------------------------------------------------------------------------------------------
// LIST-2: texto largo sin espacios (D-029, estado 11)
// ---------------------------------------------------------------------------------------------------------------

/** 150 y 2048 caracteres exactos, sin espacios (A-003, A-009), armados con el largo calculado y con guarda (L-035). */
export const LONG_DESCRIPTION = "Descripcionsinespacios".repeat(7).slice(0, 150);
export const LONG_ADDRESS = ("https://example.com/" + "informeanualdeactividades".repeat(90)).slice(0, 2048);
if (
  LONG_DESCRIPTION.length !== 150 ||
  LONG_ADDRESS.length !== 2048 ||
  /\s/.test(LONG_DESCRIPTION) ||
  /\s/.test(LONG_ADDRESS)
) {
  throw new Error("Datos de borde mal armados: la descripción debe tener 150 caracteres y la dirección 2048, sin espacios.");
}

/** Los dos enlaces del estado 11 de la maqueta: el de texto largo (el más reciente) y uno normal. */
export const LONG_TEXT_LINKS: SeedSpec[] = [
  { description: LONG_DESCRIPTION, longUrl: LONG_ADDRESS, shortCode: "M2cRtZ", createdAt: new Date("2026-12-12T15:00:00.000Z") },
  { description: "Horarios de la biblioteca", longUrl: "https://biblioteca.example.org/sedes/norte/horarios", createdAt: new Date("2026-12-10T15:00:00.000Z") },
];

/**
 * El panel de las capturas de otros estados (F-001 a F-004) y de las E2E de otras features: con los 3 enlaces
 * inventados de la maqueta y la ruta conectada, para que nunca se vean los enlaces reales de la base `dev` (plan §5.9).
 */
export async function connectPanelWithInventedLinks(page: Page, support: ListSupport): Promise<void> {
  await support.reset();
  await seedMockupLinks(support);
  await support.connect(page.context());
}

/**
 * LIST-2 (estado 11; L-054): a un ancho dado, la página no se ensancha y cada texto largo queda DENTRO de su fila y de
 * su tarjeta, completo y en varias líneas.
 */
export async function scenarioLongText(page: Page, support: ListSupport, width: number): Promise<void> {
  await page.setViewportSize({ width, height: width < 640 ? 568 : 768 });
  const [longest] = await support.seed(LONG_TEXT_LINKS);
  await support.connect(page.context());
  await openPanel(page);
  await expectLinkListSettled(page);
  await expect.poll(async () => (await readList(page)).counts["link-row"], { message: "se ven las 2 filas" }).toBe(2);
  const m = await page.evaluate(() => {
    const q = (root: Element, id: string) => root.querySelector(`[data-testid="${id}"]`) as HTMLElement;
    const root = document.documentElement;
    const list = document.querySelector('[data-testid="link-list"]') as HTMLElement;
    const row = document.querySelector('[data-testid="link-row"]') as HTMLElement;
    const box = (el: HTMLElement) => {
      const range = document.createRange();
      range.selectNodeContents(el);
      const rects = Array.from(range.getClientRects());
      const cs = getComputedStyle(el);
      return {
        textLeft: Math.min(...rects.map((rect) => rect.left)),
        textRight: Math.max(...rects.map((rect) => rect.right)),
        scrollWidth: el.scrollWidth,
        clientWidth: el.clientWidth,
        height: el.getBoundingClientRect().height,
        lineHeight: Number.isNaN(Number.parseFloat(cs.lineHeight)) ? Number.parseFloat(cs.fontSize) * 1.2 : Number.parseFloat(cs.lineHeight),
        text: el.textContent ?? "",
      };
    };
    const l = list.getBoundingClientRect();
    const r = row.getBoundingClientRect();
    return {
      scrollWidth: root.scrollWidth,
      clientWidth: root.clientWidth,
      list: { left: l.left, right: l.right, width: l.width },
      row: { left: r.left, right: r.right },
      description: box(q(row, "link-description")),
      shortUrl: box(q(row, "link-short-url")),
      longUrl: box(q(row, "link-long-url")),
    };
  });
  const info = JSON.stringify({ width, list: m.list, row: m.row, scroll: [m.scrollWidth, m.clientWidth] });
  expect(m.scrollWidth, `la página no se ensancha a ${width} px: ${info}`).toBeLessThanOrEqual(m.clientWidth);
  expect(m.list.left, `la tarjeta empieza dentro de la ventana: ${info}`).toBeGreaterThanOrEqual(0);
  expect(m.list.right, `la tarjeta termina dentro de la ventana: ${info}`).toBeLessThanOrEqual(m.clientWidth + 0.5);
  if (width >= 640) {
    expect(m.list.width, `la columna no pasa de 640 px: ${info}`).toBeLessThanOrEqual(640.5);
  }
  expect(
    { description: m.description.text, shortUrl: m.shortUrl.text, longUrl: m.longUrl.text },
    "los tres textos de la fila, completos y tal como se guardaron (estado 11)",
  ).toEqual({ description: longest.description, shortUrl: `${new URL(page.url()).origin}/${longest.shortCode}`, longUrl: longest.longUrl });
  for (const [name, b] of [
    ["descripción", m.description],
    ["dirección corta", m.shortUrl],
    ["dirección larga", m.longUrl],
  ] as const) {
    expect(b.textLeft, `el texto de la ${name} no sale por la izquierda de su fila a ${width} px: ${info}`).toBeGreaterThanOrEqual(m.row.left - 0.5);
    expect(b.textRight, `el texto de la ${name} no sale por la derecha de su fila a ${width} px: ${info}`).toBeLessThanOrEqual(m.row.right + 0.5);
    expect(b.scrollWidth, `el texto de la ${name} no se corta (scrollWidth) a ${width} px: ${info}`).toBeLessThanOrEqual(b.clientWidth + 0.5);
  }
  expect(m.row.right, `la fila termina dentro de su tarjeta: ${info}`).toBeLessThanOrEqual(m.list.right + 0.5);
  expect(m.description.height, `la descripción de 150 caracteres sin espacios ocupa varias líneas a ${width} px: ${info}`).toBeGreaterThanOrEqual(
    2 * m.description.lineHeight - 1,
  );
  expect(m.longUrl.height, `la dirección de 2048 caracteres ocupa muchas líneas a ${width} px (unas 28 o más): ${info}`).toBeGreaterThanOrEqual(
    10 * m.longUrl.lineHeight,
  );
}

// ---------------------------------------------------------------------------------------------------------------
// Aspecto (maqueta aprobada, bloque "NUEVO VS-003"; valores de design-system.md)
// ---------------------------------------------------------------------------------------------------------------

type Scheme = "light" | "dark";

/** Lo que dibuja cada regla del bloque NUEVO VS-003 que ya existe en P-3, leído en una sola vez por regla (L-090). */
async function readAppearance(page: Page) {
  return page.evaluate(() => {
    const q = (id: string) => document.querySelector(`[data-testid="${id}"]`) as HTMLElement;
    const sides = (cs: CSSStyleDeclaration, prop: "padding" | "margin") =>
      ["Top", "Right", "Bottom", "Left"].map((side) => cs.getPropertyValue(`${prop}-${side.toLowerCase()}`));
    const borders = (cs: CSSStyleDeclaration) => ({
      width: [cs.borderTopWidth, cs.borderRightWidth, cs.borderBottomWidth, cs.borderLeftWidth],
      style: [cs.borderTopStyle, cs.borderRightStyle, cs.borderBottomStyle, cs.borderLeftStyle],
      color: [cs.borderTopColor, cs.borderRightColor, cs.borderBottomColor, cs.borderLeftColor],
    });
    const section = q("link-list-section");
    const title = q("link-list-title");
    const head = section.querySelector(".link-list-head") as HTMLElement | null;
    if (!head) throw new Error("Falta el elemento con la clase .link-list-head dentro de la sección (plan VS-003 §3 P-3, maqueta).");
    const position = q("page-position");
    const list = q("link-list");
    const rows = Array.from(document.querySelectorAll('[data-testid="link-row"]')) as HTMLElement[];
    const first = rows[0];
    const second = rows[1];
    const sc = getComputedStyle(section);
    const hc = getComputedStyle(head);
    const tc = getComputedStyle(title);
    const pc = getComputedStyle(position);
    const lc = getComputedStyle(list);
    const rc = getComputedStyle(first);
    const r2 = getComputedStyle(second);
    const dc = getComputedStyle(first.querySelector('[data-testid="link-description"]')!);
    const mc = getComputedStyle(first.querySelector('[data-testid="link-short-url"]')!);
    const gc = getComputedStyle(first.querySelector('[data-testid="link-long-url"]')!);
    const ec = getComputedStyle(first.querySelector('[data-testid="link-created-on"]')!);
    return {
      section: { display: sc.display, rowGap: sc.rowGap, marginTop: sc.marginTop },
      head: { display: hc.display, flexWrap: hc.flexWrap, alignItems: hc.alignItems, justifyContent: hc.justifyContent, columnGap: hc.columnGap },
      title: { margin: sides(tc, "margin"), fontSize: tc.fontSize, fontWeight: tc.fontWeight, borderRadius: tc.borderTopLeftRadius },
      position: { margin: sides(pc, "margin"), fontSize: pc.fontSize, color: pc.color },
      list: {
        listStyleType: lc.listStyleType,
        margin: sides(lc, "margin"),
        padding: sides(lc, "padding"),
        display: lc.display,
        background: lc.backgroundColor,
        radius: lc.borderTopLeftRadius,
        ...borders(lc),
      },
      row: { display: rc.display, rowGap: rc.rowGap, padding: sides(rc, "padding"), firstBorderTop: rc.borderTopWidth, secondBorderTop: [r2.borderTopWidth, r2.borderTopStyle, r2.borderTopColor] },
      description: { margin: sides(dc, "margin"), fontSize: dc.fontSize, fontWeight: dc.fontWeight, whiteSpace: dc.whiteSpace, overflowWrap: dc.overflowWrap, color: dc.color },
      shortUrl: { margin: sides(mc, "margin"), family: mc.fontFamily.split(",")[0].trim().replace(/["']/g, ""), fontSize: mc.fontSize, fontWeight: mc.fontWeight, overflowWrap: mc.overflowWrap, color: mc.color },
      longUrl: { margin: sides(gc, "margin"), fontSize: gc.fontSize, overflowWrap: gc.overflowWrap, color: gc.color },
      createdOn: { margin: sides(ec, "margin"), fontSize: ec.fontSize, color: ec.color },
    };
  });
}

/**
 * Cada regla del bloque NUEVO VS-003 tiene su lectura (los valores fijos se leen juntos y se comparan una vez) a un
 * ancho y en un modo. Con la lista de 3 enlaces del estado 1.
 */
export async function scenarioAppearance(page: Page, support: ListSupport, width: number, scheme: Scheme): Promise<void> {
  await page.setViewportSize({ width, height: width < 640 ? 568 : 768 });
  await page.emulateMedia({ colorScheme: scheme });
  await seedMockupLinks(support);
  await support.connect(page.context());
  await openPanel(page);
  await expectLinkListSettled(page);
  await expect.poll(async () => (await readList(page)).counts["link-row"], { message: "se ven las 3 filas" }).toBe(3);
  const read = await readAppearance(page);
  const dark = scheme === "dark";
  const text = dark ? TEXT_DARK : TEXT;
  const muted = dark ? MUTED_DARK : MUTED;
  const surface = dark ? SURFACE_DARK : SURFACE;
  const border = dark ? BORDER_DARK : BORDER;
  const zero = ["0px", "0px", "0px", "0px"];
  const phone = width < 640;
  const why = (rule: string) => `${rule} a ${width} px en modo ${scheme} (maqueta, bloque "NUEVO VS-003")`;
  expect(read.section, why(".link-section: grid, gap space-3 = 12 px, margen superior space-5 = 24 px")).toEqual({
    display: "grid",
    rowGap: "12px",
    marginTop: "24px",
  });
  expect(read.head, why(".link-list-head: flex con salto de línea, baseline, space-between, columna de 16 px")).toEqual({
    display: "flex",
    flexWrap: "wrap",
    alignItems: "baseline",
    justifyContent: "space-between",
    columnGap: "16px",
  });
  expect(read.title, why(".section-title: sin margen, text-lg 18 px, seminegrita, esquinas radius-sm 4 px")).toEqual({
    margin: zero,
    fontSize: "18px",
    fontWeight: "600",
    borderRadius: "4px",
  });
  expect(read.position, why(".page-position: sin margen, text-sm 14 px, color text-muted")).toEqual({
    margin: zero,
    fontSize: "14px",
    color: muted,
  });
  const pad = phone ? "16px" : "24px";
  expect(read.list, why(".link-list: tarjeta (surface, borde de 1 px, radius-lg 8 px), sin viñetas ni margen, relleno lateral space-5 = 24 px (space-4 = 16 px en celular)")).toEqual({
    listStyleType: "none",
    margin: zero,
    padding: ["0px", pad, "0px", pad],
    display: "block",
    background: surface,
    radius: "8px",
    width: ["1px", "1px", "1px", "1px"],
    style: ["solid", "solid", "solid", "solid"],
    color: [border, border, border, border],
  });
  expect(read.row, why(".link-row: grid con gap space-1 = 4 px, relleno vertical space-4 = 16 px; solo desde la segunda fila lleva borde superior de 1 px")).toEqual({
    display: "grid",
    rowGap: "4px",
    padding: ["16px", "0px", "16px", "0px"],
    firstBorderTop: "0px",
    secondBorderTop: ["1px", "solid", border],
  });
  expect(read.description, why(".link-description: sin margen, text-base 16 px, seminegrita, pre-wrap, corta en cualquier carácter, color text")).toEqual({
    margin: zero,
    fontSize: "16px",
    fontWeight: "600",
    whiteSpace: "pre-wrap",
    overflowWrap: "anywhere",
    color: text,
  });
  expect(read.shortUrl, why(".link-short-url: sin margen, letra mono (Cascadia Mono), 16 px, seminegrita, corta en cualquier carácter")).toEqual({
    margin: zero,
    family: "Cascadia Mono",
    fontSize: "16px",
    fontWeight: "600",
    overflowWrap: "anywhere",
    color: text,
  });
  expect(read.longUrl, why(".link-long-url: sin margen, text-sm 14 px, text-muted, corta en cualquier carácter")).toEqual({
    margin: zero,
    fontSize: "14px",
    overflowWrap: "anywhere",
    color: muted,
  });
  expect(read.createdOn, why(".link-date: sin margen, text-sm 14 px, text-muted")).toEqual({ margin: zero, fontSize: "14px", color: muted });
}

/** El estado 5 usa la misma tarjeta y la misma letra que "Cargando al abrir" (plan §5.5, "Aspecto"). */
export async function readTextAndCard(page: Page, testId: string) {
  return page.evaluate((id) => {
    const el = document.querySelector(`[data-testid="${id}"]`) as HTMLElement;
    // El elemento que tiene el texto: el más profundo cuyo contenido sea el texto completo.
    let textEl: HTMLElement = el;
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    const node = walker.nextNode();
    if (node?.parentElement && el.contains(node.parentElement)) textEl = node.parentElement;
    // La tarjeta: el antecesor más cercano (o el propio elemento) que tiene borde.
    let card: HTMLElement | null = el;
    while (card && Number.parseFloat(getComputedStyle(card).borderTopWidth) === 0) card = card.parentElement;
    const tc = getComputedStyle(textEl);
    const cc = card ? getComputedStyle(card) : null;
    return {
      text: { family: tc.fontFamily, size: tc.fontSize, weight: tc.fontWeight, lineHeight: tc.lineHeight, color: tc.color, margin: tc.margin },
      card: cc
        ? {
            background: cc.backgroundColor,
            border: [cc.borderTopWidth, cc.borderTopStyle, cc.borderTopColor],
            radius: cc.borderTopLeftRadius,
            padding: [cc.paddingTop, cc.paddingRight, cc.paddingBottom, cc.paddingLeft],
          }
        : null,
    };
  }, testId);
}

export async function scenarioLoadingLooksLikeEmpty(page: Page, support: ListSupport): Promise<void> {
  await page.emulateMedia({ colorScheme: "light" });
  const controls = await support.connect(page.context());
  const held = controls.hold();
  await openPanel(page);
  await expectLoadingOnOpenState(page, "con la respuesta retenida");
  const loading = await readTextAndCard(page, "link-list-loading");
  held.release();
  await expectLinkListSettled(page);
  await expectEmptyListState(page, "sin enlaces");
  const empty = await readTextAndCard(page, "link-list-empty");
  expect(loading.card, "la tarjeta existe (borde)").not.toBeNull();
  expect(
    loading,
    '"Cargando al abrir" usa la misma tarjeta y la misma letra que el mensaje de vacío (plan §5.5, "Aspecto")',
  ).toEqual(empty);
  expect(
    { color: empty.text.color, size: empty.text.size, margin: empty.text.margin, background: empty.card?.background },
    ".link-list-empty: sin margen, color text-muted, letra text-base y tarjeta surface (maqueta)",
  ).toEqual({ color: MUTED, size: "16px", margin: "0px", background: SURFACE });
}
