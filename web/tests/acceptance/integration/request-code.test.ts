// Pruebas de aceptación de "Pedir un código" contra requestAccessCodeHandler y createTestDb()
// (VS-002, lote 3, paso P-3). Los casos están en request-code-cases.ts.
// TC del paso: TC-059, TC-060, TC-062 a TC-066, TC-073, TC-074 y TC-104.
// Rojo esperado antes del código (plan §3 P-3): requestAccessCodeHandler no existe.
import { beforeAll, describe, it } from "vitest";
import { requestAccessCodeHandler } from "@/server/auth/request-access-code-handler";
import { prepareSharedDb, prepareSpareDb, requestCodeCases } from "./request-code-cases";

describe("Pedir un código (plan VS-002 §3 P-3, §5.2, §5.4)", () => {
  // Una base por hook, cada una con su propio hookTimeout (vitest.config.mts).
  beforeAll(prepareSharedDb);
  beforeAll(prepareSpareDb);
  beforeAll(prepareSpareDb);

  for (const testCase of requestCodeCases) {
    it(testCase.name, () => testCase.run({ requestAccessCodeHandler }));
  }
});
