// Casos de prueba de "Sin direcciones repetidas" contra createLinkHandler (VS-001, lote 7, paso P-8).
// Los corre duplicates.test.ts con la función real. Están en un módulo aparte para correrlos también contra una
// referencia y contra daños a propósito (autorrevisión del tester, punto 9), sin repetirlos.
// Cada caso empieza con la tabla links vacía (createTestDb, compartida por archivo).
// Contrato: plan VS-001 §3 P-8, §5.1.2 (normalizeLongUrl), §5.3 (tabla links) y §5.4 (POST /api/links, fila 409);
// F-001 §4 (C-002, C-015), §6 (CA-9, CA-10, CA-15) y §7 (TC-024 a TC-034, TC-049, TC-050).
// "Sigue 1 enlace con esa dirección": después de cada intento repetido, la tabla es exactamente la de antes
// (mismas filas, mismos valores). "Distinta": se crea un enlace nuevo, con otro código, y el primero no cambia.
// Fuera de este archivo: la pantalla del aviso (shorten.spec.ts) y la redirección (open-link.test.ts).
import { expect } from "vitest";
import {
  ADMIN_KEY,
  ADMIN_USER,
  CR,
  type Case,
  type CreateLinkHandler,
  FIXED_NOW,
  LF,
  ORIGIN,
  SHORT_CODE_RE,
  TAB,
  type TestDb,
  basicAuth,
  call,
  expectRejection,
  expectUnauthorized,
  expectValidation,
  postRequest,
  readLinks,
  withDb,
} from "./create-link-support";

export type DuplicatesFns = { createLinkHandler: CreateLinkHandler };

type RequestOptions = Parameters<typeof postRequest>[1];

function post(fns: DuplicatesFns, db: TestDb, body: unknown, options: RequestOptions = {}) {
  return call(
    fns.createLinkHandler(postRequest(body, options), {
      db,
      adminUser: ADMIN_USER,
      adminKey: ADMIN_KEY,
      now: () => FIXED_NOW,
    }),
  );
}

/** Las filas de links ordenadas por id (la consulta sin ORDER BY no garantiza el orden). */
async function sortedLinks(db: TestDb) {
  return (await readLinks(db)).sort((a, b) => a.id - b.id);
}

/** Guarda la primera dirección y comprueba lo guardado: longUrl tal cual (sin lo del borde) y su normalizedUrl. */
async function seed(
  fns: DuplicatesFns,
  db: TestDb,
  saved: { longUrl: string; storedLongUrl?: string; normalizedUrl: string },
) {
  const first = await post(fns, db, { longUrl: saved.longUrl, description: "Guardada" });
  expect(first.status, "preparación: la primera dirección se guarda, 201 (plan §5.4)").toBe(201);
  const rows = await sortedLinks(db);
  expect(rows.length, "preparación: 1 enlace guardado").toBe(1);
  expect(rows[0].longUrl, "longUrl se guarda como se escribió, sin lo quitado al inicio y al final (C-015, plan §5.3)").toBe(
    saved.storedLongUrl ?? saved.longUrl,
  );
  expect(rows[0].normalizedUrl, "normalizedUrl = normalizeLongUrl(longUrl) (plan §3 P-8, §5.1.2)").toBe(
    saved.normalizedUrl,
  );
  return rows;
}

/** 409 exacto (plan §5.4): DUPLICATE_LONG_URL, JSON, no-store y sin pedir usuario ni clave. */
export function expectDuplicate(result: Awaited<ReturnType<typeof call>>): void {
  expectRejection(result, 409, { error: "DUPLICATE_LONG_URL" });
  expect(result.headers.get("www-authenticate"), "el 409 no pide usuario ni clave").toBeNull();
}

/**
 * Repetida (CA-9): con `saved` guardada, acortar `attempt` responde 409 exacto y la tabla queda igual que antes
 * (sigue 1 enlace con esa dirección; no se guardó nada).
 */
function duplicate(
  name: string,
  saved: { longUrl: string; storedLongUrl?: string; normalizedUrl: string },
  attempt: string,
): Case<DuplicatesFns> {
  return {
    name,
    run: (fns) =>
      withDb(async (db) => {
        const before = await seed(fns, db, saved);
        const result = await post(fns, db, { longUrl: attempt, description: "Otra descripcion" });
        expectDuplicate(result);
        expect(await sortedLinks(db), "sigue 1 enlace con esa dirección, sin cambios: no se guardó nada (CA-9, plan §5.4)").toStrictEqual(
          before,
        );
      }),
  };
}

/**
 * Distinta (CA-10): con `saved` guardada, acortar `attempt` crea un enlace nuevo (201) con otro código; el primero
 * no cambia y quedan 2 enlaces. El nuevo guarda su dirección tal cual y su normalizedUrl según §5.1.2.
 */
