export type LinkInput = { longUrl: string; description: string };

export type LinkInputErrors = {
  longUrl?: "INVALID_FORMAT" | "TOO_LONG";
  description?: "REQUIRED" | "TOO_LONG";
};

export type LinkInputResult = { ok: true; value: LinkInput } | { ok: false; fields: LinkInputErrors };

export function validateLinkInput(body: unknown): LinkInputResult {
  return { ok: true, value: { longUrl: String(body), description: "" } };
}
