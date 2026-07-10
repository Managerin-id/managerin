import { pgTable, text, serial, timestamp, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { bandsTable } from "./bands";
import { usersTable } from "./users";
import { jobsTable } from "./jobs";

export const activityLogsTable = pgTable("activity_logs", {
  id: serial("id").primaryKey(),
  bandId: integer("band_id").notNull().references(() => bandsTable.id, { onDelete: "cascade" }),
  jobId: integer("job_id").references(() => jobsTable.id, { onDelete: "cascade" }),
  userId: integer("user_id").references(() => usersTable.id),
  action: text("action").notNull(),
  actorName: text("actor_name").notNull(),
  entityType: text("entity_type").notNull(), // gig | setlist | song | member | event | band | job
  entityId: integer("entity_id"),
  entityName: text("entity_name"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertActivityLogSchema = createInsertSchema(activityLogsTable).omit({ id: true, createdAt: true });
export type InsertActivityLog = z.infer<typeof insertActivityLogSchema>;
export type ActivityLog = typeof activityLogsTable.$inferSelect;
