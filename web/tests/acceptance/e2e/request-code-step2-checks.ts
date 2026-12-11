// Escenarios del paso 2 de la pantalla de entrada, "escribir el código" (VS-002, lote 6, paso P-6). Los usan
// request-code.spec.ts y request-code.captures.spec.ts.
// Contrato: plan VS-002 §3 P-6, §5.9, §5.10 (puntos 2, 5, 7), §6.2; F-003 §5.2 (estados 9, 10 y 11) y §5.5;
// F-004 §5.1 y §5.2 (estado 1); maqueta _project/design/F-004/mockup.html; design-system (Button link, SentToEmail).
// En P-6 "Entrar" todavía no envía: aquí no se afirma nada sobre la petición de entrar, que llega en P-8.
// L-042: el correo autorizado no se muestra en ningún mensaje (en el portátil es real).
import { expect, type Page, type Request } from "@playwright/test";
import {
  authorizedEmail,
  listOutbox,
  newOutboxFiles,
  readAccessCodes,
  resetAccessTables,
} from "./access-support";
import { moveMouseAway } from "./capture-support";
import { emailInput, LOGIN_HEADING, openLogin } from "./login-checks";
import {
  expectCodeRequested,
  expectLoginState,
  expectOneMailAndPendingCode,
  flushRequests,
  IDLE_BUTTON,
  INVALID_EMAIL_MOCK,
  mockRoute,
  NEUTRAL_TEXT,
  submit,
  trackCodeRequests,
  type Mock,
} from "./request-code-checks";

export const CHANGE_EMAIL_BUTTON = "Cambiar correo";
export const CODE_LABEL = "Código de acceso";
export const CODE_HELP = "Los 6 números que le llegaron al correo";
export const SIGN_IN_BUTTON = "Entrar";
const SENT_TO_LABEL = "Correo";
const MARK = "<correo>";

/** Texto visible de <main> en el paso 2 recién pedido, en el orden de F-004 §5.1. */
const STEP_TWO_TEXT = [
  LOGIN_HEADING,
  NEUTRAL_TEXT,
  SENT_TO_LABEL,
  MARK,
  CHANGE_EMAIL_BUTTON,
  CODE_LABEL,
  CODE_HELP,
  SIGN_IN_BUTTON,
].join(" ");

/** 254 caracteres sin espacios (A-011), como el estado 10 de la maqueta. */
export const LONG_EMAIL_254 = `${"cuentadepruebaconnombremuylargo".repeat(8).slice(0, 244)}@gmail.com`;

const CODE_ROUTE_PATTERN = "**/api/login/code";
const VERIFY_ROUTE_PATTERN = "**/api/login/verify";

const accessCodeInput = (page: Page) => page.getByTestId("access-code-input");
const changeEmailButton = (page: Page) => page.getByTestId("change-email-button");
const signInButton = (page: Page) => page.getByTestId("sign-in-button");

const okWith = (email: string): Mock => ({ status: 200, body: { email } });

/** Peticiones que delatan un envío o una navegación: documento, fetch, XHR o ping (sin la petición centinela). */
function trackTraffic(page: Page): Request[] {
  const seen: Request[] = [];
  page.on("request", (request) => {
    if (!["document", "fetch", "xhr", "ping"].includes(request.resourceType())) return;
    if (request.url().includes("request-sentinel")) return;
    seen.push(request);
  });
  return seen;
}

/** Llega al paso 2 con la respuesta simulada. */
export async function reachStepTwo(page: Page, typed: string, shown = typed.trim()): Promise<void> {
  await mockRoute(page, okWith(shown));
  await openLogin(page);
  await emailInput(page).fill(typed);
  await submit(page, "enter");
  await expectStepTwo(page, shown);
}

