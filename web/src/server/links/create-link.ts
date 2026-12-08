import { eq } from "drizzle-orm";
import type { Db } from "@/db/client";
import { links } from "@/db/schema";
import { generateUniqueShortCode } from "./short-code";
import type { LinkInput } from "./validate-link-input";

export type Link = typeof links.$inferSelect;

export type CreateLinkResult = { kind: "created"; link: Link };

/**
 * Guarda un enlace nuevo, ya validado, con un código corto que ningún otro enlace usa.
 * La fecha de creación y la de última modificación son el mismo instante.
 */
export async function createLink(
  db: Db,
  input: LinkInput,
  deps: { now: () => Date; generateCode: () => string },
): Promise<CreateLinkResult> {
  const shortCode = await generateUniqueShortCode({
    generate: deps.generateCode,
    exists: async (code) => {
      const found = await db.select({ id: links.id }).from(links).where(eq(links.shortCode, code)).limit(1);
      return found.length > 0;
    },
  });
  const now = deps.now();

  const [link] = await db
    .insert(links)
    .values({
      shortCode,
      longUrl: input.longUrl,
      normalizedUrl: input.longUrl,
      description: input.description,
      createdAt: now,
      updatedAt: now,
    })
    .returning();
  return { kind: "created", link };
}
