// Pruebas de aceptación del código corto (VS-001, lote 5, paso P-6): TC-035 y TC-036.
// Los casos están en short-code-cases.ts.
import { beforeAll, describe, it } from "vitest";
import { generateShortCode, generateUniqueShortCode } from "@/server/links/short-code";
import { createLinkHandler } from "@/server/links/create-link-handler";
import { prepareSharedDb } from "./create-link-support";
import { shortCodeCases } from "./short-code-cases";

describe("Código corto — generateShortCode, generateUniqueShortCode y createLinkHandler (plan VS-001 §5.1)", () => {
  beforeAll(prepareSharedDb);

  for (const testCase of shortCodeCases) {
    it(testCase.name, () => testCase.run({ generateShortCode, generateUniqueShortCode, createLinkHandler }));
  }
});
