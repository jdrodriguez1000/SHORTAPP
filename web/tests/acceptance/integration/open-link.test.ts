// Pruebas de aceptación de "Abrir la dirección corta" contra openShortLinkHandler y createTestDb()
// (VS-001, lote 7, paso P-9). Los casos están en open-link-cases.ts.
// TC del paso en integración: TC-042 a TC-046, TC-057 y el estado 3 de F-002 (TC-041 y TC-056 son E2E:
// e2e/open-link.spec.ts).
// Rojo esperado antes del código (plan §3 P-9): openShortLinkHandler no existe, así que el archivo no carga
// (no hay 307 ni 404). Con un sustituto vacío del mismo tipo, cada caso falla en su aserción de contrato.
import { beforeAll, describe, it } from "vitest";
import { createLinkHandler } from "@/server/links/create-link-handler";
import { openShortLinkHandler } from "@/server/links/open-short-link-handler";
import { prepareOwnDbs, prepareSharedDb } from "./create-link-support";
import { openLinkCases } from "./open-link-cases";

describe("GET /{shortCode} — openShortLinkHandler (plan VS-001 §5.4)", () => {
  beforeAll(prepareSharedDb);
  // Los 2 casos del estado 3 (la base cerrada) usan cada uno su propia base: una por beforeAll (D-037, T-018).
  beforeAll(() => prepareOwnDbs(1));
  beforeAll(() => prepareOwnDbs(1));

  for (const testCase of openLinkCases) {
    it(testCase.name, () => testCase.run({ createLinkHandler, openShortLinkHandler }));
  }
});
