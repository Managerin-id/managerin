import { pgTable, text, serial, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const privateEventsTable = pgTable("private_events", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  note: text("note"),
  startAt: timestamp("start_at", { withTimezone: true }).notNull(),
  endAt: timestamp("end_at", { withTimezone: true }).notNull(),
  visibility: text("visibility").notNull().default("busy"), // busy | available
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertPrivateEventSchema = createInsertSchema(privateEventsTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertPrivateEvent = z.infer<typeof insertPrivateEventSchema>;
export type PrivateEvent = typeof privateEventsTable.$inferSelect;
