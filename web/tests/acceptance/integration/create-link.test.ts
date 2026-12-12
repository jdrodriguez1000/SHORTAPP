// Pruebas de aceptación de "Acortar y guardar" contra createLinkHandler y createTestDb()
// (VS-001, lote 5, paso P-6). Los casos están en create-link-cases.ts.
// TC del paso: TC-002, TC-003, TC-009 a TC-012, TC-014 a TC-016, TC-018 a TC-023, TC-037,
// TC-038, TC-047, TC-048, TC-051 a TC-055 (TC-035 y TC-036 están en short-code.test.ts).
// El acceso (TC-007 y TC-008 de VS-001) lo reemplazan TC-079 a TC-081 de session-access.test.ts (VS-002, lote 8).
import { beforeAll, describe, it } from "vitest";
import { createLinkHandler } from "@/server/links/create-link-handler";
import { createLinkCases } from "./create-link-cases";
import { prepareOwnDbs, prepareSharedDb } from "./create-link-support";

describe("POST /api/links — createLinkHandler (plan VS-001 §5.4)", () => {
  beforeAll(prepareSharedDb);
  // Los 3 casos de "la creación falla" usan cada uno su propia base: una por beforeAll (D-037, T-018), para que
  // cada base tenga su propio límite de 60 s.
  beforeAll(() => prepareOwnDbs(1));
  beforeAll(() => prepareOwnDbs(1));
  beforeAll(() => prepareOwnDbs(1));

  for (const testCase of createLinkCases) {
    it(testCase.name, () => testCase.run({ createLinkHandler }));
  }
});
