// P-11 "Peticiones a la vez" (ronda 1 de cierre): pedir códigos. Hallazgos B (BRK-U-6 = BRK-C-2, C-020) y
// C (BRK-U-7 = BRK-C-3, C-016). Contra requestAccessCodeHandler y PostgreSQL real (grupo "pg").
// Contrato: plan VS-002 §3 P-11, §5.1, §5.3, §5.4 y §5.5; C-016, C-020, A-012, A-013.
// Rojo esperado: todos los pedidos de la ráfaga responden 200, cada uno envía su correo y varios códigos sirven.
// Los casos "CONTROL" (una petición a la vez) pasan antes del código a propósito: vigilan que el candado no cambie nada.
import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { createAccessCode } from "@/server/auth/access-code";
import { recordCodeRequest } from "@/server/auth/code-request-limits";
import { verifyAccessCode } from "@/server/auth/verify-access-code";
import {
  ACCEPTED,
  ACCEPTED_OTHER,
  askCode,
  at,
  BURST,
  closePool,
  codeSequence,
  db,
  enterCode,
  INVALID,
  mailbox,
  MINUTE,
  OTHER,
  OWNER,
  pool,
  prepareCase,
  SECOND,
  SECRET,
  settleAll,
  SIGNED_IN,
  stored,
  T,
  tally,
  TOO_SOON,
} from "./support";

beforeEach(prepareCase);
afterAll(closePool);

const HOURLY = '429 {"error":"HOURLY_CODE_LIMIT"}';
const DAILY = '429 {"error":"DAILY_CODE_LIMIT"}';
const SEND_FAILED = '503 {"error":"EMAIL_SEND_FAILED"}';

const burst = (options: Parameters<typeof askCode>[0], size = BURST) =>
  settleAll(Array.from({ length: size }, () => askCode(options)));

describe("B · BRK-U-6/BRK-C-2 · C-020 — el límite de envíos frena una ráfaga", () => {
  for (const delayMs of [300, 0]) {
    it(`B · BRK-U-6/BRK-C-2 · C-020/A-012 — ${BURST} pedidos a la vez del correo autorizado (envío de ${delayMs} ms): 1 aceptado y 1 correo`, async () => {
      const mail = mailbox({ delayMs });
      const answers = await burst({ sendEmail: mail.sendEmail, generateCode: codeSequence() });

      expect(tally(answers), "respuestas").toEqual({ [ACCEPTED]: 1, [TOO_SOON]: BURST - 1 });
      expect(mail.sent.length, "correos enviados").toBe(1);
      expect(await stored(), "guardado").toEqual({ requests: 1, codes: 1, pending: 1, sessions: 0 });
    });
  }

  it(`B · BRK-C-2 · C-020 — ${BURST} pedidos a la vez de otro correo: 1 aceptado, 0 correos y 0 códigos`, async () => {
    const mail = mailbox();
    const answers = await burst({ email: OTHER, sendEmail: mail.sendEmail });

    expect(tally(answers), "respuestas").toEqual({ [ACCEPTED_OTHER]: 1, [TOO_SOON]: BURST - 1 });
    expect(mail.sent.length, "correos enviados").toBe(0);
    expect(await stored(), "guardado").toEqual({ requests: 1, codes: 0, pending: 0, sessions: 0 });
  });

  it("B · BRK-U-6 · C-020 — 10 pedidos del autorizado y 10 de otro correo a la vez: un solo conteo, 1 aceptado", async () => {
    const mail = mailbox();
    const generateCode = codeSequence();
    const answers = await settleAll(
      Array.from({ length: BURST }, (_, i) =>
        askCode({ email: i % 2 === 0 ? OTHER : OWNER, sendEmail: mail.sendEmail, generateCode }),
      ),
    );

    expect(answers.filter((a) => a.startsWith("200 ")).length, "pedidos aceptados entre los dos correos").toBe(1);
    expect(answers.filter((a) => a === TOO_SOON).length, "rechazados").toBe(BURST - 1);
    // Cuál de los dos correos gana no se promete: lo guardado tiene que cuadrar con el ganador.
    const mails = answers.includes(ACCEPTED) ? 1 : 0;
    expect(mail.sent.length, "correos enviados").toBe(mails);
    expect(await stored(), "guardado").toEqual({ requests: 1, codes: mails, pending: mails, sessions: 0 });
  });

  it("B · BRK-U-6 · C-020 (envío que falla no cuenta) — el primer envío de la ráfaga falla: un 503, el siguiente se acepta y los demás esperan", async () => {
    const mail = mailbox({ failFirst: true });
    const answers = await burst({ sendEmail: mail.sendEmail, generateCode: codeSequence() });

    expect(tally(answers), "respuestas").toEqual({ [SEND_FAILED]: 1, [ACCEPTED]: 1, [TOO_SOON]: BURST - 2 });
    expect(mail.sent.length, "correos que salieron").toBe(1);
    // 2 filas de código: la del envío fallido, anulada, y la del aceptado, pendiente.
    expect(await stored(), "guardado").toEqual({ requests: 1, codes: 2, pending: 1, sessions: 0 });
  });

  const seeded = [
    { limit: "hora", code: "HOURLY_CODE_LIMIT", rejected: HOURLY, previous: 9, ageMs: 2 * MINUTE, total: 10 },
    { limit: "día", code: "DAILY_CODE_LIMIT", rejected: DAILY, previous: 19, ageMs: 120 * MINUTE, total: 20 },
  ];
  for (const { limit, code, rejected, previous, ageMs, total } of seeded) {
    it(`B · BRK-U-6 · C-020/A-012/A-013 — con ${previous} pedidos antes (límite por ${limit} − 1), de ${BURST} a la vez entra 1 y el resto ${code}`, async () => {
      for (let i = 0; i < previous; i++) await recordCodeRequest(db, at(-ageMs - i * SECOND));
      const mail = mailbox();
      const answers = await burst({ sendEmail: mail.sendEmail, generateCode: codeSequence() });

      expect(tally(answers), "respuestas").toEqual({ [ACCEPTED]: 1, [rejected]: BURST - 1 });
      expect(mail.sent.length, "correos enviados").toBe(1);
      expect((await stored()).requests, "pedidos anotados").toBe(total);
    });
  }
});

