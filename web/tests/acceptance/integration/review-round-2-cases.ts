// Casos de la ronda 2 de la revisión de cierre (VS-001, D-026), paso R2-1 (REV-1): normalizeLongUrl devuelve las
// tildes con decodeURI. Se prueban de punta a punta contra createLinkHandler y createTestDb().
// Los corre review-round-2.test.ts con la función real; están en un módulo aparte para correrlos también contra una
// referencia y contra daños a propósito (autorrevisión del tester, punto 9), sin repetirlos.
// Contrato: plan VS-001 §5.1.2 (viñeta "Ronda 2 (D-026, REV-1): se devuelven las tildes"), §5.1.1 (largo máximo 2048
// medido con .length sobre lo escrito), §5.3 (normalized_url varchar(2048)) y §5.4 (201, 400 y 409 exactos).
// Todo lo no ASCII se arma con String.fromCharCode (la herramienta de edición convierte los escapes "\u").
import { expect } from "vitest";
import {
  ADMIN_KEY,
  ADMIN_USER,
  type Case,
  type CreateLinkHandler,
  FIXED_NOW,
  N_TILDE,
  type TestDb,
  call,
  expectCreated,
  expectRejection,
  expectValidation,
  postRequest,
  readLinks,
  withDb,
} from "./create-link-support";

export type Round2Fns = { createLinkHandler: CreateLinkHandler };

const PREFIX = "https://ejemplo.com/";

function post(fns: Round2Fns, db: TestDb, longUrl: string, description = "Ronda 2") {
  return call(
    fns.createLinkHandler(postRequest({ longUrl, description }), {
      db,
      adminUser: ADMIN_USER,
      adminKey: ADMIN_KEY,
      now: () => FIXED_NOW,
    }),
  );
}

async function sortedLinks(db: TestDb) {
  return (await readLinks(db)).sort((a, b) => a.id - b.id);
}

/**
 * Dirección válida de exactamente `length` caracteres (.length): https://ejemplo.com/ + `char` repetido.
 * Guarda del largo (L-035): si el largo armado no es el pedido, la prueba falla al prepararse.
 */
export function urlOfExactLength(length: number, char: string): string {
  const url = PREFIX + char.repeat(length - PREFIX.length);
  if (url.length !== length) throw new Error(`urlOfExactLength(${length}) armó ${url.length}`);
  return url;
}

const PERCENT_N_TILDE = "%C3%B1"; // la ñ codificada, como la entrega new URL (UTF-8: C3 B1)

/** Creado (201) con la dirección ya en su forma normalizada: normalizedUrl = longUrl. */
async function expectSavedAsIs(fns: Round2Fns, db: TestDb, longUrl: string) {
  const result = await post(fns, db, longUrl, "Con tildes");
  return expectCreated(result, db, { longUrl, description: "Con tildes", createdAt: FIXED_NOW });
}

