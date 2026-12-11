// Pruebas de aceptación del límite de envíos contra requestAccessCodeHandler y createTestDb()
// (VS-002, lote 5, paso P-5). Los casos están en request-code-limits-cases.ts.
// TC del paso: TC-065 (parte del límite), TC-069 a TC-071, TC-102, TC-103 y TC-108.
// Rojo esperado antes del código (plan §3 P-5): un segundo pedido inmediato responde 200 y envía otro correo.
import { beforeAll, describe, it } from "vitest";
import { requestAccessCodeHandler } from "@/server/auth/request-access-code-handler";
import { limitCases, prepareSharedDb, prepareSpareDb } from "./request-code-limits-cases";

describe("Límite de envíos de códigos (plan VS-002 §3 P-5, §5.3, §5.4)", () => {
  // Una base por hook, cada una con su propio hookTimeout (vitest.config.mts, L-059).
  beforeAll(prepareSharedDb);
  beforeAll(prepareSpareDb);

  for (const testCase of limitCases) {
    it(testCase.name, () => testCase.run({ requestAccessCodeHandler }));
  }
});