function distinct(
  name: string,
  saved: { longUrl: string; normalizedUrl: string },
  attempt: { longUrl: string; normalizedUrl: string },
): Case<DuplicatesFns> {
  return {
    name,
    run: (fns) =>
      withDb(async (db) => {
        const before = await seed(fns, db, saved);
        const result = await post(fns, db, { longUrl: attempt.longUrl, description: "Distinta" });
        expect(result.status, "código HTTP 201: dirección distinta tras normalizar, enlace nuevo (CA-10, plan §5.4)").toBe(201);
        const rows = await sortedLinks(db);
        expect(rows.length, "quedan 2 enlaces: el guardado y el nuevo (CA-10)").toBe(2);
        expect(rows[0], "el enlace guardado no cambia").toStrictEqual(before[0]);
        const created = rows[1];
        expect(created.shortCode, "código nuevo de 6 caracteres de a-z, A-Z, 0-9 (A-001, A-002)").toMatch(SHORT_CODE_RE);
        expect(created.shortCode, "el enlace nuevo tiene otro código (CA-10)").not.toBe(before[0].shortCode);
        expect(created.longUrl, "longUrl del nuevo, como se escribió (C-015)").toBe(attempt.longUrl);
        expect(created.normalizedUrl, "normalizedUrl del nuevo según §5.1.2 (plan §3 P-8)").toBe(attempt.normalizedUrl);
        expect(JSON.parse(result.text), "cuerpo exacto del 201 (plan §5.4)").toStrictEqual({
          shortCode: created.shortCode,
          shortUrl: `${ORIGIN}/${created.shortCode}`,
          longUrl: attempt.longUrl,
          description: "Distinta",
        });
      }),
  };
}

const A = "https://ejemplo.com/a";

