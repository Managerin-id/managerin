import { pgTable, text, serial, timestamp, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { jobsTable } from "./jobs";
import { usersTable } from "./users";

export const liveSessionsTable = pgTable("live_sessions", {
  id: serial("id").primaryKey(),
  jobId: integer("job_id").notNull().unique().references(() => jobsTable.id, { onDelete: "cascade" }),
  activeSongIndex: integer("active_song_index").notNull().default(0),
  captainUserId: integer("captain_user_id").notNull().references(() => usersTable.id),
  status: text("status").notNull().default("backstage"), // backstage | live | ended
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertLiveSessionSchema = createInsertSchema(liveSessionsTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertLiveSession = z.infer<typeof insertLiveSessionSchema>;
export type LiveSession = typeof liveSessionsTable.$inferSelect;
