import { pgTable, serial, text, integer, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const workoutDaysTable = pgTable("workout_days", {
  id: serial("id").primaryKey(),
  userId: text("user_id").notNull(),
  name: text("name").notNull(),
  order: integer("order").notNull().default(1),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertWorkoutDaySchema = createInsertSchema(workoutDaysTable).omit({ id: true, createdAt: true });
export type InsertWorkoutDay = z.infer<typeof insertWorkoutDaySchema>;
export type WorkoutDay = typeof workoutDaysTable.$inferSelect;
