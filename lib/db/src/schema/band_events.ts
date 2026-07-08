import { pgTable, text, serial, timestamp, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { bandsTable } from "./bands";

export const bandEventsTable = pgTable("band_events", {
  id: serial("id").primaryKey(),
  bandId: integer("band_id").notNull().references(() => bandsTable.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  description: text("description"),
  location: text("location"),
  startAt: timestamp("start_at", { withTimezone: true }).notNull(),
  endAt: timestamp("end_at", { withTimezone: true }).notNull(),
  eventType: text("event_type").notNull().default("rehearsal"), // rehearsal | gig | meeting | other
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertBandEventSchema = createInsertSchema(bandEventsTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertBandEvent = z.infer<typeof insertBandEventSchema>;
export type BandEvent = typeof bandEventsTable.$inferSelect;