export const round2Cases: Case<Round2Fns>[] = [
  // ---- REV-1: la dirección válida con muchas tildes ya no da 500 ----
  {
    name: "REV-1 — https://ejemplo.com/ + 400 ñ (420 caracteres, válida): 201 y exactamente 1 enlace; normalizedUrl = la misma dirección (420 caracteres)",
    run: (fns) =>
      withDb(async (db) => {
        const longUrl = urlOfExactLength(420, N_TILDE);
        const row = await expectSavedAsIs(fns, db, longUrl);
        expect(row.normalizedUrl.length, "normalizedUrl de 420 caracteres: se devolvieron las ñ (plan §5.1.2, ronda 2)").toBe(420);
      }),
  },
  {
    name: "REV-1 — la misma dirección de 420 caracteres enviada otra vez: 409 DUPLICATE_LONG_URL y sigue 1 enlace, sin cambios",
    run: (fns) =>
      withDb(async (db) => {
        const longUrl = urlOfExactLength(420, N_TILDE);
        await expectSavedAsIs(fns, db, longUrl);
        const before = await sortedLinks(db);
        const again = await post(fns, db, longUrl, "Otra descripcion");
        expectRejection(again, 409, { error: "DUPLICATE_LONG_URL" });
        expect(again.headers.get("www-authenticate"), "el 409 no pide usuario ni clave").toBeNull();
        expect(await sortedLinks(db), "sigue 1 enlace con esa dirección, sin cambios: no se guardó nada (CA-9, plan §5.4)").toStrictEqual(before);
      }),
  },
  // ---- Borde de 2048: el largo de lo escrito manda, y la normalizada ya no crece ----
  {
    name: "REV-1 — borde: https://ejemplo.com/ + 2028 ñ (2048 caracteres, el máximo): 201 y 1 enlace con normalizedUrl de 2048",
    run: (fns) =>
      withDb(async (db) => {
        const longUrl = urlOfExactLength(2048, N_TILDE);
        const row = await expectSavedAsIs(fns, db, longUrl);
        expect(row.normalizedUrl.length, "normalizedUrl de 2048 caracteres (cabe en varchar(2048), plan §5.3)").toBe(2048);
      }),
  },
  {
    name: "REV-1 — borde: https://ejemplo.com/ + 2029 ñ (2049 caracteres): 400 VALIDATION_FAILED longUrl TOO_LONG y no se guarda nada",
    run: (fns) =>
      withDb(async (db) => {
        const result = await post(fns, db, urlOfExactLength(2049, N_TILDE));
        expectValidation(result, { longUrl: "TOO_LONG" });
        expect(await readLinks(db), "no se guardó nada (plan §5.4)").toStrictEqual([]);
      }),
  },
  // ---- Las tildes se devuelven también en parámetros y fragmento ----
  {
    name: "REV-1 — ñ en la ruta, los parámetros y el fragmento (https://ejemplo.com/a" + N_TILDE + "?q=" + N_TILDE + "#" + N_TILDE + "): 201 y normalizedUrl con las ñ tal cual",
    run: (fns) =>
      withDb(async (db) => {
        await expectSavedAsIs(fns, db, `${PREFIX}a${N_TILDE}?q=${N_TILDE}#${N_TILDE}`);
      }),
  },
  // ---- ñ y %C3%B1 son la misma dirección ----
  {
    name: "REV-1 — con https://ejemplo.com/ñ guardada, normalizedUrl = https://ejemplo.com/ñ (con la tilde, no %C3%B1)",
    run: (fns) =>
      withDb(async (db) => {
        await expectSavedAsIs(fns, db, `${PREFIX}${N_TILDE}`);
      }),
  },
  {
    name: "REV-1 — con https://ejemplo.com/ñ guardada, https://ejemplo.com/%C3%B1: 409 DUPLICATE_LONG_URL y sigue 1 enlace, sin cambios",
    run: (fns) =>
      withDb(async (db) => {
        // Solo el comportamiento (la forma guardada de normalizedUrl la fija la prueba anterior).
        const saved = await post(fns, db, `${PREFIX}${N_TILDE}`, "Con tilde");
        expect(saved.status, "preparación: https://ejemplo.com/ñ se guarda, 201 (plan §5.4)").toBe(201);
        const before = await sortedLinks(db);
        expect(before.length, "preparación: 1 enlace").toBe(1);
        const result = await post(fns, db, `${PREFIX}${PERCENT_N_TILDE}`, "Codificada");
        expectRejection(result, 409, { error: "DUPLICATE_LONG_URL" });
        expect(await sortedLinks(db), "sigue 1 enlace, sin cambios: no se guardó nada (CA-9, plan §5.4)").toStrictEqual(before);
      }),
  },
  {
    name: "REV-1 — orden inverso: con https://ejemplo.com/%C3%B1 guardada (normalizedUrl con la ñ), https://ejemplo.com/ñ: 409 y sigue 1 enlace",
    run: (fns) =>
      withDb(async (db) => {
        const saved = await post(fns, db, `${PREFIX}${PERCENT_N_TILDE}`, "Codificada");
        expect(saved.status, "preparación: se guarda, 201 (plan §5.4)").toBe(201);
        const before = await sortedLinks(db);
        expect(before.length, "preparación: 1 enlace").toBe(1);
        expect(before[0].longUrl, "longUrl se guarda como se escribió (C-015)").toBe(`${PREFIX}${PERCENT_N_TILDE}`);
        expect(before[0].normalizedUrl, "normalizedUrl con la ñ devuelta (plan §5.1.2, ronda 2)").toBe(`${PREFIX}${N_TILDE}`);
        const result = await post(fns, db, `${PREFIX}${N_TILDE}`, "Con tilde");
        expectRejection(result, 409, { error: "DUPLICATE_LONG_URL" });
        expect(await sortedLinks(db), "sigue 1 enlace, sin cambios").toStrictEqual(before);
      }),
  },
  // ---- decodeURI no decodifica los reservados: %2F no es "/" ----
  {
    name: "REV-1 — https://ejemplo.com/a%2Fb y https://ejemplo.com/a/b son distintas: 201 las dos, 2 enlaces, normalizedUrl de a%2Fb sigue con %2F",
    run: (fns) =>
      withDb(async (db) => {
        const encoded = `${PREFIX}a%2Fb`;
        const plain = `${PREFIX}a/b`;
        const first = await post(fns, db, encoded, "Codificada");
        expect(first.status, "a%2Fb se guarda, 201 (plan §5.4)").toBe(201);
        const second = await post(fns, db, plain, "Con barra");
        expect(second.status, "a/b es otra dirección, 201 (plan §5.1.2: decodeURI no decodifica los reservados)").toBe(201);
        const rows = await sortedLinks(db);
        expect(rows.map((r) => r.normalizedUrl), "dos enlaces; a%2Fb conserva %2F (plan §5.1.2)").toStrictEqual([encoded, plain]);
        expect(rows[0].shortCode, "códigos distintos").not.toBe(rows[1].shortCode);
      }),
  },
  {
    name: "REV-1 — orden inverso: con https://ejemplo.com/a/b guardada, https://ejemplo.com/a%2Fb: 201 y 2 enlaces",
    run: (fns) =>
      withDb(async (db) => {
        const first = await post(fns, db, `${PREFIX}a/b`, "Con barra");
        expect(first.status, "a/b se guarda, 201").toBe(201);
        const second = await post(fns, db, `${PREFIX}a%2Fb`, "Codificada");
        expect(second.status, "a%2Fb es otra dirección, 201 (plan §5.1.2)").toBe(201);
        expect((await readLinks(db)).length, "2 enlaces").toBe(2);
      }),
  },
  // ---- Un % mal formado no rompe: queda como lo entrega new URL ----
  {
    name: "REV-1 — control: ruta con un % mal formado (https://ejemplo.com/a%E0%A4%A): 201 (decodeURI lanza y esa parte queda como la entrega new URL, no es 500) y normalizedUrl = la misma dirección",
    run: (fns) =>
      withDb(async (db) => {
        await expectSavedAsIs(fns, db, `${PREFIX}a%E0%A4%A`);
      }),
  },
];
