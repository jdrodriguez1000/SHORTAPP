// Casos de prueba de "Acortar y guardar" contra createLinkHandler (VS-001, lote 5, paso P-6).
// Los corre create-link.test.ts con la función real. Cada caso empieza con la tabla links vacía (createTestDb,
// compartida por archivo) y, después de cada rechazo, revisa que siga vacía.
// Contrato: plan VS-001 §5.1, §5.1.1, §5.3 y §5.4; F-001 §6 (CA-2, CA-3, CA-5 a CA-8, CA-12, CA-14) y §7 (TC).
// Fuera de este archivo (pasos posteriores): direcciones repetidas y normalización (P-8, TC-024 a TC-034,
// TC-049, TC-050), pantalla (P-7) y redirección (P-9).
import { expect } from "vitest";
import {
  ADMIN_KEY,
  ADMIN_USER,
  CR,
  type Case,
  type CreateLinkHandler,
  FIXED_NOW,
  LF,
  N_TILDE,
  O_ACUTE,
  TAB,
  type TestDb,
  basicAuth,
  call,
  expectCreated,
  expectNoLinks,
  expectRejection,
  expectUnauthorized,
  expectValidation,
  postRequest,
  readLinks,
  textOfLength,
  urlOfLength,
  withDb,
  withOwnDb,
} from "./create-link-support";

export type CreateLinkFns = { createLinkHandler: CreateLinkHandler };

type ExtraDeps = Partial<Parameters<CreateLinkHandler>[1]>;
type RequestOptions = Parameters<typeof postRequest>[1];

const VALID_URL = "https://ejemplo.com/valida";
const VALID_DESCRIPTION = "Enlace de prueba";

function post(
  fns: CreateLinkFns,
  db: TestDb,
  body: unknown,
  options: RequestOptions = {},
  extraDeps: ExtraDeps = {},
) {
  return call(
    fns.createLinkHandler(postRequest(body, options), {
      db,
      adminUser: ADMIN_USER,
      adminKey: ADMIN_KEY,
      now: () => FIXED_NOW,
      ...extraDeps,
    }),
  );
}

/** Caso que debe crear el enlace con los valores guardados indicados. */
function accepted(
  name: string,
  body: { longUrl: string; description: string },
  saved: { longUrl: string; description: string; normalizedIsIdentity?: boolean },
): Case<CreateLinkFns> {
  return {
    name,
    run: (fns) =>
      withDb(async (db) => {
        const result = await post(fns, db, body);
        await expectCreated(result, db, { ...saved, createdAt: FIXED_NOW });
      }),
  };
}

/** Caso que debe rechazarse con 400 VALIDATION_FAILED y esos campos, sin guardar nada. */
function rejected(
  name: string,
  body: unknown,
  fields: Parameters<typeof expectValidation>[1],
): Case<CreateLinkFns> {
  return {
    name,
    run: (fns) =>
      withDb(async (db) => {
        const result = await post(fns, db, body);
        expectValidation(result, fields);
        await expectNoLinks(db);
      }),
  };
}

/** Caso que debe rechazarse con 401 exacto, sin guardar nada. */
function unauthorized(
  name: string,
  options: RequestOptions,
  extraDeps: ExtraDeps = {},
  body: unknown = { longUrl: VALID_URL, description: VALID_DESCRIPTION },
): Case<CreateLinkFns> {
  return {
    name,
    run: (fns) =>
      withDb(async (db) => {
        const result = await post(fns, db, body, options, extraDeps);
        expectUnauthorized(result);
        await expectNoLinks(db);
      }),
  };
}

const REUNION = `Reuni${O_ACUTE}n de dise${N_TILDE}o, a${N_TILDE}o 2027`;