/** El bloque del correo escrito, "Cambiar correo", el campo del código vacío y con el foco (§5.9, §5.10 punto 2). */
export async function expectStepTwo(page: Page, shown: string): Promise<void> {
  await expectCodeRequested(page);
  await expect(page.getByTestId("sent-to-email-value"), "existe el correo escrito (plan §5.9)").toHaveCount(1);
  await expect(changeEmailButton(page), "Cambiar correo se ve").toBeVisible();
  await expect(accessCodeInput(page), "el foco queda en Código de acceso (plan §5.10, 2)").toBeFocused();
  const read = await page.evaluate(
    ({ email, mark }) => {
      const q = (id: string) => document.querySelector<HTMLElement>(`[data-testid="${id}"]`);
      const value = q("sent-to-email-value")!;
      const block = q("sent-to-email");
      const change = q("change-email-button")!;
      return {
        // textContent sin normalizar: un espacio o un tabulador de más se nota.
        exactEmail: value.textContent === email,
        emailVisible: value.checkVisibility() && value.getBoundingClientRect().width > 0,
        // Sin distinguir mayúsculas: si la app las cambia, el fallo lo da exactEmail y el correo no se imprime (L-042).
        block: block
          ? block.innerText
              .replace(new RegExp(email.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "gi"), mark)
              .replace(/\s+/g, " ")
              .trim()
          : null,
        valueInsideBlock: block?.contains(value) ?? false,
        change: {
          text: change.innerText.trim(),
          type: change.getAttribute("type"),
          ariaDisabled: change.getAttribute("aria-disabled"),
          disabled: change.hasAttribute("disabled"),
        },
        code: (q("access-code-input") as HTMLInputElement).value,
      };
    },
    { email: shown, mark: MARK },
  );
  expect(read, "correo sin lo quitado de los extremos, Cambiar correo y código vacío (no se muestra el correo)").toEqual({
    exactEmail: true,
    emailVisible: true,
    block: `${SENT_TO_LABEL} ${MARK} ${CHANGE_EMAIL_BUTTON}`,
    valueInsideBlock: true,
    change: { text: CHANGE_EMAIL_BUTTON, type: "button", ariaDisabled: null, disabled: false },
    code: "",
  });
}

/** TC-058 completo: contra el servidor real, con otras mayúsculas y con espacios y tabuladores en los extremos. */
export async function scenarioFullRequest(page: Page, how: "click" | "enter"): Promise<void> {
  const shown = authorizedEmail().toUpperCase();
  const typed = `  \t${shown} \t`;
  const outboxBefore = await listOutbox();
  await openLogin(page);
  const seen = trackCodeRequests(page);
  await emailInput(page).fill(typed);
  await submit(page, how);
  await expectStepTwo(page, shown);
  expect(seen.length, "una sola petición").toBe(1);
  expect(
    (seen[0].postDataJSON() as { email?: unknown }).email === typed,
    "se envía lo escrito, tal cual (plan §5.10, 1; no se muestra el valor)",
  ).toBe(true);
  await expectOneMailAndPendingCode(outboxBefore);
}

/** §5.9: el valor que se muestra es el `email` de la respuesta 200, no lo que quedó en el campo. */
export async function scenarioShowsResponseEmail(page: Page): Promise<void> {
  await reachStepTwo(page, "escrito@gmail.com", "Respuesta@Gmail.com");
}

async function readMain(page: Page, email: string) {
  return page.evaluate(
    ({ typed, mark }) => {
      const main = document.querySelector("main")!;
      const escaped = typed.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      return {
        text: main.innerText.replace(new RegExp(escaped, "gi"), mark).replace(/\s+/g, " ").trim(),
        elements: Array.from(
          main.querySelectorAll("*"),
          (el) => `${el.tagName} ${el.getAttribute("data-testid") ?? ""} ${el.getAttribute("role") ?? ""}`,
        ),
        focus: document.activeElement?.getAttribute("data-testid") ?? null,
      };
    },
    { typed: email, mark: MARK },
  );
}

