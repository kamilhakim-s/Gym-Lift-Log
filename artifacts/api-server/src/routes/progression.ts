import { Router, type IRouter, type Request } from "express";
import { eq, and, desc, gte } from "drizzle-orm";
import { db, workoutLogsTable, exercisesTable, workoutDaysTable } from "@workspace/db";
import { requireAuth } from "../middlewares/requireAuth";

const router: IRouter = Router();

type AuthRequest = Request & { userId: string };

const PROGRESSION_WEEKS_THRESHOLD = 2; // weeks at same weight before nudge
const WEIGHT_INCREMENT_KG = 2.5;
const WEIGHT_INCREMENT_LBS = 5;

// GET /progression/nudges
router.get("/progression/nudges", requireAuth, async (req, res) => {
  const { userId } = req as AuthRequest;

  const exercises = await db
    .select()
    .from(exercisesTable)
    .where(eq(exercisesTable.userId, userId));

  const nudges = [];

  for (const exercise of exercises) {
    const logs = await db
      .select()
      .from(workoutLogsTable)
      .where(and(eq(workoutLogsTable.exerciseId, exercise.id), eq(workoutLogsTable.userId, userId)))
      .orderBy(desc(workoutLogsTable.loggedAt))
      .limit(20);

    if (logs.length < 2) continue;

    const currentWeight = logs[0].weight;
    const weightUnit = logs[0].weightUnit;

    // Find how long they've been at this weight
    const thresholdDate = new Date();
    thresholdDate.setDate(thresholdDate.getDate() - PROGRESSION_WEEKS_THRESHOLD * 7);

    const logsAtCurrentWeight = logs.filter((l) => l.weight === currentWeight);
    if (logsAtCurrentWeight.length < 2) continue;

    const firstAtCurrentWeight = logsAtCurrentWeight[logsAtCurrentWeight.length - 1];
    const weeksAtCurrentWeight =
      (Date.now() - firstAtCurrentWeight.loggedAt.getTime()) / (1000 * 60 * 60 * 24 * 7);

    if (weeksAtCurrentWeight < PROGRESSION_WEEKS_THRESHOLD) continue;

    // Check consecutive completed sessions at this weight
    const consecutiveCompleted = logsAtCurrentWeight.filter((l) => l.completed).length;
    if (consecutiveCompleted < 3) continue;

    const increment = weightUnit === "lbs" ? WEIGHT_INCREMENT_LBS : WEIGHT_INCREMENT_KG;
    const suggestedWeight = currentWeight + increment;

    // Get workout day name
    const [workoutDay] = await db
      .select({ name: workoutDaysTable.name })
      .from(workoutDaysTable)
      .where(eq(workoutDaysTable.id, exercise.workoutDayId))
      .limit(1);

    nudges.push({
      exerciseId: exercise.id,
      exerciseName: exercise.name,
      workoutDayName: workoutDay?.name ?? "Unknown",
      currentWeight,
      weightUnit,
      suggestedWeight,
      weeksAtCurrentWeight: Math.round(weeksAtCurrentWeight * 10) / 10,
      consecutiveCompletedSessions: consecutiveCompleted,
      message: `You've been lifting ${currentWeight}${weightUnit} for ${Math.round(weeksAtCurrentWeight)} week${Math.round(weeksAtCurrentWeight) !== 1 ? "s" : ""} with ${consecutiveCompleted} completed sessions. Time to try ${suggestedWeight}${weightUnit}!`,
    });
  }

  res.json(nudges);
});

// GET /progression/summary
router.get("/progression/summary", requireAuth, async (req, res) => {
  const { userId } = req as AuthRequest;

  const exercises = await db
    .select()
    .from(exercisesTable)
    .where(eq(exercisesTable.userId, userId));

  const allLogs = await db
    .select()
    .from(workoutLogsTable)
    .where(eq(workoutLogsTable.userId, userId))
    .orderBy(desc(workoutLogsTable.loggedAt));

  const totalWeightLifted = allLogs.reduce((sum, l) => sum + l.weight * l.sets, 0);

  // Get unique session dates (group by day)
  const sessionDatesSet = new Set(
    allLogs.map((l) => l.loggedAt.toISOString().split("T")[0]),
  );
  const sessionDates = Array.from(sessionDatesSet).sort((a, b) => b.localeCompare(a));
  const recentSessionDates = sessionDates.slice(0, 10).map((d) => new Date(d).toISOString());

  // Calculate longest streak
  let longestStreakDays = 0;
  let currentStreak = 0;
  let prevDate: Date | null = null;
  for (const dateStr of [...sessionDates].reverse()) {
    const date = new Date(dateStr);
    if (prevDate) {
      const diff = (date.getTime() - prevDate.getTime()) / (1000 * 60 * 60 * 24);
      if (diff <= 2) {
        currentStreak++;
      } else {
        currentStreak = 1;
      }
    } else {
      currentStreak = 1;
    }
    longestStreakDays = Math.max(longestStreakDays, currentStreak);
    prevDate = date;
  }

  // Count exercises ready to progress (same weight for 2+ weeks with completions)
  let exercisesReadyToProgress = 0;
  const thresholdDate = new Date();
  thresholdDate.setDate(thresholdDate.getDate() - PROGRESSION_WEEKS_THRESHOLD * 7);

  for (const exercise of exercises) {
    const logs = await db
      .select()
      .from(workoutLogsTable)
      .where(and(eq(workoutLogsTable.exerciseId, exercise.id), eq(workoutLogsTable.userId, userId)))
      .orderBy(desc(workoutLogsTable.loggedAt))
      .limit(10);

    if (logs.length < 3) continue;
    const currentWeight = logs[0].weight;
    const logsAtCurrentWeight = logs.filter((l) => l.weight === currentWeight && l.completed);
    if (logsAtCurrentWeight.length >= 3) {
      const firstAtCurrent = logsAtCurrentWeight[logsAtCurrentWeight.length - 1];
      const weeks = (Date.now() - firstAtCurrent.loggedAt.getTime()) / (1000 * 60 * 60 * 24 * 7);
      if (weeks >= PROGRESSION_WEEKS_THRESHOLD) exercisesReadyToProgress++;
    }
  }

  res.json({
    totalExercises: exercises.length,
    totalWorkoutSessions: sessionDates.length,
    exercisesReadyToProgress,
    longestStreakDays,
    recentSessionDates,
    totalWeightLifted: Math.round(totalWeightLifted * 10) / 10,
  });
});

export default router;
