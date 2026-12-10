import type { EmailMessage } from "@/server/email/email-sender";

export function buildAccessCodeEmail(to: string, code: string): EmailMessage {
  return { to, subject: "", text: code };
}
