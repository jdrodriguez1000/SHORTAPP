// Casos de prueba del código corto (VS-001, lote 5, paso P-6): TC-035 y TC-036.
// Los corre short-code.test.ts con las funciones reales.
// Contrato: plan VS-001 §5.1 (generateShortCode, generateUniqueShortCode, createLinkHandler con generateCode),
// §5.3 (shortCode único, distingue mayúsculas) y §5.4 (201 y 500 de POST /api/links);
// F-001 CA-3, CA-11 y A-001, A-002 (6 caracteres de a-z, A-Z y 0-9).
import { expect } from "vitest";
import {
  ADMIN_KEY,
  ADMIN_USER,
  type Case,
  type CreateLinkHandler,
  FIXED_NOW,
  type GenerateShortCode,
  type GenerateUniqueShortCode,
  ORIGIN,
  SHORT_CODE_ALPHABET,
  SHORT_CODE_RE,
  type TestDb,
  call,
  expectRejection,
  postRequest,
  readLinks,
  withDb,
} from "./create-link-support";

export type ShortCodeFns = {
  generateShortCode: GenerateShortCode;
  generateUniqueShortCode: GenerateUniqueShortCode;
  createLinkHandler: CreateLinkHandler;
};

/** Generador falso que entrega los códigos en orden y anota cuántas veces lo llamaron. */
function scripted(codes: string[]) {
  const state = { calls: 0 };
  const generate = () => {
    const code = codes[state.calls];
    state.calls += 1;
    if (code === undefined) throw new Error(`el generador falso se llamó ${state.calls} veces (solo tenía ${codes.length})`);
    return code;
  };
  return { generate, state };
}

/** exists falso: anota los códigos consultados y dice que existen los de `taken`. */
function existsIn(taken: string[], delayMs = 0) {
  const asked: string[] = [];
  const exists = async (code: string) => {
    asked.push(code);
    if (delayMs > 0) await new Promise((resolve) => setTimeout(resolve, delayMs));
    return taken.includes(code);
  };
  return { exists, asked };
}

async function expectExhausted(promise: Promise<string>) {
  let error: unknown = "<<no lanzó>>";
  try {
    const value = await promise;
    error = `<<devolvió ${value}>>`;
  } catch (e) {
    error = e;
  }
  expect(error, "lanza un Error (plan §5.1)").toBeInstanceOf(Error);
  expect((error as Error).message, "mensaje exacto SHORT_CODE_EXHAUSTED (plan §5.1)").toBe("SHORT_CODE_EXHAUSTED");
}

function createWith(fns: ShortCodeFns, db: TestDb, longUrl: string, generateCode?: () => string) {
  return call(
    fns.createLinkHandler(postRequest({ longUrl, description: "Prueba de código" }), {
      db,
      adminUser: ADMIN_USER,
      adminKey: ADMIN_KEY,
      now: () => FIXED_NOW,
      ...(generateCode ? { generateCode } : {}),
    }),
  );
}

const TAKEN = "aB3xY9";