/** TC-061: con otro correo se ve lo mismo que con el autorizado, y no se envía ni se guarda nada. */
export async function scenarioOtherEmailLooksTheSame(page: Page): Promise<void> {
  const other = "otra.persona@gmail.com";
  const ask = async (email: string) => {
    await openLogin(page);
    await emailInput(page).fill(email);
    await submit(page, "click");
    await expectStepTwo(page, email);
    await moveMouseAway(page);
    return readMain(page, email);
  };
  const withAuthorized = await ask(authorizedEmail());
  expect(withAuthorized.text, "texto del paso 2 con el autorizado (F-004 §5.1)").toBe(STEP_TWO_TEXT);

  await resetAccessTables(); // sin esto, el segundo pedido recibe el aviso de espera (C-020)
  const outboxBefore = await listOutbox();
  const withOther = await ask(other);
  expect(withOther, "mismo texto, mismos elementos y mismo foco que con el autorizado (CA-20)").toEqual(withAuthorized);
  expect(await newOutboxFiles(outboxBefore), "con otro correo no se escribe ningún correo (C-011)").toEqual([]);
  expect(await readAccessCodes(), "con otro correo no se guarda ningún código (C-011)").toEqual([]);
}

/** F-004 estado 1: estructura y textos del formulario del código (§5.9, §6.2). */
export async function scenarioStepTwoStructure(page: Page): Promise<void> {
  await reachStepTwo(page, "dueno@gmail.com");
  const read = await page.evaluate(() => {
    const q = (id: string) => document.querySelector<HTMLElement>(`[data-testid="${id}"]`);
    const form = q("verify-code-form");
    const text = (el: Element | null | undefined) => (el ? (el as HTMLElement).innerText.trim() : null);
    const button = q("sign-in-button");
    return {
      mainText: document.querySelector("main")!.innerText.replace(/\s+/g, " ").trim(),
      formTag: form?.tagName ?? null,
      noValidate: form?.getAttribute("novalidate") ?? null,
      insideForm: ["sent-to-email", "change-email-button", "access-code-input", "access-code-help", "sign-in-button"].filter(
        (id) => form?.contains(q(id)) ?? false,
      ),
      label: text(document.querySelector('label[for="accessCode"]')),
      help: { id: q("access-code-help")?.id ?? null, text: text(q("access-code-help")) },
      button: button
        ? {
            text: text(button),
            type: button.getAttribute("type"),
            busy: button.getAttribute("aria-busy"),
            ariaDisabled: button.getAttribute("aria-disabled"),
            disabled: button.hasAttribute("disabled"),
          }
        : null,
      writable: Array.from(
        document.querySelectorAll('input:not([type="hidden"]), textarea, select, [contenteditable]'),
        (el) => el.getAttribute("data-testid"),
      ),
      buttons: Array.from(document.querySelectorAll("button"), (el) => el.getAttribute("data-testid")),
      messages: [
        "access-code-error",
        "login-locked-alert",
        "verify-error-alert",
        "email-error",
        "request-error-alert",
      ].filter((id) => q(id) !== null),
    };
  });
  expect(read, "pantalla del código vacía (F-004 §5.1 y §5.2, estado 1)").toEqual({
    mainText: STEP_TWO_TEXT.replace(MARK, "dueno@gmail.com"),
    formTag: "FORM",
    noValidate: "",
    insideForm: ["sent-to-email", "change-email-button", "access-code-input", "access-code-help", "sign-in-button"],
    label: CODE_LABEL,
    help: { id: "accessCode-help", text: CODE_HELP },
    button: { text: SIGN_IN_BUTTON, type: "submit", busy: null, ariaDisabled: null, disabled: false },
    writable: ["access-code-input"],
    buttons: ["change-email-button", "sign-in-button"],
    messages: [],
  });
}

async function readCodeAttributes(page: Page) {
  return accessCodeInput(page).evaluate((el) =>
    Object.fromEntries(
      [
        "id",
        "name",
        "type",
        "inputmode",
        "autocomplete",
        "spellcheck",
        "enterkeyhint",
        "maxlength",
        "pattern",
        "disabled",
        "readonly",
        "aria-describedby",
        "aria-invalid",
      ].map((name) => [name, el.getAttribute(name)]),
    ),
  );
}

