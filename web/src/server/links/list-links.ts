import type { Db } from "@/db/client";

export const PAGE_SIZE = 10;

export function parsePage(values: string[]): number {
  void values;
  return 1;
}

export async function listLinks(
  db: Db,
  page: number,
): Promise<{
  links: { shortCode: string; longUrl: string; description: string; createdAt: Date }[];
  page: number;
  pageCount: number;
}> {
  void db;
  void page;
  return { links: [], page: 1, pageCount: 0 };
}
