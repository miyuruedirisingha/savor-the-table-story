import { integer, pgEnum, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";

// Reservation status options
export const reservationStatusEnum = pgEnum("reservation_status", [
  "pending",
  "confirmed",
  "cancelled",
  "rejected",
]);

// Reservations table
export const reservations = pgTable("reservations", {
  id: uuid("id").defaultRandom().primaryKey(),

  name: text("name").notNull(),
  email: text("email").notNull(),
  phone: text("phone").notNull(),

  date: text("date").notNull(),
  time: text("time").notNull(),
  guests: text("guests").notNull(),

  requests: text("requests").notNull().default(""),

  status: reservationStatusEnum("status").notNull().default("pending"),

  createdAt: timestamp("created_at", {
    withTimezone: true,
  })
    .notNull()
    .defaultNow(),
});

// Counts how often a visitor did something (login attempts, reservation requests).
// Used to stop password guessing and spam. "key" never contains a raw IP address.
export const rateLimits = pgTable("rate_limits", {
  key: text("key").primaryKey(),
  count: integer("count").notNull().default(1),
  windowStart: timestamp("window_start", { withTimezone: true }).notNull().defaultNow(),
});

// TypeScript types
export type Reservation = typeof reservations.$inferSelect;
export type NewReservation = typeof reservations.$inferInsert;
export type RateLimit = typeof rateLimits.$inferSelect;