const CODE_ATTRIBUTES = {
  id: "accessCode",
  name: "accessCode",
  type: "text",
  inputmode: "numeric",
  autocomplete: "one-time-code",
  spellcheck: "false",
  enterkeyhint: "go",
  maxlength: null,
  pattern: null,
  disabled: null,
  readonly: null,
  "aria-describedby": "accessCode-help",
  "aria-invalid": null,
};

/** Atributos de "Código de acceso" (§5.9). */
export async function scenarioCodeAttributes(page: Page): Promise<void> {
  await reachStepTwo(page, "dueno@gmail.com");
  expect(await readCodeAttributes(page), "atributos de Código de acceso (plan §5.9)").toEqual(CODE_ATTRIBUTES);
  await expect(
    page.getByRole("textbox", { name: CODE_LABEL, exact: true }),
    "el campo se llama por su etiqueta",
  ).toHaveAttribute("data-testid", "access-code-input");
}

/** Sin filtro, sin recorte y sin validación al escribir, borrar o salir del campo (§5.9; §5.10, 7). */
export async function scenarioCodeIsNotFiltered(page: Page): Promise<void> {
  await reachStepTwo(page, "dueno@gmail.com");
  const untouched = async (value: string, why: string) => {
    await expect(accessCodeInput(page), `${why}: queda tal cual`).toHaveValue(value);
    expect(await readCodeAttributes(page), `${why}: sin marca de error`).toEqual(CODE_ATTRIBUTES);
    await expect(page.getByTestId("access-code-error"), `${why}: sin mensaje de error`).toHaveCount(0);
  };
  const odd = " 12a-45 6789é ";
  await accessCodeInput(page).pressSequentially(odd);
  await untouched(odd, "letras, espacios y más de 6 caracteres al escribir");
  await accessCodeInput(page).press("ControlOrMeta+a");
  await accessCodeInput(page).press("Backspace");
  await untouched("", "al borrar");
  const long = "0123456789".repeat(20);
  await accessCodeInput(page).fill(long);
  await untouched(long, "200 dígitos de una vez");
  await accessCodeInput(page).press("Tab");
  await expect(accessCodeInput(page), "el foco salió del campo").not.toBeFocused();
  await untouched(long, "al salir del campo");
}

/**
 * "Entrar" no recarga, no navega y no vuelve al paso 1. Sigue valiendo en P-8 (la respuesta simulada es un error),
 * por eso no cuenta las peticiones a la ruta de entrar.
 */
export async function scenarioSignInStaysOnScreen(page: Page, how: "click" | "enter"): Promise<void> {
  await mockRoute(page, okWith("dueno@gmail.com"));
  await page.route(VERIFY_ROUTE_PATTERN, (route) =>
    route.fulfill({ status: 503, contentType: "application/json", body: "{}" }),
  );
  await openLogin(page);
  await emailInput(page).fill("dueno@gmail.com");
  await submit(page, "enter");
  await expectStepTwo(page, "dueno@gmail.com");
  await page.waitForLoadState("networkidle");
  const url = page.url();
  const historyLength = await page.evaluate(() => history.length);
  await page.evaluate(() => ((window as unknown as { samePage?: boolean }).samePage = true));
  const traffic = trackTraffic(page);

  await accessCodeInput(page).fill("012345");
  if (how === "click") await signInButton(page).click();
  else await accessCodeInput(page).press("Enter");
  await flushRequests(page);

  expect(
    traffic.filter((request) => request.resourceType() === "document").length,
    "no hay envío nativo del formulario (plan §3 P-6)",
  ).toBe(0);
  expect(
    await page.evaluate(() => (window as unknown as { samePage?: boolean }).samePage === true),
    "la página no se recargó",
  ).toBe(true);
  expect(page.url(), "la dirección no cambia (el código nunca va en ella)").toBe(url);
  expect(await page.evaluate(() => history.length), "sin historial nuevo").toBe(historyLength);
  await expect(accessCodeInput(page), "sigue en el paso 2 con lo escrito").toHaveValue("012345");
  await expect(page.getByTestId("code-requested-alert"), "el mensaje neutro sigue").toBeVisible();
  await expect(emailInput(page), "no vuelve al paso 1").toHaveCount(0);
}

