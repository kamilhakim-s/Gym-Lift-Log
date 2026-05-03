import { pgTable, serial, text, integer, real, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { workoutDaysTable } from "./workoutDays";

export const exercisesTable = pgTable("exercises", {
  id: serial("id").primaryKey(),
  userId: text("user_id").notNull(),
  workoutDayId: integer("workout_day_id").notNull().references(() => workoutDaysTable.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  targetSets: integer("target_sets").notNull().default(3),
  targetRepsMin: integer("target_reps_min").notNull().default(8),
  targetRepsMax: integer("target_reps_max").notNull().default(10),
  weightUnit: text("weight_unit").notNull().default("kg"),
  notes: text("notes"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertExerciseSchema = createInsertSchema(exercisesTable).omit({ id: true, createdAt: true });
export type InsertExercise = z.infer<typeof insertExerciseSchema>;
export type Exercise = typeof exercisesTable.$inferSelect;
