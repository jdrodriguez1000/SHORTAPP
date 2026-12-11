import { mkdtemp, readdir, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createOutboxSender, createResendSender, getEmailSender } from "./email-sender";

// Ninguna prueba sale a internet: el cliente de Resend por defecto también es falso.
const resend = vi.hoisted(() => ({ send: vi.fn(), apiKeys: [] as string[] }));
vi.mock("resend", () => ({
  Resend: class {
    emails = { send: resend.send };
    constructor(apiKey: string) {
      resend.apiKeys.push(apiKey);
    }
  },
}));

const message = { to: "dueno@gmail.com", subject: "Asunto", text: "Línea 1\n\n012345" };
const sent = { from: "ShortApp <onboarding@resend.dev>", ...message };
const accepted = { data: { id: "email-1" }, error: null };

let tempDir: string;

beforeEach(async () => {
  tempDir = await mkdtemp(path.join(tmpdir(), "shortapp-outbox-"));
  resend.send.mockReset().mockResolvedValue(accepted);
  resend.apiKeys.length = 0;
});

afterEach(async () => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  await rm(tempDir, { recursive: true, force: true });
});

describe("P-4: createOutboxSender", () => {
  it("writes one file per email, creating the folder, named by time", async () => {
    const dir = path.join(tempDir, "nested", "outbox");
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2026-12-10T15:00:00.000Z"));

    await createOutboxSender(dir)(message);

    const files = await readdir(dir);
    expect(files).toEqual([expect.stringMatching(/^1796914800000-[0-9a-f]{6}\.json$/)]);
    expect(JSON.parse(await readFile(path.join(dir, files[0]), "utf8"))).toStrictEqual(sent);
  });
});

describe("P-4: createResendSender", () => {
  it("sends the plain text as ShortApp and cuts the request after 10 seconds", async () => {
    const send = vi.fn().mockResolvedValue(accepted);
    const signal = new AbortController().signal;
    const timeout = vi.spyOn(AbortSignal, "timeout").mockReturnValue(signal);

    await createResendSender("re_test", { emails: { send } })(message);

    expect(send.mock.calls).toStrictEqual([[sent, { signal }]]);
    expect(timeout.mock.calls).toEqual([[10_000]]);
  });

  it.each([
    { name: "refused by Resend", name_: "daily_quota_exceeded", statusCode: 429 },
    { name: "cut or without network", name_: "application_error", statusCode: null },
  ])("rejects when the email is $name", async ({ name_, statusCode }) => {
    const send = vi.fn().mockResolvedValue({ data: null, error: { name: name_, message: "x", statusCode } });

    const result = createResendSender("re_test", { emails: { send } })(message);

    await expect(result).rejects.toThrow("EMAIL_SEND_FAILED");
  });
});

describe("P-4: getEmailSender", () => {
  it("uses the folder even when there is also a Resend key", async () => {
    await getEmailSender({ EMAIL_OUTBOX_DIR: tempDir, RESEND_API_KEY: "re_test" })(message);

    expect(await readdir(tempDir)).toHaveLength(1);
    expect(resend.send).not.toHaveBeenCalled();
  });

  it("uses Resend with its key when the folder is empty", async () => {
    await getEmailSender({ EMAIL_OUTBOX_DIR: "", RESEND_API_KEY: "re_test" })(message);

    expect(resend.apiKeys).toEqual(["re_test"]);
    expect(resend.send).toHaveBeenCalledWith(sent, expect.anything());
  });

  it.each([
    { name: "no variables", env: {} },
    { name: "both variables empty", env: { EMAIL_OUTBOX_DIR: "", RESEND_API_KEY: "" } },
  ])("always rejects with $name", async ({ env }) => {
    const result = getEmailSender(env)(message);

    await expect(result).rejects.toThrow("EMAIL_SEND_FAILED");
    expect(resend.send).not.toHaveBeenCalled();
  });
});