// ---------------------------------------------------------------------------------------------------------------
// Dibujo del paso 2 y estado 10
// ---------------------------------------------------------------------------------------------------------------

type Scheme = "light" | "dark";

const COLORS = {
  light: {
    text: "rgb(24, 24, 27)",
    muted: "rgb(82, 82, 91)",
    primary: "rgb(24, 24, 27)",
    onPrimary: "rgb(255, 255, 255)",
    focus: "rgb(109, 40, 217)",
  },
  dark: {
    text: "rgb(250, 250, 250)",
    muted: "rgb(161, 161, 170)",
    primary: "rgb(250, 250, 250)",
    onPrimary: "rgb(24, 24, 27)",
    focus: "rgb(167, 139, 250)",
  },
};

async function measureStepTwo(page: Page) {
  return page.evaluate(() => {
    const el = (selector: string) => document.querySelector(selector) as HTMLElement;
    const id = (name: string) => el(`[data-testid="${name}"]`);
    const form = id("verify-code-form");
    const value = id("sent-to-email-value");
    const block = id("sent-to-email");
    // La etiqueta "Correo": el elemento sin hijos del bloque cuyo texto es exactamente ese.
    const sentLabel = Array.from(block.querySelectorAll<HTMLElement>("*")).find(
      (node) => node.childElementCount === 0 && node.textContent === "Correo",
    )!;
    const change = id("change-email-button");
    const input = id("access-code-input");
    const help = id("access-code-help");
    const button = id("sign-in-button");
    const codeLabel = el('label[for="accessCode"]');
    const css = (node: Element) => getComputedStyle(node);
    const font = (node: Element) => `${css(node).fontSize} ${css(node).fontWeight} ${css(node).color}`;
    const box = (node: Element) => {
      const r = node.getBoundingClientRect();
      return { top: r.top, bottom: r.bottom, left: r.left, right: r.right, width: r.width, height: r.height };
    };
    const px = (v: string) => Number.parseFloat(v);
    const f = css(form);
    const range = document.createRange();
    range.selectNodeContents(value);
    const lines = Array.from(range.getClientRects());
    const root = document.documentElement;
    const contentLeft = box(form).left + px(f.borderLeftWidth) + px(f.paddingLeft);
    const contentWidth = form.clientWidth - px(f.paddingLeft) - px(f.paddingRight);
    return {
      style: {
        titleSize: css(el("h1")).fontSize,
        cardPadding: [f.paddingTop, f.paddingRight, f.paddingBottom, f.paddingLeft],
        cardBorder: `${f.borderTopWidth} ${f.borderTopStyle} ${f.borderTopLeftRadius}`,
        sentLabel: font(sentLabel),
        sentValue: font(value),
        change: font(change),
        changeLine: css(change).textDecorationLine,
        changeBackground: css(change).backgroundColor,
        changeSidePadding: `${css(change).paddingLeft} ${css(change).paddingRight}`,
        changeBorder: css(change).borderTopStyle === "none" ? "0px" : css(change).borderTopWidth,
        codeLabel: font(codeLabel),
        inputFontSize: css(input).fontSize,
        help: font(help),
        button: font(button),
        buttonBackground: css(button).backgroundColor,
      },
      card: box(form),
      alert: box(id("code-requested-alert")),
      block: box(block),
      sentLabel: box(sentLabel),
      value: box(value),
      change: box(change),
      codeLabel: box(codeLabel),
      input: box(input),
      help: box(help),
      button: box(button),
      contentLeft,
      contentWidth,
      emailText: value.textContent,
      emailLines: lines.length,
      emailInsideCard: lines.every((r) => r.left >= contentLeft - 0.5 && r.right <= contentLeft + contentWidth + 0.5),
      emailNotClipped: value.scrollWidth <= value.clientWidth && value.scrollHeight <= value.clientHeight + 1,
      scrollWidth: root.scrollWidth,
      clientWidth: root.clientWidth,
      viewportHeight: window.innerHeight,
    };
  });
}

