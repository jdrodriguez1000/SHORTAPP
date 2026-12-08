// Escenarios del aviso de dirección repetida en el panel (VS-001, lote 7, paso P-8) y del foco tras un error general
// enviado con Enter (estado 11, aprobado por el usuario para este lote). Los usan shorten.spec.ts y
// duplicate-open.captures.spec.ts. Están en un módulo aparte para correrlos también contra una referencia y contra
// daños a propósito (autorrevisión del tester, punto 9), sin repetirlos.
// Contrato: plan VS-001 §3 P-8, §5.4 (fila 409), §5.5 (duplicate-alert, role="status", <strong> con la primera frase;
// "Comportamiento del envío" puntos 1, 4, 5 y 6) y §6.1 (texto de CA-9); F-001 §5.2 (estados 10 y 11), §5.6 ("Nuevo
// envío tras un resultado o aviso"); maqueta aprobada _project/design/F-001/mockup.html (.alert, .alert-warning).
// Caracteres especiales por su código (la herramienta de edición convierte los escapes "\u" en el carácter real):
// A_ACUTE = U+00E1, O_ACUTE = U+00F3.
// Datos: cada dirección que se crea de verdad es única por corrida (plan §5.6).
import { expect, type Page } from "@playwright/test";
import {
  type Submit,
  answerNextPost,
  createViaForm,
  expectGeneralError,
  expectPostCount,
  expectPostSent,
  expectSendingState,
  expectSuccessState,
  expectUi,
  fillForm,
  holdLinkPosts,
  idleUi,
  openReadyPanel,
  submitForm,
  trackLinkPosts,
  withRun,
} from "./shorten-checks";
import { descriptionInput, longUrlInput } from "./shorten-form-checks";

const A_ACUTE = String.fromCharCode(0x00e1);
const O_ACUTE = String.fromCharCode(0x00f3);

// Texto exacto del aviso (plan §6.1, CA-9); la primera frase va en negrita.
export const DUPLICATE_STRONG = `Esta direcci${O_ACUTE}n larga ya est${A_ACUTE} guardada.`;
export const MSG_DUPLICATE = `${DUPLICATE_STRONG} No se cre${O_ACUTE} un enlace nuevo.`;

type Values = { longUrl: string; description: string };

/**
 * Lo que se ve del aviso, leído en una sola vez (document.querySelector: sin el shadow DOM de Next). El texto se lee
 * sin los iconos aria-hidden y con los espacios normalizados (plan §6).
 */
async function readDuplicateAlert(page: Page) {
  return page.evaluate(() => {
    const norm = (t: string | null) => (t ?? "").replace(/\s+/g, " ").trim();
    const alert = document.querySelector('[data-testid="duplicate-alert"]');
    const visible = (el: Element) => {
      const copy = el.cloneNode(true) as Element;
      copy.querySelectorAll('[aria-hidden="true"]').forEach((n) => n.remove());
      return norm(copy.textContent);
    };
    return {
      text: alert ? visible(alert) : null,
      role: alert?.getAttribute("role") ?? null,
      strong: alert ? Array.from(alert.querySelectorAll("strong"), (s) => norm(s.textContent)) : [],
      roleAlert: document.querySelectorAll('[role="alert"]').length,
    };
  });
}

/**
 * Estado 10 "Aviso: dirección repetida" (F-001 §5.2; plan §5.5 punto 4): aviso con el texto exacto de CA-9, role=status
 * y la primera frase en <strong>; sin resultado (tampoco la dirección corta del enlace existente), sin errores de campo
 * ni error general; los campos conservan lo escrito y el foco está en "Dirección larga".
 */
