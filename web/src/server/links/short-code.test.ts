import { describe, expect, it } from "vitest";
import { generateShortCode, generateUniqueShortCode } from "./short-code";

// Generador falso: entrega los códigos en orden y cuenta cuántas veces lo llamaron.
function fakeGenerator(codes: string[]) {
  const calls = { count: 0 };
  const generate = () => codes[calls.count++] ?? "";
  return { generate, calls };
}

// exists falso: dice que ya existen los códigos de la lista `taken`.
function takenCodes(taken: string[]) {
  return async (code: string) => taken.includes(code);
}

describe("P-6: generateShortCode", () => {
  it("TC-036: every generated code has exactly 6 characters from a-z, A-Z and 0-9", () => {
    const codes = Array.from({ length: 200 }, () => generateShortCode());

    const wrong = codes.filter((code) => !/^[A-Za-z0-9]{6}$/.test(code));

    expect(wrong).toStrictEqual([]);
  });
});

describe("P-6: generateUniqueShortCode", () => {
  it("TC-035: returns the first code that does not exist yet", async () => {
    const { generate, calls } = fakeGenerator(["aB3xY9", "Zz9Yy8"]);

    const code = await generateUniqueShortCode({ generate, exists: takenCodes(["aB3xY9"]) });

    expect(code).toBe("Zz9Yy8");
    expect(calls.count).toBe(2);
  });

  it("TC-035: after 5 existing codes (default) it throws SHORT_CODE_EXHAUSTED", async () => {
    const taken = ["aaaaa1", "aaaaa2", "aaaaa3", "aaaaa4", "aaaaa5"];
    const { generate, calls } = fakeGenerator([...taken, "Free06"]);

    const attempt = generateUniqueShortCode({ generate, exists: takenCodes(taken) });

    await expect(attempt).rejects.toThrow(new Error("SHORT_CODE_EXHAUSTED"));
    expect(calls.count).toBe(5);
  });

  it("TC-035: maxAttempts changes how many codes it tries", async () => {
    const { generate, calls } = fakeGenerator(["aaaaa1", "aaaaa2", "Free03"]);

    const attempt = generateUniqueShortCode({ generate, exists: takenCodes(["aaaaa1", "aaaaa2"]), maxAttempts: 2 });

    await expect(attempt).rejects.toThrow(new Error("SHORT_CODE_EXHAUSTED"));
    expect(calls.count).toBe(2);
  });
});