const outline = (page: Page) =>
  page.evaluate(() => {
    const active = document.activeElement as HTMLElement;
    const cs = getComputedStyle(active);
    return `${active.getAttribute("data-testid")}: ${cs.outlineWidth} ${cs.outlineStyle} ${cs.outlineColor} ${cs.outlineOffset}`;
  });

/** Estado 9 de F-003 = estado 1 de F-004: medidas y colores de la maqueta, y anillo de foco al moverse con Tab. */
export async function scenarioStepTwoStyle(page: Page, width: number, scheme: Scheme): Promise<void> {
  const phone = width < 640;
  await page.setViewportSize({ width, height: 800 });
  await page.emulateMedia({ colorScheme: scheme });
  // En celular, un correo muy corto que cabría al lado del botón: así se prueba que baja por la regla de celular y no
  // porque no quepa (F-003 §5.5, "siempre debajo").
  await reachStepTwo(page, phone ? "a@b.co" : "dueno@gmail.com");
  await moveMouseAway(page);
  const m = await measureStepTwo(page);
  const info = JSON.stringify(m);
  const space = phone ? 16 : 24;
  const pad = `${space}px`;
  const color = COLORS[scheme];
  expect(m.style, `estilos fijos a ${width} px, ${scheme} (maqueta F-004)`).toEqual({
    titleSize: phone ? "22px" : "28px",
    cardPadding: [pad, pad, pad, pad],
    cardBorder: "1px solid 8px",
    sentLabel: `14px 600 ${color.muted}`,
    sentValue: `16px 600 ${color.text}`,
    change: `16px 600 ${color.text}`,
    changeLine: "underline",
    changeBackground: "rgba(0, 0, 0, 0)",
    changeSidePadding: "0px 0px",
    changeBorder: "0px",
    codeLabel: `14px 600 ${color.text}`,
    inputFontSize: "16px",
    help: `14px 400 ${color.muted}`,
    button: `16px 600 ${color.onPrimary}`,
    buttonBackground: color.primary,
  });
  const expectedCard = Math.min(480, m.clientWidth) - 2 * space;
  expect(Math.abs(m.card.width - expectedCard), `tarjeta de ${expectedCard} px: ${info}`).toBeLessThanOrEqual(0.5);
  const above: [string, number, number][] = [
    ["mensaje neutro sobre la tarjeta", m.alert.bottom, m.card.top],
    ["etiqueta Correo sobre el correo", m.sentLabel.bottom, m.value.top],
    ["correo escrito sobre la etiqueta del código", m.block.bottom, m.codeLabel.top],
    ["etiqueta sobre el campo", m.codeLabel.bottom, m.input.top],
    ["campo sobre la ayuda", m.input.bottom, m.help.top],
    ["ayuda sobre Entrar", m.help.bottom, m.button.top],
  ];
  for (const [what, upperBottom, lowerTop] of above) {
    expect(upperBottom, `${what}: ${info}`).toBeLessThanOrEqual(lowerTop + 0.5);
  }
  for (const [what, height] of [
    ["campo", m.input.height],
    ["Entrar", m.button.height],
    ["Cambiar correo", m.change.height],
  ] as const) {
    expect(height, `alto mínimo 44 px de ${what}: ${info}`).toBeGreaterThanOrEqual(44);
  }
  expect(Math.abs(m.input.width - m.contentWidth), `campo a todo el ancho de la tarjeta: ${info}`).toBeLessThanOrEqual(0.5);
  expect(Math.abs(m.button.left - m.contentLeft), `Entrar a la izquierda: ${info}`).toBeLessThanOrEqual(0.5);
  if (phone) {
    expect(Math.abs(m.button.width - m.contentWidth), `celular: Entrar a todo el ancho: ${info}`).toBeLessThanOrEqual(0.5);
    expect(m.value.bottom, `celular: Cambiar correo debajo del correo: ${info}`).toBeLessThanOrEqual(m.change.top + 0.5);
    expect(Math.abs(m.change.left - m.value.left), `celular: alineado a la izquierda: ${info}`).toBeLessThanOrEqual(0.5);
  } else {
    expect(m.button.width, `Entrar tiene su ancho natural: ${info}`).toBeLessThan(m.contentWidth - 0.5);
    expect(m.value.right, `correo y Cambiar correo en la misma línea: ${info}`).toBeLessThanOrEqual(m.change.left + 0.5);
    expect(
      m.value.top >= m.change.top && m.value.bottom <= m.change.bottom,
      `centrados en la misma línea: ${info}`,
    ).toBe(true);
  }
  expect(m.scrollWidth, `sin desplazamiento horizontal: ${info}`).toBeLessThanOrEqual(m.clientWidth);

  const ring = `2px solid ${color.focus} 2px`;
  await page.keyboard.press("Shift+Tab");
  expect(await outline(page), "Shift+Tab desde el campo: anillo en Cambiar correo").toBe(`change-email-button: ${ring}`);
  await page.keyboard.press("Tab");
  expect(await outline(page), "Tab: anillo en el campo").toBe(`access-code-input: ${ring}`);
  await page.keyboard.press("Tab");
  expect(await outline(page), "Tab: anillo en Entrar").toBe(`sign-in-button: ${ring}`);
}

