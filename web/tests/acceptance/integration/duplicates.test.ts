// Pruebas de aceptación de "Sin direcciones repetidas" contra createLinkHandler y createTestDb()
// (VS-001, lote 7, paso P-8). Los casos están en duplicates-cases.ts.
// TC del paso: TC-024 a TC-034, TC-049 y TC-050 (el estado 10 de la pantalla está en e2e/shorten.spec.ts).
// Rojo esperado antes del código (plan §3 P-8): una repetida exacta responde 500 (choca con el índice único) y las
// variantes normalizadas se guardan como enlaces nuevos. TC-029 a TC-033 pasan antes del código (justificado en el
// plan): vigilan que la normalización no junte de más.
import { beforeAll, describe, it } from "vitest";
import { createLinkHandler } from "@/server/links/create-link-handler";
import { prepareSharedDb } from "./create-link-support";
import { duplicatesCases } from "./duplicates-cases";

describe("POST /api/links — direcciones repetidas (plan VS-001 §3 P-8, §5.1.2, §5.4)", () => {
  beforeAll(prepareSharedDb);

  for (const testCase of duplicatesCases) {
    it(testCase.name, () => testCase.run({ createLinkHandler }));
  }
});
