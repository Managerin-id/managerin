import { pgTable, text, serial, timestamp, integer, boolean, numeric } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const gigsTable = pgTable("gigs", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  description: text("description"),
  gigType: text("gig_type").notNull().default("session"),
  venue: text("venue").notNull(),
  city: text("city").notNull(),
  startAt: timestamp("start_at", { withTimezone: true }).notNull(),
  endAt: timestamp("end_at", { withTimezone: true }).notNull(),
  status: text("status").notNull().default("open"), // open | applied | confirmed | completed | cancelled
  payAmount: numeric("pay_amount", { precision: 10, scale: 2 }).notNull(),
  currency: text("currency").notNull().default("USD"),
  instrumentsNeeded: text("instruments_needed").array().notNull().default([]),
  escrowHeld: boolean("escrow_held").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const gigApplicationsTable = pgTable("gig_applications", {
  id: serial("id").primaryKey(),
  gigId: integer("gig_id").notNull().references(() => gigsTable.id, { onDelete: "cascade" }),
  applicantName: text("applicant_name").notNull(),
  message: text("message"),
  appliedAt: timestamp("applied_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertGigSchema = createInsertSchema(gigsTable).omit({ id: true, createdAt: true, updatedAt: true });
export const insertGigApplicationSchema = createInsertSchema(gigApplicationsTable).omit({ id: true, appliedAt: true });

export type InsertGig = z.infer<typeof insertGigSchema>;
export type Gig = typeof gigsTable.$inferSelect;
export type InsertGigApplication = z.infer<typeof insertGigApplicationSchema>;
export type GigApplication = typeof gigApplicationsTable.$inferSelect;
