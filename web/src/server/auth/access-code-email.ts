import type { EmailMessage } from "@/server/email/email-sender";
import { texts } from "@/ui/texts";

/** El correo que lleva el código, solo texto y con el código en su propia línea. */
export function buildAccessCodeEmail(to: string, code: string): EmailMessage {
  const { subject, intro, closing } = texts.accessCodeEmail;
  return { to, subject, text: `${intro}\n\n${code}\n\n${closing}` };
}
