// Pruebas de aceptación de "Entrar con el código" contra verifyAccessCodeHandler y createTestDb()
// (VS-002, lote 7, paso P-7). Los casos están en verify-code-cases.ts.
// TC del paso: TC-082 a TC-087, TC-094, TC-099, TC-068 y TC-107.
// Rojo esperado antes del código (plan §3 P-7): verifyAccessCodeHandler no existe.
import { beforeAll, describe, it } from "vitest";
import { requestAccessCodeHandler } from "@/server/auth/request-access-code-handler";
import { verifyAccessCodeHandler } from "@/server/auth/verify-access-code-handler";
import { prepareSharedDb, prepareSpareDb, verifyCodeCases } from "./verify-code-cases";

describe("Entrar con el código (plan VS-002 §3 P-7, §5.4)", () => {
  // Una base por hook, cada una con su propio hookTimeout (vitest.config.mts).
  beforeAll(prepareSharedDb);
  beforeAll(prepareSpareDb);

  for (const testCase of verifyCodeCases) {
    it(testCase.name, () => testCase.run({ requestAccessCodeHandler, verifyAccessCodeHandler }));
  }
});
