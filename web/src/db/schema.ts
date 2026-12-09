import { boolean, integer, pgTable, timestamp, uniqueIndex, varchar } from "drizzle-orm/pg-core";

export const links = pgTable(
  "links",
  {
    id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
    shortCode: varchar("short_code", { length: 6 }).notNull(),
    longUrl: varchar("long_url", { length: 2048 }).notNull(),
    normalizedUrl: varchar("normalized_url", { length: 2048 }).notNull(),
    description: varchar("description", { length: 150 }).notNull(),
    isActive: boolean("is_active").notNull().default(true),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull(),
  },
  (table) => [
    uniqueIndex("links_short_code_unique").on(table.shortCode),
    uniqueIndex("links_normalized_url_unique").on(table.normalizedUrl),
  ],
);
