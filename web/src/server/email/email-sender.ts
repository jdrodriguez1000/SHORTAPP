/** Un correo de solo texto. */
export type EmailMessage = { to: string; subject: string; text: string };

/** Envía un correo; rechaza si no se pudo enviar. */
export type EmailSender = (message: EmailMessage) => Promise<void>;
