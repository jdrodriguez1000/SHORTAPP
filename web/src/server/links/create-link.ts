import type { Db } from "@/db/client";
import type { links } from "@/db/schema";
import type { LinkInput } from "./validate-link-input";

export type Link = typeof links.$inferSelect;

export type CreateLinkResult = { kind: "created"; link: Link };

export async function createLink(
  db: Db,
  input: LinkInput,
  deps: { now: () => Date; generateCode: () => string },
): Promise<CreateLinkResult> {
  return { kind: "created", link: {} as Link };
}
