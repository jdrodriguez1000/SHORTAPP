import { count, desc, eq } from "drizzle-orm";
import type { Db } from "@/db/client";
import { links } from "@/db/schema";

export const PAGE_SIZE = 10;

/** El número de página de la dirección: solo vale un único valor entero positivo sin ceros ni signos; si no, la 1. */
export function parsePage(values: string[]): number {
  if (values.length !== 1 || !/^[1-9][0-9]*$/.test(values[0])) return 1;
  return Number(values[0]);
}

/**
 * Una página de enlaces activos, del más reciente al más antiguo (si empatan, el guardado de último primero).
 * Una página que no existe entrega la 1. El desplazamiento solo se calcula con una página que existe.
 */
export async function listLinks(db: Db, page: number) {
  const [{ total }] = await db.select({ total: count() }).from(links).where(eq(links.isActive, true));
  const pageCount = Math.ceil(total / PAGE_SIZE);
  const safePage = page <= pageCount ? page : 1;

  const rows = await db
    .select({
      shortCode: links.shortCode,
      longUrl: links.longUrl,
      description: links.description,
      createdAt: links.createdAt,
    })
    .from(links)
    .where(eq(links.isActive, true))
    .orderBy(desc(links.createdAt), desc(links.id))
    .limit(PAGE_SIZE)
    .offset((safePage - 1) * PAGE_SIZE);

  return { links: rows, page: safePage, pageCount };
}
