import { pgTable, text, serial, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

// Katalog master untuk autocomplete judul lagu & artis (bukan tempat simpan lirik/chord)
export const songCatalogEntriesTable = pgTable("song_catalog_entries", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  artist: text("artist"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertSongCatalogEntrySchema = createInsertSchema(songCatalogEntriesTable).omit({ id: true, createdAt: true });
export type InsertSongCatalogEntry = z.infer<typeof insertSongCatalogEntrySchema>;
export type SongCatalogEntry = typeof songCatalogEntriesTable.$inferSelect;
