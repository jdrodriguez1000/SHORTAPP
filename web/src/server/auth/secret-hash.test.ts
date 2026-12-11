import { createHmac } from "node:crypto";
import { describe, expect, it } from "vitest";
import { hashSecret } from "./secret-hash";

const SECRET = "s".repeat(32);

describe("P-2: hashSecret", () => {
  it("P-2: is the HMAC-SHA256 of the value with the secret, in lowercase hexadecimal", () => {
    const expected = createHmac("sha256", SECRET).update("012345").digest("hex");

    const hash = hashSecret("012345", SECRET);

    expect(hash).toBe(expected);
    expect(hash).toMatch(/^[0-9a-f]{64}$/);
  });

  it("P-2: changes when the secret changes", () => {
    expect(hashSecret("012345", SECRET)).not.toBe(hashSecret("012345", "t".repeat(32)));
  });
});
