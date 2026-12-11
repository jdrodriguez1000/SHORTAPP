// La acción de crear exige sesión (VS-002, lote 8, paso P-8): TC-079, TC-080, TC-081, TC-092 y TC-106.
// Contrato: plan VS-002 §3 P-8, §5.1 (createSession, findValidSession, createLinkHandler), §5.4 (POST /api/links:
// orden sesión → cuerpo → validación → creación, y el 401 sin WWW-Authenticate), §5.5 (tabla sessions);
// F-004 CA-30, CA-35, CA-38 y CA-44. En cada rechazo: primero la respuesta exacta y después se cuentan los enlaces.
// L-042: los tokens no se muestran en ningún mensaje.
import { beforeAll, describe, expect, it } from "vitest";
import { sessions } from "@/db/schema";
import { findValidSession } from "@/server/auth/session";
import { createLinkHandler } from "@/server/links/create-link-handler";
import {
  basicAuth,
  call,
  type CreateLinkHandler,
  expectUnauthorized,
  HASH_SECRET,
  openSession,
  postRequest,
  prepareSharedDb,
  readLinks,
  type RequestOptions,
  type TestDb,
  withDb,
} from "./create-link-support";

const handler: CreateLinkHandler = createLinkHandler;

const NOW = new Date("2027-03-01T12:00:00.000Z");
const MINUTE = 60_000;
const DAY = 86_400_000;
const WEEK = 604_800_000;
const after = (ms: number) => new Date(NOW.getTime() + ms);

type Deps = Partial<Parameters<CreateLinkHandler>[1]>;
type Body = { longUrl: string; description: string };

const BODY: Body = { longUrl: "https://ejemplo.com/sesion", description: "Con sesion" };

/** Llama a la acción con exactamente la cookie y las cabeceras indicadas: nada se agrega solo. */
function post(db: TestDb, options: RequestOptions, deps: Deps = {}, body: unknown = BODY) {
  return call(handler(postRequest(body, options), { db, hashSecret: HASH_SECRET, now: () => NOW, ...deps }));
}

/** Base con las tablas links y sessions vacías. */
function withCleanDb(work: (db: TestDb) => Promise<void>): Promise<void> {
  return withDb(async (db) => {
    await db.delete(sessions);
    await work(db);
  });
}

async function expectRejected(db: TestDb, result: Awaited<ReturnType<typeof post>>, links = 0): Promise<void> {
  expectUnauthorized(result);
  expect((await readLinks(db)).length, "no se guardó ningún enlace (CA-30)").toBe(links);
}

async function expectAccepted(db: TestDb, result: Awaited<ReturnType<typeof post>>, links = 1): Promise<void> {
  expect(result.status, "con sesión vigente se crea el enlace: 201").toBe(201);
  expect((await readLinks(db)).length, "enlaces guardados").toBe(links);
}

async function readSessionTimes(db: TestDb) {
  const rows = await db.select().from(sessions);
  return rows
    .sort((a, b) => a.id - b.id)
    .map((row) => ({ createdAt: row.createdAt.toISOString(), expiresAt: row.expiresAt.toISOString() }));
}

const swapCase = (text: string) =>
  Array.from(text, (c) => (c === c.toUpperCase() ? c.toLowerCase() : c.toUpperCase())).join("");