export const duplicatesCases: Case<DuplicatesFns>[] = [
  // ---- Repetidas (CA-9): aviso y sigue 1 enlace ----
  duplicate("TC-024 — con https://ejemplo.com/a guardada, acortar otra vez https://ejemplo.com/a: 409 DUPLICATE_LONG_URL y sigue 1 enlace", { longUrl: A, normalizedUrl: A }, A),
  duplicate("TC-025 — con https://ejemplo.com/a guardada, acortar HTTPS://EJEMPLO.COM/a: 409 y sigue 1 enlace", { longUrl: A, normalizedUrl: A }, "HTTPS://EJEMPLO.COM/a"),
  duplicate("TC-025 — variante: solo el esquema en mayúsculas (HTTPS://ejemplo.com/a): 409 y sigue 1 enlace", { longUrl: A, normalizedUrl: A }, "HTTPS://ejemplo.com/a"),
  duplicate("TC-025 — variante: solo el dominio con mayúsculas (https://Ejemplo.COM/a): 409 y sigue 1 enlace", { longUrl: A, normalizedUrl: A }, "https://Ejemplo.COM/a"),
  duplicate(
    "TC-025 — orden inverso: con HTTPS://EJEMPLO.COM/a guardada (longUrl tal cual, normalizedUrl https://ejemplo.com/a), acortar https://ejemplo.com/a: 409",
    { longUrl: "HTTPS://EJEMPLO.COM/a", normalizedUrl: A },
    A,
  ),
  duplicate("TC-026 — con https://ejemplo.com/a guardada, acortar https://ejemplo.com/a/ (barra final): 409 y sigue 1 enlace", { longUrl: A, normalizedUrl: A }, "https://ejemplo.com/a/"),
  duplicate(
    "TC-026 — orden inverso: con https://ejemplo.com/a/ guardada (normalizedUrl sin la barra), acortar https://ejemplo.com/a: 409",
    { longUrl: "https://ejemplo.com/a/", normalizedUrl: A },
    A,
  ),
  duplicate("TC-027 — con https://ejemplo.com/a guardada, acortar ' https://ejemplo.com/a ' (un espacio a cada lado): 409 y sigue 1 enlace", { longUrl: A, normalizedUrl: A }, ` ${A} `),
  duplicate(
    "TC-027 — orden inverso: con ' https://ejemplo.com/a ' guardada (se guarda sin los espacios), acortar https://ejemplo.com/a: 409",
    { longUrl: ` ${A} `, storedLongUrl: A, normalizedUrl: A },
    A,
  ),
  duplicate("TC-028 — con https://ejemplo.com guardada, acortar https://ejemplo.com/: 409 y sigue 1 enlace", { longUrl: "https://ejemplo.com", normalizedUrl: "https://ejemplo.com" }, "https://ejemplo.com/"),
  duplicate(
    "TC-028 — orden inverso: con https://ejemplo.com/ guardada (normalizedUrl https://ejemplo.com), acortar https://ejemplo.com: 409",
    { longUrl: "https://ejemplo.com/", normalizedUrl: "https://ejemplo.com" },
    "https://ejemplo.com",
  ),
  duplicate(
    "TC-049 — con https://ejemplo.com/a guardada, acortar https://ejemplo.com/a con un tabulador al inicio y un salto de línea al final: 409 y sigue 1 enlace",
    { longUrl: A, normalizedUrl: A },
    `${TAB}${A}${LF}`,
  ),
  duplicate(
    "TC-049 — variante: espacio, tabulador, retorno de carro y salto de línea al borde: 409 y sigue 1 enlace",
    { longUrl: A, normalizedUrl: A },
    ` ${TAB}${A}${CR}${LF} `,
  ),
  duplicate(
    "TC-050 — con https://ejemplo.com/a?x=1 guardada, acortar https://ejemplo.com/a/?x=1 (barra antes de los parámetros): 409 y sigue 1 enlace",
    { longUrl: "https://ejemplo.com/a?x=1", normalizedUrl: "https://ejemplo.com/a?x=1" },
    "https://ejemplo.com/a/?x=1",
  ),
  duplicate(
    "TC-050 — orden inverso: con https://ejemplo.com/a/?x=1 guardada (normalizedUrl https://ejemplo.com/a?x=1), acortar https://ejemplo.com/a?x=1: 409",
    { longUrl: "https://ejemplo.com/a/?x=1", normalizedUrl: "https://ejemplo.com/a?x=1" },
    "https://ejemplo.com/a?x=1",
  ),
  duplicate(
    "TC-050 — variante de §5.1.2: barra antes del fragmento (https://ejemplo.com/a/#uno = https://ejemplo.com/a#uno): 409",
    { longUrl: "https://ejemplo.com/a#uno", normalizedUrl: "https://ejemplo.com/a#uno" },
    "https://ejemplo.com/a/#uno",
  ),
  duplicate(
    "TC-050 — variante de §5.1.2: raíz con parámetros (https://ejemplo.com/?x=1 = https://ejemplo.com?x=1): 409",
    { longUrl: "https://ejemplo.com?x=1", normalizedUrl: "https://ejemplo.com?x=1" },
    "https://ejemplo.com/?x=1",
  ),
  duplicate(
    "TC-025 a TC-027 — todo junto: ' HTTPS://EJEMPLO.COM/a/ ' (espacios, mayúsculas y barra final) es la misma que https://ejemplo.com/a: 409",
    { longUrl: A, normalizedUrl: A },
    " HTTPS://EJEMPLO.COM/a/ ",
  ),

  // ---- Distintas (CA-10): enlace nuevo con otro código ----
  distinct("TC-029 — con https://ejemplo.com/a guardada, acortar http://ejemplo.com/a: enlace nuevo con otro código", { longUrl: A, normalizedUrl: A }, { longUrl: "http://ejemplo.com/a", normalizedUrl: "http://ejemplo.com/a" }),
  distinct("TC-030 — con https://ejemplo.com/a guardada, acortar https://www.ejemplo.com/a: enlace nuevo con otro código", { longUrl: A, normalizedUrl: A }, { longUrl: "https://www.ejemplo.com/a", normalizedUrl: "https://www.ejemplo.com/a" }),
  distinct(
    "TC-030 — variante: HTTPS://WWW.EJEMPLO.COM/a se normaliza a https://www.ejemplo.com/a y sigue siendo distinta: enlace nuevo",
    { longUrl: A, normalizedUrl: A },
    { longUrl: "HTTPS://WWW.EJEMPLO.COM/a", normalizedUrl: "https://www.ejemplo.com/a" },
  ),
  distinct("TC-031 — con https://ejemplo.com/a guardada, acortar https://ejemplo.com/A (mayúscula en la ruta): enlace nuevo", { longUrl: A, normalizedUrl: A }, { longUrl: "https://ejemplo.com/A", normalizedUrl: "https://ejemplo.com/A" }),
  distinct(
    "TC-031 — variante: HTTPS://EJEMPLO.COM/A (la ruta conserva su mayúscula; normalizedUrl https://ejemplo.com/A): enlace nuevo",
    { longUrl: A, normalizedUrl: A },
    { longUrl: "HTTPS://EJEMPLO.COM/A", normalizedUrl: "https://ejemplo.com/A" },
  ),
  distinct(
    "TC-032 — con https://ejemplo.com/a?x=1 guardada, acortar https://ejemplo.com/a?x=2: enlace nuevo",
    { longUrl: "https://ejemplo.com/a?x=1", normalizedUrl: "https://ejemplo.com/a?x=1" },
    { longUrl: "https://ejemplo.com/a?x=2", normalizedUrl: "https://ejemplo.com/a?x=2" },
  ),
  distinct(
    "TC-032 — variante: parámetro con otra mayúscula (?X=1 frente a ?x=1): enlace nuevo",
    { longUrl: "https://ejemplo.com/a?x=1", normalizedUrl: "https://ejemplo.com/a?x=1" },
    { longUrl: "https://ejemplo.com/a?X=1", normalizedUrl: "https://ejemplo.com/a?X=1" },
  ),
  distinct(
    "TC-033 — con https://ejemplo.com/a#uno guardada, acortar https://ejemplo.com/a#dos: enlace nuevo",
    { longUrl: "https://ejemplo.com/a#uno", normalizedUrl: "https://ejemplo.com/a#uno" },
    { longUrl: "https://ejemplo.com/a#dos", normalizedUrl: "https://ejemplo.com/a#dos" },
  ),
  distinct(
    "TC-033 — variante: con https://ejemplo.com/a guardada, acortar https://ejemplo.com/a#uno (con fragmento): enlace nuevo",
    { longUrl: A, normalizedUrl: A },
    { longUrl: "https://ejemplo.com/a#uno", normalizedUrl: "https://ejemplo.com/a#uno" },
  ),

  // ---- Simultáneas (CA-15) ----
  {
    name: "TC-034 — dos peticiones simultáneas de https://ejemplo.com/doble: queda exactamente 1 enlace; una responde 201 y la otra 409 exacto",
    run: (fns) =>
      withDb(async (db) => {
        const url = "https://ejemplo.com/doble";
        const results = await Promise.all([
          post(fns, db, { longUrl: url, description: "Primera" }),
          post(fns, db, { longUrl: url, description: "Segunda" }),
        ]);
        const rows = await sortedLinks(db);
        expect(rows.map((r) => r.longUrl), "queda exactamente 1 enlace con esa dirección (CA-15)").toStrictEqual([url]);
        expect(results.map((r) => r.status).sort(), "una crea (201) y la otra es repetida (409) (plan §5.4)").toStrictEqual([201, 409]);
        expectDuplicate(results.find((r) => r.status === 409)!);
      }),
  },
  {
    name: "TC-034 — variante: https://ejemplo.com/doble y HTTPS://EJEMPLO.COM/doble/ a la vez (iguales tras normalizar): queda 1 enlace; 201 y 409",
    run: (fns) =>
      withDb(async (db) => {
        const results = await Promise.all([
          post(fns, db, { longUrl: "https://ejemplo.com/doble", description: "Primera" }),
          post(fns, db, { longUrl: "HTTPS://EJEMPLO.COM/doble/", description: "Segunda" }),
        ]);
        const rows = await sortedLinks(db);
        expect(rows.length, "queda exactamente 1 enlace con esa dirección normalizada (CA-15, C-015)").toBe(1);
        expect(rows[0].normalizedUrl, "normalizedUrl del que quedó (plan §5.1.2)").toBe("https://ejemplo.com/doble");
        expect(results.map((r) => r.status).sort(), "una crea (201) y la otra es repetida (409) (plan §5.4)").toStrictEqual([201, 409]);
        expectDuplicate(results.find((r) => r.status === 409)!);
      }),
  },

  // ---- Orden de las revisiones (plan §5.4: acceso → cuerpo → validación → creación) ----
  {
    name: "Contrato §5.4 — repetida sin usuario ni clave: 401 exacto (el acceso va antes) y la tabla no cambia",
    run: (fns) =>
      withDb(async (db) => {
        const before = await seed(fns, db, { longUrl: A, normalizedUrl: A });
        const result = await post(fns, db, { longUrl: A, description: "Sin clave" }, { authorization: null });
        expectUnauthorized(result);
        expect(await sortedLinks(db), "la tabla no cambia").toStrictEqual(before);
      }),
  },
  {
    name: "Contrato §5.4 — repetida con la clave equivocada: 401 exacto y la tabla no cambia",
    run: (fns) =>
      withDb(async (db) => {
        const before = await seed(fns, db, { longUrl: A, normalizedUrl: A });
        const result = await post(fns, db, { longUrl: A, description: "Clave mala" }, { authorization: basicAuth(ADMIN_USER, `${ADMIN_KEY}x`) });
        expectUnauthorized(result);
        expect(await sortedLinks(db), "la tabla no cambia").toStrictEqual(before);
      }),
  },
  {
    name: "Contrato §5.4 — repetida con la descripción vacía: 400 VALIDATION_FAILED solo de description (la validación va antes) y la tabla no cambia",
    run: (fns) =>
      withDb(async (db) => {
        const before = await seed(fns, db, { longUrl: A, normalizedUrl: A });
        const result = await post(fns, db, { longUrl: A, description: "" });
        expectValidation(result, { description: "REQUIRED" });
        expect(await sortedLinks(db), "la tabla no cambia").toStrictEqual(before);
      }),
  },
];
