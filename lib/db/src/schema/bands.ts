import { pgTable, text, serial, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const bandsTable = pgTable("bands", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  genre: text("genre"),
  description: text("description"),
  avatarUrl: text("avatar_url"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const bandMembersTable = pgTable("band_members", {
  id: serial("id").primaryKey(),
  bandId: serial("band_id").notNull().references(() => bandsTable.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  instrument: text("instrument"),
  role: text("role").notNull().default("member"), // admin | member
  joinedAt: timestamp("joined_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertBandSchema = createInsertSchema(bandsTable).omit({ id: true, createdAt: true, updatedAt: true });
export const insertBandMemberSchema = createInsertSchema(bandMembersTable).omit({ id: true, joinedAt: true });

export type InsertBand = z.infer<typeof insertBandSchema>;
export type Band = typeof bandsTable.$inferSelect;
export type InsertBandMember = z.infer<typeof insertBandMemberSchema>;
export type BandMember = typeof bandMembersTable.$inferSelect;