export const createLinkCases: Case<CreateLinkFns>[] = [
  // ---------- Creado (CA-3) ----------
  accepted(
    "TC-002 — http://ejemplo.com/viejo (esquema http) se acepta y se guarda",
    { longUrl: "http://ejemplo.com/viejo", description: "Sitio viejo" },
    { longUrl: "http://ejemplo.com/viejo", description: "Sitio viejo" },
  ),
  accepted(
    "TC-003 — '  https://ejemplo.com/espacios  ' guarda la dirección y la descripción sin los espacios de alrededor, activo",
    { longUrl: "  https://ejemplo.com/espacios  ", description: "  Con espacios  " },
    { longUrl: "https://ejemplo.com/espacios", description: "Con espacios" },
  ),
  accepted(
    "TC-048 — tabulador al inicio y salto de línea al final: guarda https://ejemplo.com/tab",
    { longUrl: `${TAB}https://ejemplo.com/tab${LF}`, description: VALID_DESCRIPTION },
    { longUrl: "https://ejemplo.com/tab", description: VALID_DESCRIPTION },
  ),
  accepted(
    "TC-048 (variante) — espacio y tabulador al inicio, retorno de carro y salto de línea al final: se quitan los cuatro",
    { longUrl: ` ${TAB}https://ejemplo.com/tab${CR}${LF}`, description: VALID_DESCRIPTION },
    { longUrl: "https://ejemplo.com/tab", description: VALID_DESCRIPTION },
  ),
  accepted(
    "§5.1.1 — el esquema no distingue mayúsculas: HTTPS://ejemplo.com/mayus se acepta y se guarda tal como se escribió",
    { longUrl: "HTTPS://ejemplo.com/mayus", description: VALID_DESCRIPTION },
    { longUrl: "HTTPS://ejemplo.com/mayus", description: VALID_DESCRIPTION, normalizedIsIdentity: false },
  ),
  accepted(
    "TC-014 — dirección válida de 2047 caracteres se acepta",
    { longUrl: urlOfLength(2047), description: VALID_DESCRIPTION },
    { longUrl: urlOfLength(2047), description: VALID_DESCRIPTION },
  ),
  accepted(
    "TC-015 — dirección válida de exactamente 2048 caracteres se acepta",
    { longUrl: urlOfLength(2048), description: VALID_DESCRIPTION },
    { longUrl: urlOfLength(2048), description: VALID_DESCRIPTION },
  ),
  accepted(
    "TC-051 — 2048 caracteres con un espacio al inicio y otro al final: se acepta y se guarda la de 2048",
    { longUrl: ` ${urlOfLength(2048)} `, description: VALID_DESCRIPTION },
    { longUrl: urlOfLength(2048), description: VALID_DESCRIPTION },
  ),
  accepted(
    "TC-051 (variante A-009) — 2048 caracteres con tabulador al inicio y salto de línea al final: se acepta",
    { longUrl: `${TAB}${urlOfLength(2048)}${LF}`, description: VALID_DESCRIPTION },
    { longUrl: urlOfLength(2048), description: VALID_DESCRIPTION },
  ),
  accepted(
    "TC-019 — descripción de 1 carácter (a) se acepta",
    { longUrl: VALID_URL, description: "a" },
    { longUrl: VALID_URL, description: "a" },
  ),
  accepted(
    "TC-020 — descripción de 149 caracteres se acepta",
    { longUrl: VALID_URL, description: textOfLength(149) },
    { longUrl: VALID_URL, description: textOfLength(149) },
  ),
  accepted(
    "TC-021 — descripción de exactamente 150 caracteres se acepta",
    { longUrl: VALID_URL, description: textOfLength(150) },
    { longUrl: VALID_URL, description: textOfLength(150) },
  ),
  accepted(
    "TC-021 (variante) — 150 letras ñ se aceptan: se cuentan caracteres, no bytes",
    { longUrl: VALID_URL, description: textOfLength(150, N_TILDE) },
    { longUrl: VALID_URL, description: textOfLength(150, N_TILDE) },
  ),
  accepted(
    "TC-053 — descripción '  Mi enlace  ' se guarda 'Mi enlace'",
    { longUrl: VALID_URL, description: "  Mi enlace  " },
    { longUrl: VALID_URL, description: "Mi enlace" },
  ),
  accepted(
    "TC-054 — descripción de 150 caracteres con un espacio al inicio y otro al final: se acepta y se guarda la de 150",
    { longUrl: VALID_URL, description: ` ${textOfLength(150)} ` },
    { longUrl: VALID_URL, description: textOfLength(150) },
  ),
  accepted(
    "TC-023 — descripción 'Reunión de diseño, año 2027' (tildes y ñ) se guarda idéntica",
    { longUrl: VALID_URL, description: REUNION },
    { longUrl: VALID_URL, description: REUNION },
  ),
  {
    name: "TC-023 (comprobación) — la descripción guardada conserva los mismos puntos de código (sin descomponer la tilde)",
    run: (fns) =>
      withDb(async (db) => {
        await post(fns, db, { longUrl: VALID_URL, description: REUNION });
        const rows = await readLinks(db);
        expect(rows.length, "se guardó un enlace").toBe(1);
        expect(
          Array.from(rows[0].description).map((c) => c.codePointAt(0)),
          "puntos de código de la descripción guardada",
        ).toStrictEqual(Array.from(REUNION).map((c) => c.codePointAt(0)));
      }),
  },
  {
    name: "TC-038 — con el reloj en 31/12/2026 23:30 de Bogotá, createdAt guardado = 2027-01-01T04:30:00.000Z (UTC)",
    run: (fns) =>
      withDb(async (db) => {
        const now = new Date("2027-01-01T04:30:00.000Z");
        const result = await post(fns, db, { longUrl: VALID_URL, description: VALID_DESCRIPTION }, {}, {
          now: () => now,
        });
        const row = await expectCreated(result, db, {
          longUrl: VALID_URL,
          description: VALID_DESCRIPTION,
          createdAt: now,
        });
        expect(row.createdAt.toISOString(), "createdAt en UTC, no en hora de Bogotá (CA-12)").toBe(
          "2027-01-01T04:30:00.000Z",
        );
      }),
  },
  {
    name: "§5.1 createLinkHandler — sin now en deps usa la hora actual",
    run: (fns) =>
      withDb(async (db) => {
        const from = new Date();
        const result = await call(
          fns.createLinkHandler(postRequest({ longUrl: VALID_URL, description: VALID_DESCRIPTION }), {
            db,
            adminUser: ADMIN_USER,
            adminKey: ADMIN_KEY,
          }),
        );
        const to = new Date();
        await expectCreated(result, db, {
          longUrl: VALID_URL,
          description: VALID_DESCRIPTION,
          createdAt: { from, to },
        });
      }),
  },
  {
    name: "§5.4 — shortUrl usa el origen de la petición (http://localhost:3000)",
    run: (fns) =>
      withDb(async (db) => {
        const origin = "http://localhost:3000";
        const result = await post(fns, db, { longUrl: VALID_URL, description: VALID_DESCRIPTION }, { origin });
        await expectCreated(result, db, {
          longUrl: VALID_URL,
          description: VALID_DESCRIPTION,
          createdAt: FIXED_NOW,
          origin,
        });
      }),
  },
  {
    name: "§5.1 — createLinkHandler usa generateCode de deps: el enlace queda con ese código exacto",
    run: (fns) =>
      withDb(async (db) => {
        const result = await post(fns, db, { longUrl: VALID_URL, description: VALID_DESCRIPTION }, {}, {
          generateCode: () => "Zz9Yy8",
        });
        await expectCreated(result, db, {
          longUrl: VALID_URL,
          description: VALID_DESCRIPTION,
          createdAt: FIXED_NOW,
          shortCode: "Zz9Yy8",
        });
      }),
  },
  {
    name: "CA-3 — dos enlaces con direcciones distintas: quedan 2, cada uno con su código y sus datos",
    run: (fns) =>
      withDb(async (db) => {
        const first = await post(fns, db, { longUrl: "https://ejemplo.com/uno", description: "Uno" });
        const second = await post(fns, db, { longUrl: "https://ejemplo.com/dos", description: "Dos" });
        expect([first.status, second.status], "los dos responden 201").toStrictEqual([201, 201]);
        const rows = await readLinks(db);
        expect(rows.map((r) => [r.longUrl, r.description]).sort(), "los dos enlaces guardados").toStrictEqual([
          ["https://ejemplo.com/dos", "Dos"],
          ["https://ejemplo.com/uno", "Uno"],
        ]);
        expect(rows[0].shortCode, "códigos distintos (C-003)").not.toBe(rows[1].shortCode);
      }),
  },

  // ---------- Código corto enviado por quien llama (CA-14, C-003) ----------
  {
    name: "TC-037 — petición válida que trae shortCode ABCdef: 1 enlace con un código propio de 6 caracteres distinto de ABCdef",
    run: (fns) =>
      withDb(async (db) => {
        const result = await post(fns, db, {
          longUrl: VALID_URL,
          description: VALID_DESCRIPTION,
          shortCode: "ABCdef",
        });
        const row = await expectCreated(result, db, {
          longUrl: VALID_URL,
          description: VALID_DESCRIPTION,
          createdAt: FIXED_NOW,
        });
        expect(row.shortCode, "el código enviado se ignora (CA-14)").not.toBe("ABCdef");
        const withSent = (await readLinks(db)).filter((r) => r.shortCode === "ABCdef");
        expect(withSent, "ningún enlace queda con ABCdef (CA-14)").toStrictEqual([]);
      }),
  },
  {
    name: "TC-037 (variante) — con generateCode fijo en Zz9Yy8 y shortCode ABCdef en el cuerpo, se guarda Zz9Yy8",
    run: (fns) =>
      withDb(async (db) => {
        const result = await post(
          fns,
          db,
          { longUrl: VALID_URL, description: VALID_DESCRIPTION, shortCode: "ABCdef" },
          {},
          { generateCode: () => "Zz9Yy8" },
        );
        await expectCreated(result, db, {
          longUrl: VALID_URL,
          description: VALID_DESCRIPTION,
          createdAt: FIXED_NOW,
          shortCode: "Zz9Yy8",
        });
      }),
  },
  {
    name: "§5.1.1 — los campos que no son longUrl ni description se ignoran (isActive, createdAt, updatedAt, normalizedUrl)",
    run: (fns) =>
      withDb(async (db) => {
        const result = await post(fns, db, {
          longUrl: VALID_URL,
          description: VALID_DESCRIPTION,
          isActive: false,
          createdAt: "2000-01-01T00:00:00.000Z",
          updatedAt: "2000-01-01T00:00:00.000Z",
          normalizedUrl: "https://otra.com/x",
        });
        await expectCreated(result, db, {
          longUrl: VALID_URL,
          description: VALID_DESCRIPTION,
          createdAt: FIXED_NOW,
        });
      }),
  },

  // ---------- Acceso (CA-2, C-012, D-003) ----------
  unauthorized("TC-007 — sin usuario ni clave: 401 exacto y 0 enlaces", { authorization: null }),
  unauthorized(
    "TC-007 (orden acceso → cuerpo) — sin usuario ni clave y cuerpo que no es JSON: 401, no 400",
    { authorization: null, rawBody: "{longUrl:" },
  ),
  unauthorized(
    "TC-007 (orden acceso → validación) — sin usuario ni clave y campos inválidos: 401, no 400",
    { authorization: null },
    {},
    { longUrl: "", description: "" },
  ),
  unauthorized("TC-007 (variante) — encabezado Basic con usuario y clave vacíos: 401", {
    authorization: basicAuth("", ""),
  }),
  unauthorized("TC-008 — usuario configurado y clave distinta: 401 exacto y 0 enlaces", {
    authorization: basicAuth(ADMIN_USER, "otra-clave"),
  }),
  unauthorized("TC-008 (variante) — usuario distinto y clave configurada: 401", {
    authorization: basicAuth("otro-usuario", ADMIN_KEY),
  }),
  unauthorized("TC-008 (variante) — clave igual salvo mayúsculas: 401 (distingue mayúsculas)", {
    authorization: basicAuth(ADMIN_USER, ADMIN_KEY.toUpperCase()),
  }),
  unauthorized("TC-008 (variante) — clave con un carácter de más: 401", {
    authorization: basicAuth(ADMIN_USER, `${ADMIN_KEY}x`),
  }),
  unauthorized("TC-008 (variante) — clave con un carácter de menos: 401", {
    authorization: basicAuth(ADMIN_USER, ADMIN_KEY.slice(0, -1)),
  }),
  unauthorized("TC-008 (variante) — esquema Bearer con el usuario y la clave correctos en base64: 401", {
    authorization: basicAuth(ADMIN_USER, ADMIN_KEY).replace(/^Basic /, "Bearer "),
  }),
  unauthorized(
    "TC-008 (variante C-012) — usuario y clave sin configurar en el entorno: 401 aunque llegue 'undefined:undefined'",
    { authorization: basicAuth("undefined", "undefined") },
    { adminUser: undefined, adminKey: undefined },
  ),
  unauthorized(
    "TC-008 (variante C-012) — usuario y clave configurados vacíos: 401 aunque llegue ':' vacío",
    { authorization: basicAuth("", "") },
    { adminUser: "", adminKey: "" },
  ),
  {
    name: "§5.1 isAuthorized — el esquema 'bAsIc' (sin distinguir mayúsculas) con usuario y clave correctos crea el enlace",
    run: (fns) =>
      withDb(async (db) => {
        const result = await post(
          fns,
          db,
          { longUrl: VALID_URL, description: VALID_DESCRIPTION },
          { authorization: basicAuth(ADMIN_USER, ADMIN_KEY).replace(/^Basic /, "bAsIc ") },
        );
        await expectCreated(result, db, { longUrl: VALID_URL, description: VALID_DESCRIPTION, createdAt: FIXED_NOW });
      }),
  },
  {
    name: "§5.1 isAuthorized — una clave con ':' se lee partiendo en el primer ':' y crea el enlace",
    run: (fns) =>
      withDb(async (db) => {
        const key = "clave:con:dos-puntos";
        const result = await post(
          fns,
          db,
          { longUrl: VALID_URL, description: VALID_DESCRIPTION },
          { authorization: basicAuth(ADMIN_USER, key) },
          { adminKey: key },
        );
        await expectCreated(result, db, { longUrl: VALID_URL, description: VALID_DESCRIPTION, createdAt: FIXED_NOW });
      }),
  },

  // ---------- Dirección larga con formato inválido (CA-5, C-001) ----------
  rejected("TC-009 — dirección sin esquema ejemplo.com: INVALID_FORMAT y 0 enlaces", {
    longUrl: "ejemplo.com",
    description: VALID_DESCRIPTION,
  }, { longUrl: "INVALID_FORMAT" }),
  rejected("TC-010 — dirección con otro esquema ftp://ejemplo.com: INVALID_FORMAT y 0 enlaces", {
    longUrl: "ftp://ejemplo.com",
    description: VALID_DESCRIPTION,
  }, { longUrl: "INVALID_FORMAT" }),
  rejected("TC-011 — dirección javascript:alert(1): INVALID_FORMAT y 0 enlaces", {
    longUrl: "javascript:alert(1)",
    description: VALID_DESCRIPTION,
  }, { longUrl: "INVALID_FORMAT" }),
  rejected("TC-012 — dirección que es solo el esquema https://: INVALID_FORMAT y 0 enlaces", {
    longUrl: "https://",
    description: VALID_DESCRIPTION,
  }, { longUrl: "INVALID_FORMAT" }),
  rejected("TC-047 — dirección con un espacio en medio https://ejemplo.com/a b: INVALID_FORMAT y 0 enlaces", {
    longUrl: "https://ejemplo.com/a b",
    description: VALID_DESCRIPTION,
  }, { longUrl: "INVALID_FORMAT" }),
  rejected("TC-047 (variante) — dos espacios seguidos en medio: INVALID_FORMAT", {
    longUrl: "https://ejemplo.com/a  b",
    description: VALID_DESCRIPTION,
  }, { longUrl: "INVALID_FORMAT" }),
  rejected("TC-047 (variante) — espacio entre el esquema y el dominio https:// ejemplo.com: INVALID_FORMAT", {
    longUrl: "https:// ejemplo.com",
    description: VALID_DESCRIPTION,
  }, { longUrl: "INVALID_FORMAT" }),
  rejected("CA-5 (servidor) — dirección vacía: INVALID_FORMAT y 0 enlaces", {
    longUrl: "",
    description: VALID_DESCRIPTION,
  }, { longUrl: "INVALID_FORMAT" }),
  rejected("CA-5 (servidor) — dirección de solo espacios, tabulador y salto de línea: queda vacía, INVALID_FORMAT", {
    longUrl: `  ${TAB}${LF} `,
    description: VALID_DESCRIPTION,
  }, { longUrl: "INVALID_FORMAT" }),

  // ---------- Dirección larga demasiado larga (CA-6, A-009) ----------
  rejected("TC-016 — dirección válida de 2049 caracteres: TOO_LONG y 0 enlaces", {
    longUrl: urlOfLength(2049),
    description: VALID_DESCRIPTION,
  }, { longUrl: "TOO_LONG" }),
  rejected("TC-052 — 2049 caracteres con un espacio al inicio y otro al final: TOO_LONG y 0 enlaces", {
    longUrl: ` ${urlOfLength(2049)} `,
    description: VALID_DESCRIPTION,
  }, { longUrl: "TOO_LONG" }),
  rejected("TC-052 (variante A-009) — 2049 caracteres con tabulador al inicio y salto de línea al final: TOO_LONG", {
    longUrl: `${TAB}${urlOfLength(2049)}${LF}`,
    description: VALID_DESCRIPTION,
  }, { longUrl: "TOO_LONG" }),
  rejected("CA-5 y CA-6 — sin esquema y de más de 2048: un solo error por campo, manda INVALID_FORMAT", {
    longUrl: `ejemplo.com/${"a".repeat(2100)}`,
    description: VALID_DESCRIPTION,
  }, { longUrl: "INVALID_FORMAT" }),
  rejected("CA-5 y CA-6 — con un espacio en medio y de más de 2048: manda INVALID_FORMAT", {
    longUrl: `https://ejemplo.com/a ${"a".repeat(2100)}`,
    description: VALID_DESCRIPTION,
  }, { longUrl: "INVALID_FORMAT" }),

  // ---------- Descripción (CA-7, CA-8, C-004, A-003) ----------
  rejected("TC-018 — descripción de solo tres espacios: REQUIRED y 0 enlaces", {
    longUrl: VALID_URL,
    description: "   ",
  }, { description: "REQUIRED" }),
  rejected("CA-7 (servidor) — descripción vacía: REQUIRED y 0 enlaces", {
    longUrl: VALID_URL,
    description: "",
  }, { description: "REQUIRED" }),
  rejected("TC-022 — descripción de 151 caracteres: TOO_LONG y 0 enlaces", {
    longUrl: VALID_URL,
    description: textOfLength(151),
  }, { description: "TOO_LONG" }),
  rejected("TC-022 (variante) — 151 letras ñ: TOO_LONG", {
    longUrl: VALID_URL,
    description: textOfLength(151, N_TILDE),
  }, { description: "TOO_LONG" }),
  rejected("TC-055 — 151 caracteres con un espacio al inicio y otro al final: TOO_LONG y 0 enlaces", {
    longUrl: VALID_URL,
    description: ` ${textOfLength(151)} `,
  }, { description: "TOO_LONG" }),

  // ---------- Los dos campos fallan (plan §5.1.1, §5.4) ----------
  rejected("§5.4 — los dos campos vacíos: VALIDATION_FAILED con los dos (INVALID_FORMAT y REQUIRED)", {
    longUrl: "",
    description: "",
  }, { longUrl: "INVALID_FORMAT", description: "REQUIRED" }),
  rejected("§5.1.1 — 2049 caracteres y descripción de 151: los dos TOO_LONG", {
    longUrl: urlOfLength(2049),
    description: textOfLength(151),
  }, { longUrl: "TOO_LONG", description: "TOO_LONG" }),
  rejected("§5.1.1 — ftp://ejemplo.com y descripción de solo espacios: INVALID_FORMAT y REQUIRED", {
    longUrl: "ftp://ejemplo.com",
    description: "   ",
  }, { longUrl: "INVALID_FORMAT", description: "REQUIRED" }),

  // ---------- Cuerpo que no es JSON o campos que no son texto (plan §5.4, §5.1.1; condición defensiva a) ----------
  ...[
    ["texto cortado {longUrl:", "{longUrl:"],
    ["cuerpo vacío", ""],
    ["texto plano hola", "hola"],
  ].map(
    ([label, raw]): Case<CreateLinkFns> => ({
      name: `§5.4 INVALID_BODY — cuerpo que no es JSON (${label}): 400 INVALID_BODY y 0 enlaces`,
      run: (fns) =>
        withDb(async (db) => {
          const result = await post(fns, db, undefined, { rawBody: raw });
          expectRejection(result, 400, { error: "INVALID_BODY" });
          await expectNoLinks(db);
        }),
    }),
  ),
  ...[
    ["null", null],
    ["una lista", ["https://ejemplo.com/x", "Desc"]],
    ["un texto", "https://ejemplo.com/x"],
    ["un número", 42],
    ["un objeto sin campos", {}],
  ].map(([label, body]) =>
    rejected(
      `§5.1.1 — JSON que es ${String(label)}: los dos campos se tratan como vacíos (INVALID_FORMAT y REQUIRED)`,
      body,
      { longUrl: "INVALID_FORMAT", description: "REQUIRED" },
    ),
  ),
  rejected("§5.1.1 — longUrl que no es texto (número): se trata como vacía, INVALID_FORMAT", {
    longUrl: 123,
    description: VALID_DESCRIPTION,
  }, { longUrl: "INVALID_FORMAT" }),
  rejected("§5.1.1 — longUrl que no es texto (lista con una dirección válida): INVALID_FORMAT", {
    longUrl: [VALID_URL],
    description: VALID_DESCRIPTION,
  }, { longUrl: "INVALID_FORMAT" }),
  rejected("§5.1.1 — description que no es texto (true): se trata como vacía, REQUIRED", {
    longUrl: VALID_URL,
    description: true,
  }, { description: "REQUIRED" }),
  rejected("§5.1.1 — description que no es texto (lista con un texto): REQUIRED", {
    longUrl: VALID_URL,
    description: ["Mi enlace"],
  }, { description: "REQUIRED" }),

  // ---------- Error inesperado (plan §5.4: 500; createLinkHandler nunca lanza) ----------
  {
    name: "§5.4 — la base falla (cerrada) con una petición válida: 500 INTERNAL_ERROR, sin lanzar",
    run: (fns) =>
      withOwnDb(async (db, close) => {
        await close();
        const result = await post(fns, db, { longUrl: VALID_URL, description: VALID_DESCRIPTION });
        expectRejection(result, 500, { error: "INTERNAL_ERROR" });
      }),
  },
  {
    name: "§5.4 (orden) — la base cerrada y sin usuario ni clave: 401 (el acceso se revisa antes de crear)",
    run: (fns) =>
      withOwnDb(async (db, close) => {
        await close();
        const result = await post(fns, db, { longUrl: VALID_URL, description: VALID_DESCRIPTION }, {
          authorization: null,
        });
        expectUnauthorized(result);
      }),
  },
  {
    name: "§5.4 (orden) — la base cerrada y campos inválidos: 400 VALIDATION_FAILED (se valida antes de crear)",
    run: (fns) =>
      withOwnDb(async (db, close) => {
        await close();
        const result = await post(fns, db, { longUrl: "ejemplo.com", description: VALID_DESCRIPTION });
        expectValidation(result, { longUrl: "INVALID_FORMAT" });
      }),
  },
];
