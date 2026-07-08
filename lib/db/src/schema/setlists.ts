import { pgTable, text, serial, timestamp, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { bandsTable } from "./bands";
import { songsTable } from "./songs";

export const setlistsTable = pgTable("setlists", {
  id: serial("id").primaryKey(),
  bandId: integer("band_id").notNull().references(() => bandsTable.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  description: text("description"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const setlistSongsTable = pgTable("setlist_songs", {
  id: serial("id").primaryKey(),
  setlistId: integer("setlist_id").notNull().references(() => setlistsTable.id, { onDelete: "cascade" }),
  songId: integer("song_id").notNull().references(() => songsTable.id, { onDelete: "cascade" }),
  position: integer("position").notNull().default(0),
});

export const insertSetlistSchema = createInsertSchema(setlistsTable).omit({ id: true, createdAt: true, updatedAt: true });
export const insertSetlistSongSchema = createInsertSchema(setlistSongsTable).omit({ id: true });

export type InsertSetlist = z.infer<typeof insertSetlistSchema>;
export type Setlist = typeof setlistsTable.$inferSelect;
export type InsertSetlistSong = z.infer<typeof insertSetlistSongSchema>;
export type SetlistSong = typeof setlistSongsTable.$inferSelect;
