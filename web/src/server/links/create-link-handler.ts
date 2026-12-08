import type { Db } from "@/db/client";

export async function createLinkHandler(
  request: Request,
  deps: {
    db: Db;
    adminUser: string | undefined;
    adminKey: string | undefined;
    now?: () => Date;
    generateCode?: () => string;
  },
): Promise<Response> {
  return new Response(null, { status: 501 });
}
