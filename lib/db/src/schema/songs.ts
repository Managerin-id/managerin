import { pgTable, text, serial, timestamp, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { usersTable } from "./users";
import { songCatalogEntriesTable } from "./song_catalog";

export const songsTable = pgTable("songs", {
  id: serial("id").primaryKey(),
  ownerId: integer("owner_id").notNull().references(() => usersTable.id, { onDelete: "cascade" }),
  catalogId: integer("catalog_id").references(() => songCatalogEntriesTable.id),
  title: text("title").notNull(),
  artist: text("artist"),
  key: text("key"),
  tempo: integer("tempo"),
  timeSignature: text("time_signature"),
  tags: text("tags").array().notNull().default([]),
  content: text("content").notNull().default(""),
  notes: text("notes"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertSongSchema = createInsertSchema(songsTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertSong = z.infer<typeof insertSongSchema>;
export type Song = typeof songsTable.$inferSelect;
