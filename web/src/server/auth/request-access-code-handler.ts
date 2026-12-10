import type { Db } from "@/db/client";
import type { EmailSender } from "@/server/email/email-sender";

export async function requestAccessCodeHandler(
  request: Request,
  deps: {
    db: Db;
    authorizedEmail: string | undefined;
    hashSecret: string | undefined;
    sendEmail: EmailSender;
    now?: () => Date;
    generateCode?: () => string;
  },
): Promise<Response> {
  return new Response(null, { status: request && deps ? 501 : 500 });
}
