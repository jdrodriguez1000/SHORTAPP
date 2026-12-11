import { boolean, index, integer, pgTable, timestamp, uniqueIndex, varchar } from "drizzle-orm/pg-core";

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

// Códigos de acceso y sesiones: se guarda solo la huella, nunca el código ni el token (C-019).
export const accessCodes = pgTable("access_codes", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  codeHash: varchar("code_hash", { length: 64 }).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull(),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  usedAt: timestamp("used_at", { withTimezone: true }),
  voidedAt: timestamp("voided_at", { withTimezone: true }),
});

export const sessions = pgTable(
  "sessions",
  {
    id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
    tokenHash: varchar("token_hash", { length: 64 }).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull(),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  },
  (table) => [uniqueIndex("sessions_token_hash_unique").on(table.tokenHash)],
);

// Pedidos de código aceptados: con ellos se calcula el límite de envíos (C-020).
export const accessCodeRequests = pgTable(
  "access_code_requests",
  {
    id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
    requestedAt: timestamp("requested_at", { withTimezone: true }).notNull(),
  },
  (table) => [index("access_code_requests_requested_at_idx").on(table.requestedAt)],
);

// Una sola fila (id = 1): los códigos equivocados cuentan en total, sin importar quién los escriba (A-008).
export const loginLockout = pgTable("login_lockout", {
  id: integer("id").primaryKey(),
  failedAttempts: integer("failed_attempts").notNull().default(0),
  lockedUntil: timestamp("locked_until", { withTimezone: true }),
});
