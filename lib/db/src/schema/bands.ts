import { pgTable, text, serial, timestamp, integer, unique } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { usersTable } from "./users";

export const bandsTable = pgTable("bands", {
  id: serial("id").primaryKey(),
  ownerId: integer("owner_id").notNull().references(() => usersTable.id),
  name: text("name").notNull(),
  genre: text("genre"),
  description: text("description"),
  avatarUrl: text("avatar_url"),
  inviteCode: text("invite_code").notNull().unique(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const bandMembersTable = pgTable("band_members", {
  id: serial("id").primaryKey(),
  bandId: integer("band_id").notNull().references(() => bandsTable.id, { onDelete: "cascade" }),
  userId: integer("user_id").notNull().references(() => usersTable.id, { onDelete: "cascade" }),
  instrument: text("instrument"),
  role: text("role").notNull().default("member"), // leader | member | technician
  joinedAt: timestamp("joined_at", { withTimezone: true }).notNull().defaultNow(),
}, (table) => ({
  uniqueBandUser: unique().on(table.bandId, table.userId),
}));

export const insertBandSchema = createInsertSchema(bandsTable).omit({ id: true, createdAt: true, updatedAt: true });
export const insertBandMemberSchema = createInsertSchema(bandMembersTable).omit({ id: true, joinedAt: true });

export type InsertBand = z.infer<typeof insertBandSchema>;
export type Band = typeof bandsTable.$inferSelect;
export type InsertBandMember = z.infer<typeof insertBandMemberSchema>;
export type BandMember = typeof bandMembersTable.$inferSelect;