describe("C · BRK-U-7/BRK-C-3 · C-016 — con pedidos a la vez solo sirve un código", () => {
  /** Escribe cada código por separado, sin que el bloqueo de un intento tape el siguiente. */
  async function codesThatSignIn(codes: string[]): Promise<number> {
    let signedIn = 0;
    for (const code of codes) {
      await pool.query("delete from login_lockout");
      const result = await verifyAccessCode(db, { code }, { now: T, hashSecret: SECRET });
      if (result.kind === "signedIn") signedIn += 1;
    }
    return signedIn;
  }

  for (const size of [2, BURST]) {
    it(`C · BRK-U-7/BRK-C-3 · C-016 — ${size} pedidos a la vez con un código anterior pendiente: queda 1 pendiente y solo 1 de los enviados abre sesión`, async () => {
      const old = "100000";
      await createAccessCode(db, { now: at(-2 * MINUTE), hashSecret: SECRET, generateCode: () => old });
      const mail = mailbox();
      await burst({ sendEmail: mail.sendEmail, generateCode: codeSequence() }, size);

      expect((await stored()).pending, "códigos pendientes (C-016: como máximo 1)").toBe(1);
      expect(await enterCode(old), "el código anterior ya no sirve").toBe(INVALID);
      expect(await codesThatSignIn(mail.codes()), "códigos enviados que abren sesión").toBe(1);
    });
  }
});

describe("CONTROL P-11 — con una petición a la vez, pedir un código no cambia", () => {
  it("CONTROL · C-016/C-020 — pedir, repetir antes del minuto y pedir a los 60 s: 200, 429 y 200; solo vale el último", async () => {
    const mail = mailbox({ delayMs: 0 });
    const options = { sendEmail: mail.sendEmail, generateCode: codeSequence() };

    expect(await askCode(options), "primer pedido").toBe(ACCEPTED);
    expect(await askCode({ ...options, now: at(60 * SECOND - 1) }), "1 ms antes del minuto").toBe(TOO_SOON);
    expect(await stored(), "tras el rechazo no se guarda nada").toEqual({ requests: 1, codes: 1, pending: 1, sessions: 0 });
    expect(await askCode({ ...options, now: at(60 * SECOND) }), "a los 60 s exactos").toBe(ACCEPTED);

    const [first, second] = mail.codes();
    expect(await stored(at(61 * SECOND)), "guardado").toEqual({ requests: 2, codes: 2, pending: 1, sessions: 0 });
    expect(await enterCode(first, at(61 * SECOND)), "el anterior").toBe(INVALID);
    expect(await enterCode(second, at(61 * SECOND)), "el último").toBe(SIGNED_IN);
  });

  it("CONTROL · C-016/C-020 — el envío falla: 503, ningún código pendiente, no cuenta y se puede pedir enseguida", async () => {
    await createAccessCode(db, { now: at(-2 * MINUTE), hashSecret: SECRET, generateCode: () => "100000" });
    const mail = mailbox({ delayMs: 0, failFirst: true });
    const options = { sendEmail: mail.sendEmail, generateCode: codeSequence() };

    expect(await askCode(options), "envío fallido").toBe(SEND_FAILED);
    expect(await stored(), "guardado tras la falla").toEqual({ requests: 0, codes: 2, pending: 0, sessions: 0 });
    expect(await askCode(options), "el siguiente pedido").toBe(ACCEPTED);
    expect(await stored(), "guardado").toEqual({ requests: 1, codes: 3, pending: 1, sessions: 0 });
  });
});
