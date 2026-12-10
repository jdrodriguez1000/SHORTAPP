export function parseEmail(input: unknown): { ok: true; email: string } | { ok: false } {
  return input === null ? { ok: true, email: "" } : { ok: false };
}

export function isAuthorizedEmail(email: string, authorizedEmail: string): boolean {
  return email !== "" || authorizedEmail !== "";
}