export const shortCodeCases: Case<ShortCodeFns>[] = [
  // ---------- TC-036: forma de los códigos (A-001, A-002) ----------
  {
    name: "TC-036 — 1000 códigos generados: todos tienen exactamente 6 caracteres y solo de a-z, A-Z y 0-9",
    run: async (fns) => {
      const bad: unknown[] = [];
      for (let i = 0; i < 1000; i += 1) {
        const code: unknown = fns.generateShortCode();
        if (typeof code !== "string" || !SHORT_CODE_RE.test(code)) bad.push(code);
      }
      expect(bad, "códigos que no tienen 6 caracteres de a-z, A-Z y 0-9").toStrictEqual([]);
    },
  },
  {
    name: "TC-036 (azar) — en 1000 códigos aparecen los 62 caracteres del alfabeto y casi todos los códigos son distintos",
    run: async (fns) => {
      const codes = Array.from({ length: 1000 }, () => String(fns.generateShortCode()));
      const used = [...new Set(codes.join(""))].sort().join("");
      expect(used, "caracteres usados = el alfabeto completo de A-002").toBe([...SHORT_CODE_ALPHABET].sort().join(""));
      // 1000 códigos entre 62^6 (unos 56 800 millones): la probabilidad de 6 o más repetidos es despreciable.
      expect(new Set(codes).size, "códigos distintos entre 1000").toBeGreaterThanOrEqual(995);
    },
  },
  {
    name: "TC-036 (servidor) — 20 enlaces creados sin generateCode en deps: todos con código de 6 de a-z, A-Z, 0-9 y distintos",
    run: (fns) =>
      withDb(async (db) => {
        const statuses: number[] = [];
        for (let i = 0; i < 20; i += 1) {
          statuses.push((await createWith(fns, db, `https://ejemplo.com/codigo/${i}`)).status);
        }
        expect(statuses, "los 20 responden 201").toStrictEqual(Array(20).fill(201));
        const codes = (await readLinks(db)).map((r) => r.shortCode);
        expect(codes.length, "20 enlaces guardados").toBe(20);
        expect(codes.filter((c) => !SHORT_CODE_RE.test(c)), "códigos con otra forma").toStrictEqual([]);
        expect(new Set(codes).size, "20 códigos distintos").toBe(20);
      }),
  },

  // ---------- TC-035 (unidad): generateUniqueShortCode ----------
  {
    name: "TC-035 (unidad) — si el primer código no existe, lo devuelve y genera una sola vez",
    run: async (fns) => {
      const { generate, state } = scripted(["Qw7Er6"]);
      const { exists, asked } = existsIn([]);
      expect(await fns.generateUniqueShortCode({ generate, exists }), "código devuelto").toBe("Qw7Er6");
      expect(state.calls, "veces que generó").toBe(1);
      expect([...new Set(asked)], "códigos consultados con exists").toStrictEqual(["Qw7Er6"]);
    },
  },
  {
    name: "TC-035 (unidad) — generación forzada a repetir un código existente: genera otro y devuelve el nuevo",
    run: async (fns) => {
      const { generate, state } = scripted([TAKEN, "Zz9Yy8"]);
      const { exists, asked } = existsIn([TAKEN]);
      expect(await fns.generateUniqueShortCode({ generate, exists }), "código devuelto").toBe("Zz9Yy8");
      expect(state.calls, "veces que generó").toBe(2);
      expect([...new Set(asked)], "códigos consultados con exists, en orden").toStrictEqual([TAKEN, "Zz9Yy8"]);
    },
  },
  {
    name: "TC-035 (unidad, límite) — por defecto 5 intentos: 4 existentes y el 5.º libre devuelve el 5.º",
    run: async (fns) => {
      const { generate, state } = scripted(["aaaaa1", "aaaaa2", "aaaaa3", "aaaaa4", "Free05", "Free06"]);
      const { exists } = existsIn(["aaaaa1", "aaaaa2", "aaaaa3", "aaaaa4"]);
      expect(await fns.generateUniqueShortCode({ generate, exists }), "código devuelto").toBe("Free05");
      expect(state.calls, "veces que generó").toBe(5);
    },
  },
  {
    name: "TC-035 (unidad, límite) — por defecto 5 intentos: 5 existentes lanza SHORT_CODE_EXHAUSTED sin probar un 6.º",
    run: async (fns) => {
      const { generate, state } = scripted(["aaaaa1", "aaaaa2", "aaaaa3", "aaaaa4", "aaaaa5", "Free06"]);
      const { exists } = existsIn(["aaaaa1", "aaaaa2", "aaaaa3", "aaaaa4", "aaaaa5"]);
      await expectExhausted(fns.generateUniqueShortCode({ generate, exists }));
      expect(state.calls, "veces que generó").toBe(5);
    },
  },
  {
    name: "TC-035 (unidad, límite) — maxAttempts 2: 1 existente y el 2.º libre devuelve el 2.º",
    run: async (fns) => {
      const { generate } = scripted(["aaaaa1", "Free02", "Free03"]);
      const { exists } = existsIn(["aaaaa1"]);
      expect(await fns.generateUniqueShortCode({ generate, exists, maxAttempts: 2 }), "código devuelto").toBe("Free02");
    },
  },
  {
    name: "TC-035 (unidad, límite) — maxAttempts 2: 2 existentes lanza SHORT_CODE_EXHAUSTED tras 2 intentos",
    run: async (fns) => {
      const { generate, state } = scripted(["aaaaa1", "aaaaa2", "Free03"]);
      const { exists } = existsIn(["aaaaa1", "aaaaa2"]);
      await expectExhausted(fns.generateUniqueShortCode({ generate, exists, maxAttempts: 2 }));
      expect(state.calls, "veces que generó").toBe(2);
    },
  },
  {
    name: "TC-035 (unidad) — exists asíncrono que tarda: espera su respuesta (existe y luego no existe)",
    run: async (fns) => {
      const { generate } = scripted([TAKEN, "Zz9Yy8"]);
      const { exists, asked } = existsIn([TAKEN], 5);
      expect(await fns.generateUniqueShortCode({ generate, exists }), "código devuelto").toBe("Zz9Yy8");
      expect([...new Set(asked)], "códigos consultados con exists").toStrictEqual([TAKEN, "Zz9Yy8"]);
    },
  },

  // ---------- TC-035 (servidor): createLinkHandler con un generador falso (CA-11) ----------
  {
    name: "TC-035 — generación forzada a repetir un código existente: el enlace nuevo queda con otro código, distinto de todos",
    run: (fns) =>
      withDb(async (db) => {
        const first = await createWith(fns, db, "https://ejemplo.com/primero", () => TAKEN);
        expect(first.status, "el primer enlace se crea con aB3xY9").toBe(201);
        const { generate } = scripted([TAKEN, "Zz9Yy8"]);
        const second = await createWith(fns, db, "https://ejemplo.com/segundo", generate);
        expect(second.status, "código HTTP del segundo (plan §5.4)").toBe(201);
        expect(JSON.parse(second.text), "cuerpo exacto del segundo (plan §5.4)").toStrictEqual({
          shortCode: "Zz9Yy8",
          shortUrl: `${ORIGIN}/Zz9Yy8`,
          longUrl: "https://ejemplo.com/segundo",
          description: "Prueba de código",
        });
        const rows = (await readLinks(db)).map((r) => [r.shortCode, r.longUrl]).sort();
        expect(rows, "enlaces guardados (CA-11)").toStrictEqual([
          ["Zz9Yy8", "https://ejemplo.com/segundo"],
          [TAKEN, "https://ejemplo.com/primero"],
        ]);
      }),
  },
  {
    name: "TC-035 (mayúsculas) — con aB3xY9 guardado, el código ab3xy9 es distinto y se usa en el primer intento",
    run: (fns) =>
      withDb(async (db) => {
        expect((await createWith(fns, db, "https://ejemplo.com/primero", () => TAKEN)).status, "primer enlace").toBe(201);
        const { generate, state } = scripted(["ab3xy9", "Qw7Er6"]);
        const second = await createWith(fns, db, "https://ejemplo.com/segundo", generate);
        expect(second.status, "código HTTP del segundo").toBe(201);
        expect(JSON.parse(second.text).shortCode, "shortCode del segundo (distingue mayúsculas, plan §5.3)").toBe("ab3xy9");
        expect(state.calls, "veces que generó").toBe(1);
      }),
  },
  {
    name: "TC-035 (agotado) — el generador repite siempre un código existente: 500 INTERNAL_ERROR y sigue 1 enlace",
    run: (fns) =>
      withDb(async (db) => {
        expect((await createWith(fns, db, "https://ejemplo.com/primero", () => TAKEN)).status, "primer enlace").toBe(201);
        const result = await createWith(fns, db, "https://ejemplo.com/segundo", () => TAKEN);
        expectRejection(result, 500, { error: "INTERNAL_ERROR" });
        const rows = (await readLinks(db)).map((r) => [r.shortCode, r.longUrl]);
        expect(rows, "no se guardó nada nuevo (plan §5.4)").toStrictEqual([[TAKEN, "https://ejemplo.com/primero"]]);
      }),
  },
];
