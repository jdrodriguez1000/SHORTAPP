// Ver la dirección corta y copiarla (VS-001, lote 6, paso P-7). F-001: TC-001 (CA-3), TC-004 (CA-4), TC-013 (CA-5),
// TC-017 (CA-7); estados 4 a 9, 11, 12 y 13 de §5.2; transiciones de §5.6; "Enter en Descripción" de §5.1.
// Rojo esperado antes del código (plan §3 P-7): el envío no hace nada, así que no sale el POST a /api/links,
// no aparece short-url-result, ni long-url-error, ni general-error-alert, y el botón nunca dice "Acortando…".
// Usuario y clave: siempre process.env.ADMIN_USER y process.env.ADMIN_KEY (plan §5.6).
// Las direcciones que se crean de verdad son únicas por corrida (plan §5.6).
import { test } from "@playwright/test";
import {
  GENERAL_ERROR_CASES,
  REJECT_CASES,
  scenarioCopyFails,
  scenarioEnterOnDescriptionCreates,
  scenarioFieldErrorStyle,
  scenarioFieldErrorsPersistWhileTyping,
  scenarioGeneralError,
  scenarioGeneralErrorPersistsWhileTyping,
  scenarioGeneralErrorStyle,
  scenarioNewSubmitClearsFieldErrors,
  scenarioNewSubmitClearsGeneralError,
  scenarioNewSubmitClearsResult,
  scenarioReject,
  scenarioResultLayout,
  scenarioSending,
  scenarioTc001,
  scenarioTc004Copy,
  scenarioTc004CopyTwice,
} from "./shorten-checks";
import {
  scenarioDuplicate,
  scenarioDuplicatePersistsWhileTyping,
  scenarioDuplicateStyle,
  scenarioGeneralErrorByEnter,
  scenarioNewSubmitClearsDuplicate,
} from "./shorten-duplicate-checks";

test.describe("Acortar y ver la dirección corta (P-7)", () => {
  test("TC-001 — acortar https://ejemplo.com/articulo con «Artículo de prueba»: se ve la shortUrl = dirección de la app + / + 6 caracteres de a-z, A-Z, 0-9, los campos quedan vacíos y el foco en Copiar", async ({
    page,
  }) => {
    await scenarioTc001(page);
  });

  test("TC-004 — pulsar Copiar deja en el portapapeles exactamente la shortUrl mostrada, aparece «Dirección corta copiada.» y el foco sigue en Copiar", async ({
    page,
  }) => {
    await scenarioTc004Copy(page);
  });

  test("TC-004 — pulsar Copiar otra vez vuelve a copiar la shortUrl y la confirmación sigue visible (estado 13)", async ({
    page,
  }) => {
    await scenarioTc004CopyTwice(page);
  });

  test("estado 13 — si el portapapeles rechaza la escritura, no aparece la confirmación", async ({ page }) => {
    await scenarioCopyFails(page);
  });
});

test.describe("Errores de campo (P-7)", () => {
  test("TC-013 — Dirección vacía: 400 VALIDATION_FAILED exacto, mensaje de formato inválido bajo Dirección larga, foco en ella y sin resultado", async ({
    page,
  }) => {
    await scenarioReject(page, "tc013");
  });

  test("TC-017 — Descripción vacía: 400 VALIDATION_FAILED exacto, mensaje de descripción obligatoria bajo Descripción, foco en ella y sin resultado", async ({
    page,
  }) => {
    await scenarioReject(page, "tc017");
  });

  for (const key of ["state5", "state6", "state7", "state8", "state9"] as const) {
    test(`${REJECT_CASES[key].name}: 400 exacto, mensaje exacto bajo cada campo con error, lo escrito se conserva y el foco va al primer campo con error`, async ({
      page,
    }) => {
      await scenarioReject(page, key);
    });
  }

  test("estado 9 — con Enter en Descripción y los dos campos vacíos: envía igual que Acortar y muestra los dos mensajes", async ({
    page,
  }) => {
    await scenarioReject(page, "state9", "enter");
  });

  test("estados 5 a 9 — el campo con error lleva borde rojo de 2 px y el otro conserva su borde de 1 px (modo claro)", async ({
    page,
  }) => {
    await scenarioFieldErrorStyle(page);
  });

  test("los mensajes de campo siguen visibles mientras se escribe y se borra, sin enviar nada", async ({ page }) => {
    await scenarioFieldErrorsPersistWhileTyping(page);
  });
});

