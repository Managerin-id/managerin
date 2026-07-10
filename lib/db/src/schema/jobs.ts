import { pgTable, text, serial, timestamp, integer, boolean, numeric, date } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { bandsTable } from "./bands";
import { usersTable } from "./users";

export const jobsTable = pgTable("jobs", {
  id: serial("id").primaryKey(),
  bandId: integer("band_id").notNull().references(() => bandsTable.id, { onDelete: "cascade" }),
  venueName: text("venue_name").notNull(),
  venueAddress: text("venue_address"),
  picName: text("pic_name"),
  picPhone: text("pic_phone"),
  date: date("date", { mode: "string" }).notNull(),
  startTime: text("start_time").notNull(), // format "HH:mm"
  endTime: text("end_time").notNull(),
  eventType: text("event_type").notNull().default("reguler"), // reguler | wedding | corporate | guest_star
  dresscode: text("dresscode"),
  fee: numeric("fee", { precision: 12, scale: 2 }).notNull().default("0"),
  dp: numeric("dp", { precision: 12, scale: 2 }).notNull().default("0"),
  notes: text("notes"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const jobParticipantsTable = pgTable("job_participants", {
  id: serial("id").primaryKey(),
  jobId: integer("job_id").notNull().references(() => jobsTable.id, { onDelete: "cascade" }),
  userId: integer("user_id").notNull().references(() => usersTable.id, { onDelete: "cascade" }),
  isSessionPlayer: boolean("is_session_player").notNull().default(false),
  accessExpiresAt: timestamp("access_expires_at", { withTimezone: true }), // null = anggota tetap
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const jobBudgetsTable = pgTable("job_budgets", {
  id: serial("id").primaryKey(),
  jobId: integer("job_id").notNull().unique().references(() => jobsTable.id, { onDelete: "cascade" }),
  expenses: numeric("expenses", { precision: 12, scale: 2 }).notNull().default("0"),
  kasPercentage: numeric("kas_percentage", { precision: 5, scale: 2 }).notNull().default("0"),
});

export const jobEarningsTable = pgTable("job_earnings", {
  id: serial("id").primaryKey(),
  jobId: integer("job_id").notNull().references(() => jobsTable.id, { onDelete: "cascade" }),
  userId: integer("user_id").notNull().references(() => usersTable.id, { onDelete: "cascade" }),
  amount: numeric("amount", { precision: 12, scale: 2 }).notNull(),
  sourceType: text("source_type").notNull(), // band_job | session_player
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertJobSchema = createInsertSchema(jobsTable).omit({ id: true, createdAt: true, updatedAt: true });
export const insertJobParticipantSchema = createInsertSchema(jobParticipantsTable).omit({ id: true, createdAt: true });
export const insertJobBudgetSchema = createInsertSchema(jobBudgetsTable).omit({ id: true });
export const insertJobEarningSchema = createInsertSchema(jobEarningsTable).omit({ id: true, createdAt: true });

export type InsertJob = z.infer<typeof insertJobSchema>;
export type Job = typeof jobsTable.$inferSelect;
export type InsertJobParticipant = z.infer<typeof insertJobParticipantSchema>;
export type JobParticipant = typeof jobParticipantsTable.$inferSelect;
export type InsertJobBudget = z.infer<typeof insertJobBudgetSchema>;
export type JobBudget = typeof jobBudgetsTable.$inferSelect;
export type InsertJobEarning = z.infer<typeof insertJobEarningSchema>;
export type JobEarning = typeof jobEarningsTable.$inferSelect;
