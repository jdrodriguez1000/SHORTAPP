// Pedir el código: de la pantalla al correo (VS-002, lotes 4 a 6, pasos P-4 a P-6; F-003 y F-004 estado 1).
// Contrato y detalle de cada escenario: request-code-checks.ts; límite de envíos, request-code-limit-checks.ts;
// pantalla para escribir el código, request-code-step2-checks.ts.
// Estado limpio y carpeta de correos: access-support.ts.
// Antes de cada prueba se vacían las tablas de acceso (plan §5.8). Nunca corre contra BASE_URL ni llama a Resend.
// TC-076 lo corre el Manager (plan §3 P-4).
import { test } from "@playwright/test";
import { resetAccessTables } from "./access-support";
import * as checks from "./request-code-checks";
import * as limits from "./request-code-limit-checks";
import * as step2 from "./request-code-step2-checks";

test.skip(!!process.env.BASE_URL, "Necesita la base y la carpeta de correos de pruebas (plan §5.8).");
test.beforeEach(async () => {
  await resetAccessTables();
});

test.describe("Pedir el código (P-4)", () => {
  test("TC-058 — con el correo autorizado: mensaje neutro exacto y 1 correo con un código de 6 dígitos, guardado como huella", async ({
    page,
  }) => {
    await checks.scenarioAuthorizedRequest(page, "click");
  });

  test("TC-058 — recargar después de pedir el código vuelve al paso 1 vacío y no pide otro", async ({ page }) => {
    await checks.scenarioReloadAfterRequest(page);
  });

  for (const width of [1366, 320]) {
    for (const scheme of ["light", "dark"] as const) {
      test(`TC-058 — el mensaje neutro es un aviso info (${width} px, ${scheme}): colores, franja, icono y ancho`, async ({
        page,
      }) => {
        await checks.scenarioInfoAlertStyle(page, width, scheme);
      });
    }
  }

  test("TC-067 — con dueno@gmail: mensaje exacto de correo inválido, sigue en la pantalla de entrada y no se guarda nada", async ({
    page,
  }) => {
    await checks.scenarioInvalidEmail(page, "click", "dueno@gmail");
  });

  test("TC-067 — solo espacios: se envía tal cual y recibe el mismo error", async ({ page }) => {
    await checks.scenarioInvalidEmail(page, "enter", "   ");
  });

  test("TC-067 — estado 3: borde rojo de 2 px y mensaje con icono bajo Correo", async ({ page }) => {
    await checks.scenarioInvalidEmailStyle(page);
  });

  for (const width of [1366, 320]) {
    test(`TC-067 — estado 4, correo de 255 caracteres a ${width} px: mismo error y el campo no se ensancha`, async ({
      page,
    }) => {
      await checks.scenarioLongEmail(page, width);
    });
  }

  test("TC-067 — el error de correo sigue visible mientras se escribe y se borra", async ({ page }) => {
    await checks.scenarioMessageStaysWhileTyping(page, "fieldError");
  });

  test("TC-067 — al enviar otra vez desaparece el error de correo", async ({ page }) => {
    await checks.scenarioResubmitClears(page, "fieldError");
  });

  for (const how of ["click", "enter"] as const) {
    test(`TC-058 — estado 2, enviado con ${how}: "Enviando…" y ni otro clic ni otro Enter mandan otra petición`, async ({
      page,
    }) => {
      await checks.scenarioSending(page, how);
    });
  }

  test("TC-105 — falla el envío (503): error general exacto, sin mensaje neutro ni pantalla del código, foco en el botón", async ({
    page,
  }) => {
    await checks.scenarioGeneralError(page, checks.SEND_FAILED_MOCK, "click");
  });

  test("TC-105 — falla el envío tras Enter en Correo: el foco queda en Enviar código", async ({ page }) => {
    await checks.scenarioGeneralError(page, checks.SEND_FAILED_MOCK, "enter");
  });

  const others: { name: string; mock: checks.Mock }[] = [
    { name: "error del servidor (500)", mock: { status: 500, body: { error: "INTERNAL_ERROR" } } },
    { name: "cuerpo rechazado (400 INVALID_BODY)", mock: { status: 400, body: { error: "INVALID_BODY" } } },
    { name: "sin conexión", mock: "abort" },
  ];
  for (const other of others) {
    test(`TC-105 — ${other.name}: el mismo error general`, async ({ page }) => {
      await checks.scenarioGeneralError(page, other.mock, "click");
    });
  }

  test("TC-105 — el error general es un aviso de peligro debajo del formulario", async ({ page }) => {
    await checks.scenarioGeneralErrorStyle(page);
  });

  test("TC-105 — el error general sigue visible mientras se escribe y se borra", async ({ page }) => {
    await checks.scenarioMessageStaysWhileTyping(page, "generalError");
  });

  test("TC-105 — al enviar otra vez desaparece el error general", async ({ page }) => {
    await checks.scenarioResubmitClears(page, "generalError");
  });
});

