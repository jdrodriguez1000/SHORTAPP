import type { Db } from "@/db/client";
import { jsonResponse } from "@/server/http/json";

export async function listLinksHandler(
  request: Request,
  deps: { db: Db; hashSecret: string | undefined; now?: () => Date },
): Promise<Response> {
  void request;
  void deps;
  return jsonResponse({}, 200);
}