/** Estado 10: correo de 254 caracteres, contra el servidor real (no es el autorizado: no envía ni guarda código). */
export async function scenarioLongEmailStepTwo(page: Page, width: number, height: number): Promise<void> {
  expect(LONG_EMAIL_254.length, "el correo de borde tiene 254 caracteres (L-035)").toBe(254);
  const outboxBefore = await listOutbox();
  await page.setViewportSize({ width, height });
  await openLogin(page);
  await emailInput(page).fill(LONG_EMAIL_254);
  await submit(page, "enter");
  await expectStepTwo(page, LONG_EMAIL_254);
  const m = await measureStepTwo(page);
  const info = JSON.stringify({ ...m, emailText: undefined, style: undefined });
  const space = width < 640 ? 16 : 24;
  expect(m.emailText === LONG_EMAIL_254, "el correo se muestra completo").toBe(true);
  expect(m.emailLines, `el correo pasa a varias líneas: ${info}`).toBeGreaterThan(1);
  expect(m.emailInsideCard, `cada línea del correo queda dentro de la tarjeta (L-054): ${info}`).toBe(true);
  expect(m.emailNotClipped, `el correo no se corta: ${info}`).toBe(true);
  expect(m.scrollWidth, `sin desplazamiento horizontal: ${info}`).toBeLessThanOrEqual(width);
  const expectedCard = Math.min(480, m.clientWidth) - 2 * space;
  expect(Math.abs(m.card.width - expectedCard), `la tarjeta no se ensancha: ${info}`).toBeLessThanOrEqual(0.5);
  expect(Math.abs(m.input.width - m.contentWidth), `el campo no se ensancha: ${info}`).toBeLessThanOrEqual(0.5);
  expect(m.change.left, `Cambiar correo dentro de la tarjeta: ${info}`).toBeGreaterThanOrEqual(m.contentLeft - 0.5);
  expect(m.change.right, `Cambiar correo dentro de la tarjeta: ${info}`).toBeLessThanOrEqual(
    m.contentLeft + m.contentWidth + 0.5,
  );
  expect(
    m.input.top >= 0 && m.input.bottom <= m.viewportHeight,
    `el foco deja Código de acceso a la vista (F-003 §5.5): ${info}`,
  ).toBe(true);
  expect(await newOutboxFiles(outboxBefore), "no es el autorizado: ningún correo").toEqual([]);
  expect(await readAccessCodes(), "ningún código").toEqual([]);
}

// ---------------------------------------------------------------------------------------------------------------
// Estado 11: "Cambiar correo"
// ---------------------------------------------------------------------------------------------------------------