test.describe("Límite de envíos en pantalla (P-5)", () => {
  for (const how of ["click", "enter"] as const) {
    test(`TC-072 — pedir dos veces seguidas con el autorizado (${how}): aviso de espera exacto y no sale otro correo`, async ({
      page,
    }) => {
      await limits.scenarioSecondRequestTooSoon(page, how);
    });
  }

  for (const alert of limits.LIMITS) {
    for (const how of ["click", "enter"] as const) {
      test(`${alert.tc} — estado ${alert.state} (429 ${alert.error}, ${how}): aviso exacto en el paso 1 y foco en Enviar código`, async ({
        page,
      }) => {
        await limits.scenarioLimitAlert(page, alert, how);
      });
    }

    for (const width of [1366, 320]) {
      for (const scheme of ["light", "dark"] as const) {
        test(`${alert.tc} — estado ${alert.state} es un aviso warning debajo del formulario (${width} px, ${scheme})`, async ({
          page,
        }) => {
          await limits.scenarioLimitAlertStyle(page, alert, width, scheme);
        });
      }
    }

    test(`${alert.tc} — estado ${alert.state}: el aviso sigue visible mientras se escribe y se borra`, async ({ page }) => {
      await limits.scenarioLimitStaysWhileTyping(page, alert);
    });

    test(`${alert.tc} — estado ${alert.state}: al enviar otra vez desaparece el aviso`, async ({ page }) => {
      await limits.scenarioLimitResubmit(page, alert);
    });
  }

  test("TC-072 — un mensaje a la vez: cada respuesta reemplaza el aviso o el error anterior", async ({ page }) => {
    await limits.scenarioOneMessageAtATime(page);
  });

  // §5.10 punto 4: un 429 que no es de los tres límites es "cualquier otra respuesta". Pasa antes del código.
  test("TC-105 — 429 con un código desconocido: el error general", async ({ page }) => {
    await checks.scenarioGeneralError(page, { status: 429, body: { error: "TOO_MANY_REQUESTS" } }, "click");
  });
});

test.describe("Pantalla para escribir el código (P-6)", () => {
  for (const how of ["click", "enter"] as const) {
    test(`TC-058 — completo (${how}), autorizado con mayúsculas y espacios: correo sin extremos, Cambiar correo, foco en Código de acceso y 1 correo`, async ({
      page,
    }) => {
      await step2.scenarioFullRequest(page, how);
    });
  }

  test("TC-058 — el correo que se muestra es el de la respuesta 200", async ({ page }) => {
    await step2.scenarioShowsResponseEmail(page);
  });

  test("TC-058 — pantalla del código vacía (F-004 estado 1): estructura, textos y controles", async ({ page }) => {
    await step2.scenarioStepTwoStructure(page);
  });

  test("TC-058 — atributos de Código de acceso", async ({ page }) => {
    await step2.scenarioCodeAttributes(page);
  });

  test("TC-058 — Código de acceso no filtra, no recorta y no valida al escribir, borrar ni salir", async ({ page }) => {
    await step2.scenarioCodeIsNotFiltered(page);
  });

  for (const how of ["click", "enter"] as const) {
    test(`TC-058 — Entrar (${how}) no recarga, no cambia la dirección ni vuelve al paso 1`, async ({ page }) => {
      await step2.scenarioSignInStaysOnScreen(page, how);
    });
  }

  for (const [width, scheme] of [
    [1366, "light"],
    [1366, "dark"],
    [640, "light"],
    [639, "light"],
    [320, "light"],
    [320, "dark"],
  ] as const) {
    test(`TC-058 — dibujo de la pantalla del código (${width} px, ${scheme})`, async ({ page }) => {
      await step2.scenarioStepTwoStyle(page, width, scheme);
    });
  }

  test("TC-061 — con otro correo se ve lo mismo que con el autorizado y no se escribe ningún correo", async ({ page }) => {
    await step2.scenarioOtherEmailLooksTheSame(page);
  });

  for (const [width, height] of [
    [1366, 768],
    [320, 568],
  ] as const) {
    test(`TC-058 — estado 10, correo de 254 caracteres a ${width} px: dentro de su tarjeta y sin desplazamiento horizontal`, async ({
      page,
    }) => {
      await step2.scenarioLongEmailStepTwo(page, width, height);
    });
  }

  for (const how of ["click", "Enter", "Space"] as const) {
    test(`TC-058 — estado 11, Cambiar correo con ${how}: correo escrito, cursor al final, sin peticiones y código vacío`, async ({
      page,
    }) => {
      await step2.scenarioChangeEmail(page, how);
    });
  }

  test("TC-058 — estado 11: un error anterior no reaparece al volver", async ({ page }) => {
    await step2.scenarioChangeEmailAfterError(page);
  });

  test("TC-058 — estado 11: Cambiar correo no anula el código pendiente ni envía otro", async ({ page }) => {
    await step2.scenarioChangeEmailKeepsPendingCode(page);
  });
});

test.describe("Ruta de pedir el código: encabezados y respuestas (P-4)", () => {
  test("TC-075 — aviso de espera: 429 con los 4 encabezados, sin correo nuevo ni cambio en el código (P-5)", async ({
    request,
  }) => {
    await limits.scenarioTooSoonHeaders(request);
  });

  test("TC-075 — la pantalla de entrada lleva los 4 encabezados de seguridad", async ({ request }) => {
    await checks.scenarioLoginPageHeaders(request);
  });

  test("TC-075 — respuesta aceptada con el correo autorizado: 200, encabezados, 1 correo y 1 código", async ({
    request,
  }) => {
    await checks.scenarioAcceptedAuthorized(request);
  });

  test("TC-075 — respuesta aceptada con otro correo: 200 neutro, encabezados, sin correo ni código", async ({
    request,
  }) => {
    await checks.scenarioAcceptedOther(request);
  });

  test("TC-075 — formato inválido: 400 INVALID_EMAIL con encabezados y sin guardar nada", async ({ request }) => {
    await checks.scenarioRejectedInvalidEmail(request);
  });

  const bodies: { name: string; kind: checks.BadBody }[] = [
    { name: "texto plano", kind: "textPlain" },
    { name: "formulario de otro sitio", kind: "form" },
    { name: "JSON roto", kind: "brokenJson" },
  ];
  for (const body of bodies) {
    test(`TC-075 — ${body.name}: 400 INVALID_BODY con encabezados y sin guardar nada`, async ({ request }) => {
      await checks.scenarioRejectedBody(request, body.kind);
    });
  }
});