describe("POST /api/links exige sesión (plan VS-002 §5.4)", () => {
  beforeAll(prepareSharedDb);

  // -------------------------------------------------------------------------------------------------------------
  // TC-079 — sin sesión
  // -------------------------------------------------------------------------------------------------------------

  it("TC-079 — sin cookie, aunque haya una sesión abierta en la base: 401 UNAUTHORIZED sin WWW-Authenticate y 0 enlaces", () =>
    withCleanDb(async (db) => {
      await openSession(db, NOW);
      await expectRejected(db, await post(db, {}));
    }));

  const noSessionOrder: [string, RequestOptions, unknown][] = [
    ["cuerpo que no es JSON", { rawBody: "{longUrl:" }, BODY],
    ["campos inválidos", {}, { longUrl: "", description: "" }],
  ];
  for (const [name, options, body] of noSessionOrder) {
    it(`TC-079 (orden) — sin sesión y con ${name}: 401, no 400, y 0 enlaces`, () =>
      withCleanDb(async (db) => {
        await expectRejected(db, await post(db, options, {}, body));
      }));
  }

  for (const [name, cookie] of [
    ["solo otras cookies", "a=1; tema=oscuro"],
    ["la cookie de sesión vacía", "shortapp_session="],
  ]) {
    it(`TC-079 — con ${name}: 401 y 0 enlaces`, () =>
      withCleanDb(async (db) => {
        await openSession(db, NOW);
        await expectRejected(db, await post(db, { cookie }));
      }));
  }

  for (const [name, hashSecret] of [
    ["ausente", undefined],
    ["vacío", ""],
  ] as const) {
    it(`TC-079 — secreto ${name} con una cookie que sí sería válida: 401 y 0 enlaces (falla cerrado)`, () =>
      withCleanDb(async (db) => {
        const token = await openSession(db, NOW);
        await expectRejected(db, await post(db, { session: token }, { hashSecret }));
      }));
  }

  it("TC-079 — secreto de 31 caracteres: 401 y 0 enlaces, aunque la sesión se guardó con ese secreto", () =>
    withCleanDb(async (db) => {
      const short = "s".repeat(31);
      const token = await openSession(db, NOW, short);
      await expectRejected(db, await post(db, { session: token }, { hashSecret: short }));
    }));

  it("TC-079 (límite) — secreto de 32 caracteres: la sesión sirve y se crea el enlace", () =>
    withCleanDb(async (db) => {
      const exact = "s".repeat(32);
      const token = await openSession(db, NOW, exact);
      await expectAccepted(db, await post(db, { session: token }, { hashSecret: exact }));
    }));

  // -------------------------------------------------------------------------------------------------------------
  // TC-080 — valor de sesión inventado
  // -------------------------------------------------------------------------------------------------------------

  const forged: [string, (real: string) => string][] = [
    ["inventado de 43 caracteres A-Z a-z 0-9 _ -", () => "Zk3_-qP9wXr7Tn2Lm5Vb8Yc1Ha4Sd6Fg0JjKkLlMmNn"],
    ["igual al real salvo el último carácter", (real) => real.slice(0, -1) + (real.endsWith("A") ? "B" : "A")],
    ["el real sin su último carácter", (real) => real.slice(0, -1)],
    ["el real con un carácter de más", (real) => `${real}A`],
    ["el real con las mayúsculas cambiadas", (real) => swapCase(real)],
  ];
  for (const [name, make] of forged) {
    it(`TC-080 — token ${name}: 401 y 0 enlaces`, () =>
      withCleanDb(async (db) => {
        const real = await openSession(db, NOW);
        const value = make(real);
        expect(value === real, "preparación: no es el token real").toBe(false);
        await expectRejected(db, await post(db, { session: value }));
      }));
  }

  it("TC-080 — la huella guardada usada como cookie no sirve: 401 y 0 enlaces", () =>
    withCleanDb(async (db) => {
      await openSession(db, NOW);
      const [row] = await db.select().from(sessions);
      await expectRejected(db, await post(db, { session: row.tokenHash }));
    }));

  it("TC-080 — token de una sesión guardada con otro secreto: 401 y 0 enlaces", () =>
    withCleanDb(async (db) => {
      const token = await openSession(db, NOW, "otro-secreto-de-prueba-0000000000000000");
      await expectRejected(db, await post(db, { session: token }));
    }));

  for (const name of ["session", "xshortapp_session", "shortapp_session_old"]) {
    it(`TC-080 — el token real en una cookie llamada ${name}: 401 y 0 enlaces`, () =>
      withCleanDb(async (db) => {
        const token = await openSession(db, NOW);
        await expectRejected(db, await post(db, { cookie: `${name}=${token}` }));
      }));
  }

  it("TC-080 (control) — la cookie de sesión entre otras cookies sí sirve", () =>
    withCleanDb(async (db) => {
      const token = await openSession(db, NOW);
      await expectAccepted(db, await post(db, { cookie: `a=1; shortapp_session=${token}; tema=oscuro` }));
    }));

  // -------------------------------------------------------------------------------------------------------------
  // TC-081 — el usuario y la clave temporales de VS-001 ya no sirven
  // -------------------------------------------------------------------------------------------------------------

  const OLD_STYLE = basicAuth("test-user", "test-key-not-secret");
  const shape = (result: Awaited<ReturnType<typeof post>>) => ({
    status: result.status,
    headers: Array.from(result.headers.entries()).sort(),
    text: result.text,
  });

  it("TC-081 — Authorization Basic con usuario y clave de prueba y sin cookie: exactamente lo mismo que sin nada, 0 enlaces", () =>
    withCleanDb(async (db) => {
      const nothing = await post(db, {});
      const basic = await post(db, { authorization: OLD_STYLE });
      await expectRejected(db, basic);
      expect(shape(basic), "la misma respuesta que sin nada (CA-38)").toEqual(shape(nothing));
    }));

  it("TC-081 — el token real en Authorization Bearer, sin cookie: 401 y 0 enlaces", () =>
    withCleanDb(async (db) => {
      const token = await openSession(db, NOW);
      await expectRejected(db, await post(db, { authorization: `Bearer ${token}` }));
    }));

  it("TC-081 (control) — con sesión y además Authorization Basic: el encabezado no cambia nada, se crea el enlace", () =>
    withCleanDb(async (db) => {
      const token = await openSession(db, NOW);
      await expectAccepted(db, await post(db, { session: token, authorization: OLD_STYLE }));
    }));

  // -------------------------------------------------------------------------------------------------------------
  // TC-092 — 7 días fijos (CA-35, A-007)
  // -------------------------------------------------------------------------------------------------------------

  for (const [name, offset] of [
    ["T + 7 días − 1 min", WEEK - MINUTE],
    ["T + 7 días − 1 ms", WEEK - 1],
  ] as const) {
    it(`TC-092 — sesión abierta en T: crear en ${name} se acepta`, () =>
      withCleanDb(async (db) => {
        const token = await openSession(db, NOW);
        await expectAccepted(db, await post(db, { session: token }, { now: () => after(offset) }));
      }));
  }

  for (const [name, offset] of [
    ["T + 7 días exactos", WEEK],
    ["T + 7 días + 1 ms", WEEK + 1],
  ] as const) {
    it(`TC-092 — sesión abierta en T: crear en ${name} da 401 y 0 enlaces`, () =>
      withCleanDb(async (db) => {
        const token = await openSession(db, NOW);
        await expectRejected(db, await post(db, { session: token }, { now: () => after(offset) }));
      }));
  }

  it("TC-092 — usar el panel en T + 6 días no alarga la sesión: en T + 7 días ya no sirve", () =>
    withCleanDb(async (db) => {
      const token = await openSession(db, NOW);
      const sixDays = after(6 * DAY);
      const used = await post(db, { session: token }, { now: () => sixDays });
      await expectAccepted(db, used);
      const asPanel = await findValidSession(db as unknown as Parameters<typeof findValidSession>[0], token, {
        now: sixDays,
        hashSecret: HASH_SECRET,
      });
      expect(asPanel, "el panel la reconoce en T + 6 días (findValidSession)").toBe(true);
      expect(await readSessionTimes(db), "una sola sesión, con su creación y vencimiento originales").toEqual([
        { createdAt: NOW.toISOString(), expiresAt: after(WEEK).toISOString() },
      ]);
      const late = await post(db, { session: token }, { now: () => after(WEEK) }, { ...BODY, longUrl: `${BODY.longUrl}/2` });
      await expectRejected(db, late, 1);
    }));

  it("TC-092 — sin `now` en las dependencias usa la hora actual: una sesión de hace 8 días da 401", () =>
    withCleanDb(async (db) => {
      const token = await openSession(db, new Date(Date.now() - 8 * DAY));
      await expectRejected(db, await post(db, { session: token }, { now: undefined }));
    }));

  it("TC-092 (control) — sin `now`, una sesión de hace 6 días todavía sirve", () =>
    withCleanDb(async (db) => {
      const token = await openSession(db, new Date(Date.now() - 6 * DAY));
      await expectAccepted(db, await post(db, { session: token }, { now: undefined }));
    }));

  // -------------------------------------------------------------------------------------------------------------
  // TC-106 — dos sesiones a la vez, cada una con su vencimiento (CA-44)
  // -------------------------------------------------------------------------------------------------------------

  it("TC-106 — A abierta en T y B en T + 1 día: A vence en T + 7 días y B en T + 8 días", () =>
    withCleanDb(async (db) => {
      const a = await openSession(db, NOW);
      const b = await openSession(db, after(DAY));
      const steps: [string, string, number, boolean][] = [
        ["A en T + 7 días − 1 min", a, WEEK - MINUTE, true],
        ["A en T + 7 días", a, WEEK, false],
        ["B en T + 7 días", b, WEEK, true],
        ["B en T + 8 días − 1 min", b, WEEK + DAY - MINUTE, true],
        ["B en T + 8 días", b, WEEK + DAY, false],
      ];
      let saved = 0;
      for (const [index, [name, token, offset, accepted]] of steps.entries()) {
        const body = { longUrl: `${BODY.longUrl}/106-${index}`, description: name };
        const result = await post(db, { session: token }, { now: () => after(offset) }, body);
        expect(result.status, `${name}: ${accepted ? "se acepta" : "se rechaza"}`).toBe(accepted ? 201 : 401);
        if (accepted) saved += 1;
        else expectUnauthorized(result);
        expect((await readLinks(db)).length, `${name}: enlaces guardados`).toBe(saved);
      }
      expect(await readSessionTimes(db), "entrar en B no cambió A, y usarlas no alargó ninguna").toEqual([
        { createdAt: NOW.toISOString(), expiresAt: after(WEEK).toISOString() },
        { createdAt: after(DAY).toISOString(), expiresAt: after(WEEK + DAY).toISOString() },
      ]);
    }));
});