/** Paso 1 con el correo puesto: sin error ni aviso, foco en Correo y cursor al final; sin nada del paso 2. */
async function expectBackOnStepOne(page: Page, typed: string): Promise<void> {
  await expect(emailInput(page), "vuelve el paso 1").toBeVisible();
  await expectLoginState(
    page,
    {
      value: typed,
      invalid: null,
      describedBy: null,
      error: null,
      alerts: [],
      button: IDLE_BUTTON,
      focus: "email-input",
    },
    "estado 11: el correo escrito, sin error ni aviso y con el foco en Correo (plan §5.10, 5)",
  );
  const read = await emailInput(page).evaluate((el) => {
    const input = el as HTMLInputElement;
    return {
      selection: [input.selectionStart, input.selectionEnd],
      stepTwo: ["sent-to-email", "sent-to-email-value", "change-email-button", "verify-code-form", "access-code-input", "sign-in-button"].filter(
        (id) => document.querySelector(`[data-testid="${id}"]`) !== null,
      ),
    };
  });
  expect(read, "cursor al final, sin selección, y nada del paso 2").toEqual({
    selection: [typed.length, typed.length],
    stepTwo: [],
  });
  await expect(page.getByTestId("login-lead"), "con su texto de apoyo").toBeVisible();
}

export type ChangeHow = "click" | "Enter" | "Space";

export async function scenarioChangeEmail(page: Page, how: ChangeHow): Promise<void> {
  const typed = "  Dueno@GMAIL.com\t";
  await mockRoute(page, okWith("Dueno@GMAIL.com"));
  await openLogin(page);
  const url = page.url();
  const historyLength = await page.evaluate(() => history.length);
  await emailInput(page).fill(typed);
  await submit(page, "click");
  await expectStepTwo(page, "Dueno@GMAIL.com");
  await accessCodeInput(page).fill("012345");
  await page.waitForLoadState("networkidle");
  const traffic = trackTraffic(page);

  if (how === "click") await changeEmailButton(page).click();
  else await changeEmailButton(page).press(how);

  await expectBackOnStepOne(page, typed);
  await flushRequests(page);
  expect(
    traffic.map((request) => `${request.method()} ${new URL(request.url()).pathname}`),
    "Cambiar correo no saca ninguna petición (plan §5.10, 5; L-022)",
  ).toEqual([]);
  expect(page.url(), "misma dirección").toBe(url);
  expect(await page.evaluate(() => history.length), "sin historial nuevo").toBe(historyLength);

  // Otra vuelta: el paso 2 muestra el correo nuevo y el código vuelve vacío.
  await page.unroute(CODE_ROUTE_PATTERN);
  await mockRoute(page, okWith("otro@gmail.com"));
  await emailInput(page).fill("otro@gmail.com");
  await submit(page, "enter");
  await expectStepTwo(page, "otro@gmail.com");
}

/** Un error anterior del paso 1 no reaparece al volver. */
export async function scenarioChangeEmailAfterError(page: Page): Promise<void> {
  await mockRoute(page, INVALID_EMAIL_MOCK);
  await openLogin(page);
  await emailInput(page).fill("dueno@gmail");
  await submit(page, "click");
  await expect(page.getByTestId("email-error"), "primero hay un error").toBeVisible();
  await page.unroute(CODE_ROUTE_PATTERN);
  await mockRoute(page, okWith("dueno@gmail.com"));
  await emailInput(page).fill("dueno@gmail.com");
  await submit(page, "enter");
  await expectStepTwo(page, "dueno@gmail.com");
  await changeEmailButton(page).click();
  await expectBackOnStepOne(page, "dueno@gmail.com");
}

/** Contra el servidor real: volver no anula el código pendiente ni envía otro correo. */
export async function scenarioChangeEmailKeepsPendingCode(page: Page): Promise<void> {
  const typed = authorizedEmail();
  const outboxBefore = await listOutbox();
  await openLogin(page);
  await emailInput(page).fill(typed);
  await submit(page, "click");
  await expectStepTwo(page, typed);
  await changeEmailButton(page).click();
  await expect(emailInput(page), "vuelve el paso 1 con el foco en Correo").toBeFocused();
  expect((await emailInput(page).inputValue()) === typed, "con el correo escrito (no se muestra el valor)").toBe(true);
  await flushRequests(page);
  await expectOneMailAndPendingCode(outboxBefore);
}