export async function expectDuplicateState(page: Page, values: Values, existingShortUrl: string): Promise<void> {
  await expectUi(
    page,
    { ...idleUi(values, "long-url-input"), duplicateAlert: 1 },
    "estado 10: un aviso de repetida, foco en Dirección larga, campos con lo escrito, sin errores, sin error general y sin resultado (plan §5.5 punto 4; F-001 §5.2)",
  );
  expect(
    await readDuplicateAlert(page),
    "aviso exacto de CA-9 con role=status, la primera frase en <strong> y ningún role=alert en la página (plan §5.5 y §6.1)",
  ).toEqual({ text: MSG_DUPLICATE, role: "status", strong: [DUPLICATE_STRONG], roleAlert: 0 });
  await expect(page.getByTestId("duplicate-alert"), "el aviso se ve").toBeVisible();
  expect(
    await page.evaluate((s) => (document.body.textContent ?? "").includes(s), existingShortUrl),
    "no se muestra la dirección corta del enlace existente (F-001 §5.2 estado 10)",
  ).toBe(false);
}

/**
 * Lleva el panel al estado 10 con una dirección real: la crea una vez (201) y la vuelve a enviar con otra descripción.
 * La respuesta del segundo envío es 409 exacto (plan §5.4). Devuelve lo escrito y la shortUrl del enlace existente.
 */
export async function reachDuplicate(page: Page, how: Submit = "click") {
  await openReadyPanel(page);
  const longUrl = withRun("https://ejemplo.com/repetida");
  const { body: first } = await createViaForm(page, { longUrl, description: "Primera vez" });
  await expectSuccessState(page, first);
  const values = { longUrl, description: "Segunda vez" };
  const tracker = trackLinkPosts(page);
  await fillForm(page, values);
  await submitForm(page, how);
  const request = await expectPostSent(tracker);
  const response = await request.response();
  expect(response, "el POST a /api/links tiene respuesta").not.toBeNull();
  expect(response!.status(), "dirección repetida: 409 (plan §5.4, CA-9)").toBe(409);
  expect(await response!.json(), "cuerpo exacto del 409 (plan §5.4); no se guarda nada").toStrictEqual({
    error: "DUPLICATE_LONG_URL",
  });
  return { values, existingShortUrl: first.shortUrl, tracker };
}

export async function scenarioDuplicate(page: Page, how: Submit = "click"): Promise<void> {
  const { values, existingShortUrl, tracker } = await reachDuplicate(page, how);
  await expectDuplicateState(page, values, existingShortUrl);
  await expectPostCount(page, tracker, 1, "un solo POST por envío");
}

/** El aviso de repetida sigue visible mientras se escribe y se borra; no hay validación al escribir (plan §5.5 punto 6). */
export async function scenarioDuplicatePersistsWhileTyping(page: Page): Promise<void> {
  const { values, existingShortUrl, tracker } = await reachDuplicate(page);
  await expectDuplicateState(page, values, existingShortUrl);
  await descriptionInput(page).focus();
  await descriptionInput(page).press("End");
  await descriptionInput(page).pressSequentially(" mas");
  await expectUi(
    page,
    { ...idleUi({ ...values, description: `${values.description} mas` }, "description-input"), duplicateAlert: 1 },
    "al escribir en Descripción, el aviso sigue visible (plan §5.5 punto 6)",
  );
  await longUrlInput(page).focus();
  await longUrlInput(page).press("End");
  await longUrlInput(page).press("Backspace");
  await expectUi(
    page,
    {
      ...idleUi({ longUrl: values.longUrl.slice(0, -1), description: `${values.description} mas` }, "long-url-input"),
      duplicateAlert: 1,
    },
    "al borrar en Dirección larga, el aviso sigue visible (plan §5.5 punto 6)",
  );
  expect((await readDuplicateAlert(page)).text, "el aviso conserva su texto").toBe(MSG_DUPLICATE);
  await expectPostCount(page, tracker, 1, "escribir y borrar no envían nada");
}

/**
 * Nuevo envío tras el aviso de repetida (F-001 §5.6; plan §5.5 punto 1): el aviso desaparece al pulsar Acortar, antes
 * de la respuesta (retenida), y con una dirección nueva se crea el enlace sin aviso.
 */
