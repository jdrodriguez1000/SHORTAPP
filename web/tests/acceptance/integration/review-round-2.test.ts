// Pruebas de aceptación de la ronda 2 de la revisión de cierre (VS-001, D-026), paso R2-1 (REV-1) contra
// createLinkHandler y createTestDb(). Los casos están en review-round-2-cases.ts.
// Rojo esperado antes del código (plan §5.1.2): las direcciones con muchas ñ dan 500 (la normalizada pasa de 2048) y
// normalizedUrl guarda %C3%B1 en vez de ñ. Pasan antes del código, como controles: 2049 caracteres (TOO_LONG lo
// decide la validación), ñ frente a %C3%B1 como 409 (las dos formas se normalizan igual), a%2Fb frente a a/b y el
// % mal formado: vigilan que decodeURI no junte de más ni lance.
import { beforeAll, describe, it } from "vitest";
import { createLinkHandler } from "@/server/links/create-link-handler";
import { prepareSharedDb } from "./create-link-support";
import { round2Cases } from "./review-round-2-cases";

describe("POST /api/links — ronda 2, REV-1: se devuelven las tildes (plan VS-001 §5.1.2, §5.4)", () => {
  beforeAll(prepareSharedDb);

  for (const testCase of round2Cases) {
    it(testCase.name, () => testCase.run({ createLinkHandler }));
  }
});
