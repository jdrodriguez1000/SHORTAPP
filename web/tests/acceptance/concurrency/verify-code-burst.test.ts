// P-11 "Peticiones a la vez" (ronda 1 de cierre): escribir códigos. Hallazgo A (BRK-U-8 = BRK-C-1, C-011/A-008).
// Contra verifyAccessCode y verifyAccessCodeHandler con PostgreSQL real (grupo "pg").
// Contrato: plan VS-002 §3 P-11, §5.1, §5.4 y §5.5; A-008 (5 equivocados en total → 15 min).
// Rojo esperado: se prueban todos los códigos de la ráfaga (failed_attempts = 20) y el bueno entra.
// Los casos "CONTROL" pasan antes del código a propósito: vigilan que el candado no cambie nada ni bloquee de más.
import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { createAccessCode } from "@/server/auth/access-code";
import { registerFailedAttempt } from "@/server/auth/login-lockout";
import { verifyAccessCode } from "@/server/auth/verify-access-code";
import {
  at,
  BURST,
  closePool,
  db,
  enterCode,
  INVALID,
  lockout,
  LOCK_MS,
  LOCKED,
  prepareCase,
  SECRET,
  settleAll,
  SIGNED_IN,
  stored,
  T,
  tally,
  waitForAnswers,
  watchAnswers,
} from "./support";

beforeEach(prepareCase);
afterAll(closePool);

const GOOD = "583927";
const wrongCodes = (n: number) => Array.from({ length: n }, (_, i) => String(100_000 + i));
const pendingCode = () => createAccessCode(db, { now: T, hashSecret: SECRET, generateCode: () => GOOD });
const lockedAtT = { failed: 5, lockedUntil: at(LOCK_MS).toISOString() };
const verify = async (code: string) => (await verifyAccessCode(db, { code }, { now: T, hashSecret: SECRET })).kind;

/**
 * Los equivocados salen juntos y el bueno sale cuando cada uno ya llegó a la base, sin esperar a que terminen
 * (BRK-U-8 y BRK-C-1b). Lanzarlos todos en el mismo instante no garantiza que el bueno llegue de último.
 */
async function goodBehind(wrong: number) {
  watchAnswers();
  const first = settleAll(wrongCodes(wrong).map((code) => enterCode(code)));
  await waitForAnswers(wrong);
  const good = await settleAll([enterCode(GOOD)]);
  return { wrong: await first, good: good[0] };
}

describe("A · BRK-U-8/BRK-C-1 · C-011/A-008 — el bloqueo frena una ráfaga", () => {
  it(`A · BRK-C-1 · C-011/A-008 — ${BURST} códigos equivocados a la vez: failed_attempts = 5, bloqueo y el resto locked`, async () => {
    await pendingCode();
    const results = await settleAll(wrongCodes(BURST).map(verify));

    expect(await lockout(), "códigos probados y bloqueo").toEqual(lockedAtT);
    expect(tally(results), "respuestas").toEqual({ invalidCode: 4, locked: BURST - 4 });
    expect(await stored(), "sin sesión y el código bueno sin usar").toMatchObject({ sessions: 0, pending: 1 });
  });

  for (const wrong of [5, BURST - 1]) {
    it(`A · BRK-U-8/BRK-C-1 · C-011/A-008 — el código bueno detrás de ${wrong} equivocados responde 429 LOGIN_LOCKED y no abre sesión`, async () => {
      await pendingCode();
      const answers = await goodBehind(wrong);

      expect(answers.good, "el código bueno").toBe(LOCKED);
      expect(tally(answers.wrong), "los equivocados").toEqual({ [INVALID]: 4, [LOCKED]: wrong - 4 });
      expect(await stored(), "sin sesión y el código bueno sin usar").toMatchObject({ sessions: 0, pending: 1 });
      expect(await lockout(), "el bloqueo sigue puesto").toEqual(lockedAtT);
    });
  }

  it(`A · BRK-C-1 · C-011/A-008 — con 4 equivocados ya contados, ${BURST} más a la vez: todos quedan locked y el conteo se queda en 5`, async () => {
    await pendingCode();
    for (let i = 0; i < 4; i++) await registerFailedAttempt(db, T);
    const answers = await settleAll(wrongCodes(BURST).map((code) => enterCode(code)));

    expect(await lockout(), "conteo y bloqueo").toEqual(lockedAtT);
    expect(tally(answers), "respuestas").toEqual({ [LOCKED]: BURST });
    expect(await stored(), "sin sesión y el código bueno sin usar").toMatchObject({ sessions: 0, pending: 1 });
  });
});

describe("CONTROL P-11 — el bloqueo no cambia ni se adelanta", () => {
  it("CONTROL · A-008 — uno por uno: 4 inválidos, el 5.º bloquea y el bueno no entra; a los 15 min exactos sí se puede", async () => {
    await pendingCode();
    const answers: string[] = [];
    for (const code of [...wrongCodes(5), GOOD]) answers.push(await enterCode(code));

    expect(answers).toEqual([INVALID, INVALID, INVALID, INVALID, LOCKED, LOCKED]);
    expect(await lockout()).toEqual(lockedAtT);
    expect(await stored(), "sin sesión y el código bueno sin usar").toMatchObject({ sessions: 0, pending: 1 });
    await createAccessCode(db, { now: at(LOCK_MS), hashSecret: SECRET, generateCode: () => "222222" });
    expect(await enterCode("222222", at(LOCK_MS)), "al terminar el bloqueo").toBe(SIGNED_IN);
  });

  it("CONTROL · A-008 — el código bueno detrás de 4 equivocados (uno menos que el límite) todavía entra y el conteo vuelve a 0", async () => {
    await pendingCode();
    const answers = await goodBehind(4);

    expect(answers.good, "el código bueno").toBe(SIGNED_IN);
    expect(tally(answers.wrong), "los equivocados").toEqual({ [INVALID]: 4 });
    expect(await lockout(), "conteo").toEqual({ failed: 0, lockedUntil: null });
    expect((await stored()).sessions, "sesiones").toBe(1);
  });
});