export async function scenarioNewSubmitClearsDuplicate(page: Page): Promise<void> {
  const { values, existingShortUrl } = await reachDuplicate(page);
  await expectDuplicateState(page, values, existingShortUrl);
  const next = { longUrl: withRun("https://ejemplo.com/tras-aviso"), description: "Tras el aviso" };
  await fillForm(page, next);
  const hold = await holdLinkPosts(page);
  const tracker = trackLinkPosts(page);
  await submitForm(page, "click");
  await expectPostSent(tracker);
  await expectSendingState(page, next);
  hold.release();
  const response = await tracker.requests[0].response();
  expect(response!.status(), "la dirección nueva se crea: 201").toBe(201);
  await expectSuccessState(page, await response!.json());
  await expectPostCount(page, tracker, 1, "un solo POST por envío");
}

/**
 * Estado 11 enviado con Enter en "Descripción" (F-001 §5.2 y §5.5 punto 5): el foco se queda en el botón Acortar,
 * también cuando el envío salió del campo Descripción.
 */
export async function scenarioGeneralErrorByEnter(page: Page): Promise<void> {
  await openReadyPanel(page);
  const values = { longUrl: withRun("https://ejemplo.com/error-enter"), description: "Error con Enter" };
  await answerNextPost(page, { kind: "fulfill", status: 500, body: { error: "INTERNAL_ERROR" } });
  const tracker = trackLinkPosts(page);
  await fillForm(page, values);
  await expect(descriptionInput(page), "el foco está en Descripción antes de Enter").toBeFocused();
  await submitForm(page, "enter");
  await expectPostSent(tracker);
  await expectGeneralError(page, values);
  await expectPostCount(page, tracker, 1, "un solo POST por envío");
}

// Tokens de "Grafito" en modo claro (maqueta: --color-warning-*).
const WARNING_TEXT_LIGHT = "rgb(146, 64, 14)"; // --color-warning-text #92400E
const WARNING_SURFACE_LIGHT = "rgb(255, 251, 235)"; // --color-warning-surface #FFFBEB
const WARNING_BORDER_LIGHT = "rgb(245, 158, 11)"; // --color-warning-border #F59E0B

/**
 * Aviso de repetida: Alert warning (maqueta .alert + .alert-warning): borde de 1 px con el izquierdo de 4 px en
 * color-warning-border, fondo warning-surface, texto warning-text; la primera frase en negrita y el resto no.
 */
export async function scenarioDuplicateStyle(page: Page): Promise<void> {
  await page.emulateMedia({ colorScheme: "light" });
  await scenarioDuplicate(page);
  const read = await page.evaluate(() => {
    const alert = document.querySelector('[data-testid="duplicate-alert"]')!;
    const cs = getComputedStyle(alert);
    const strong = alert.querySelector("strong");
    return {
      width: [cs.borderTopWidth, cs.borderRightWidth, cs.borderBottomWidth, cs.borderLeftWidth],
      style: [cs.borderTopStyle, cs.borderRightStyle, cs.borderBottomStyle, cs.borderLeftStyle],
      color: [cs.borderTopColor, cs.borderRightColor, cs.borderBottomColor, cs.borderLeftColor],
      background: cs.backgroundColor,
      text: cs.color,
      strongBold: strong ? Number(getComputedStyle(strong).fontWeight) >= 600 : false,
      restBold: Number(cs.fontWeight) >= 600,
    };
  });
  const four = <T>(v: T) => [v, v, v, v];
  expect(
    read,
    "Alert warning (maqueta): borde 1 px con el izquierdo de 4 px en warning-border, fondo warning-surface, texto warning-text; solo la primera frase en negrita",
  ).toEqual({
    width: ["1px", "1px", "1px", "4px"],
    style: four("solid"),
    color: four(WARNING_BORDER_LIGHT),
    background: WARNING_SURFACE_LIGHT,
    text: WARNING_TEXT_LIGHT,
    strongBold: true,
    restBold: false,
  });
}