test.describe("Enviando (estado 4)", () => {
  test("estado 4 — con la respuesta retenida: «Acortando…», aria-busy y aria-disabled, foco en el botón, y ni otro clic ni Enter mandan otra petición", async ({
    page,
  }) => {
    await scenarioSending(page);
  });

  test("Enter en Descripción envía igual que Acortar: pasa por «Acortando…», crea el enlace y muestra la descripción guardada", async ({
    page,
  }) => {
    await scenarioEnterOnDescriptionCreates(page);
  });
});

test.describe("Error general (estado 11)", () => {
  for (const key of Object.keys(GENERAL_ERROR_CASES) as (keyof typeof GENERAL_ERROR_CASES)[]) {
    test(`estado 11 — ${GENERAL_ERROR_CASES[key].name}: error general exacto con role=alert, foco en Acortar y los campos conservan lo escrito`, async ({
      page,
    }) => {
      await scenarioGeneralError(page, key);
    });
  }

  test("estado 11 — el error general es un Alert danger: borde de 1 px con el izquierdo de 4 px y colores de peligro (modo claro)", async ({
    page,
  }) => {
    await scenarioGeneralErrorStyle(page);
  });

  test("el error general sigue visible mientras se escribe y se borra, sin enviar nada", async ({ page }) => {
    await scenarioGeneralErrorPersistsWhileTyping(page);
  });
});

test.describe("Nuevo envío borra el resultado o el aviso anterior (F-001 §5.6)", () => {
  test("nuevo envío tras un resultado: el resultado desaparece al pulsar Acortar, antes de la respuesta", async ({
    page,
  }) => {
    await scenarioNewSubmitClearsResult(page, false);
  });

  test("nuevo envío tras copiar: el resultado y «Dirección corta copiada.» desaparecen al pulsar Acortar", async ({
    page,
  }) => {
    await scenarioNewSubmitClearsResult(page, true);
  });

  test("nuevo envío tras el error general: el aviso desaparece al pulsar Acortar, antes de la respuesta", async ({
    page,
  }) => {
    await scenarioNewSubmitClearsGeneralError(page);
  });

  test("nuevo envío tras errores de campo: los mensajes desaparecen al pulsar Acortar, antes de la respuesta", async ({
    page,
  }) => {
    await scenarioNewSubmitClearsFieldErrors(page);
  });
});

// Lote 7, paso P-8: estado 10 "Aviso: dirección repetida" (F-001 §5.2; plan §5.5 punto 4) y, aprobadas por el usuario
// para este lote, "nuevo envío tras el aviso" (F-001 §5.6) y "foco en Acortar tras un error general enviado con Enter".
// Rojo esperado antes del código (plan §3 P-8): la dirección repetida responde 500 (no 409) y la pantalla muestra el
// error general en lugar del aviso. La prueba de Enter + error general pasa antes del código (el comportamiento existe
// desde P-7): se justifica en el reporte del tester del lote 7.
test.describe("Aviso de dirección repetida (estado 10, P-8)", () => {
  test("estado 10 — acortar otra vez una dirección guardada: 409 DUPLICATE_LONG_URL exacto, aviso exacto de CA-9 con role=status y la primera frase en negrita, foco en Dirección larga, campos con lo escrito y sin resultado", async ({
    page,
  }) => {
    await scenarioDuplicate(page, "click");
  });

  test("estado 10 — con Enter en Descripción: envía igual que Acortar y muestra el aviso, con el foco en Dirección larga", async ({
    page,
  }) => {
    await scenarioDuplicate(page, "enter");
  });

  test("estado 10 — el aviso es un Alert warning: borde de 1 px con el izquierdo de 4 px, colores de advertencia y solo la primera frase en negrita (modo claro)", async ({
    page,
  }) => {
    await scenarioDuplicateStyle(page);
  });

  test("el aviso de repetida sigue visible mientras se escribe y se borra, sin enviar nada", async ({ page }) => {
    await scenarioDuplicatePersistsWhileTyping(page);
  });

  test("nuevo envío tras el aviso de repetida: el aviso desaparece al pulsar Acortar, antes de la respuesta", async ({
    page,
  }) => {
    await scenarioNewSubmitClearsDuplicate(page);
  });

  test("estado 11 — error general enviado con Enter en Descripción: el foco queda en Acortar", async ({ page }) => {
    await scenarioGeneralErrorByEnter(page);
  });
});

test.describe("Resultado en cada ancho (F-001 §5.5)", () => {
  for (const width of [1366, 640, 639, 320]) {
    test(`a ${width} px la dirección corta va en letra monoespaciada de su tamaño, no se corta, y Copiar va según su tramo`, async ({
      page,
    }) => {
      await scenarioResultLayout(page, width);
    });
  }
});
