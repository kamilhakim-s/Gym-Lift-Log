import { Router, type IRouter, type Request } from "express";
import { eq, and, desc } from "drizzle-orm";
import { db, exercisesTable, workoutLogsTable, workoutDaysTable } from "@workspace/db";
import {
  ListExercisesQueryParams,
  CreateExerciseBody,
  UpdateExerciseBody,
  GetExerciseParams,
  UpdateExerciseParams,
  DeleteExerciseParams,
} from "@workspace/api-zod";
import { requireAuth } from "../middlewares/requireAuth";

const router: IRouter = Router();

type AuthRequest = Request & { userId: string };

async function getExerciseWithCurrentWeight(exerciseId: number, userId: string) {
  const exercise = await db
    .select()
    .from(exercisesTable)
    .where(and(eq(exercisesTable.id, exerciseId), eq(exercisesTable.userId, userId)))
    .limit(1);

  if (!exercise[0]) return null;

  const [lastLog] = await db
    .select()
    .from(workoutLogsTable)
    .where(and(eq(workoutLogsTable.exerciseId, exerciseId), eq(workoutLogsTable.userId, userId)))
    .orderBy(desc(workoutLogsTable.loggedAt))
    .limit(1);

  return {
    ...exercise[0],
    currentWeight: lastLog?.weight ?? null,
  };
}

// GET /exercises
router.get("/exercises", requireAuth, async (req, res) => {
  const { userId } = req as AuthRequest;
  const query = ListExercisesQueryParams.parse(req.query);

  const conditions = [eq(exercisesTable.userId, userId)];
  if (query.workoutDayId) {
    conditions.push(eq(exercisesTable.workoutDayId, query.workoutDayId));
  }

  const exercises = await db
    .select()
    .from(exercisesTable)
    .where(and(...conditions));

  const result = await Promise.all(
    exercises.map(async (ex) => {
      const [lastLog] = await db
        .select()
        .from(workoutLogsTable)
        .where(and(eq(workoutLogsTable.exerciseId, ex.id), eq(workoutLogsTable.userId, userId)))
        .orderBy(desc(workoutLogsTable.loggedAt))
        .limit(1);
      return { ...ex, currentWeight: lastLog?.weight ?? null };
    }),
  );

  res.json(result);
});

// POST /exercises
router.post("/exercises", requireAuth, async (req, res) => {
  const { userId } = req as AuthRequest;
  const body = CreateExerciseBody.parse(req.body);

  const [exercise] = await db
    .insert(exercisesTable)
    .values({ ...body, userId })
    .returning();

  res.status(201).json({ ...exercise, currentWeight: null });
});

// GET /exercises/:id
router.get("/exercises/:id", requireAuth, async (req, res) => {
  const { userId } = req as AuthRequest;
  const { id } = GetExerciseParams.parse({ id: Number(req.params.id) });

  const exercise = await getExerciseWithCurrentWeight(id, userId);
  if (!exercise) {
    res.status(404).json({ error: "Not found" });
    return;
  }

  res.json(exercise);
});

// PUT /exercises/:id
router.put("/exercises/:id", requireAuth, async (req, res) => {
  const { userId } = req as AuthRequest;
  const { id } = UpdateExerciseParams.parse({ id: Number(req.params.id) });
  const body = UpdateExerciseBody.parse(req.body);

  const [updated] = await db
    .update(exercisesTable)
    .set(body)
    .where(and(eq(exercisesTable.id, id), eq(exercisesTable.userId, userId)))
    .returning();

  if (!updated) {
    res.status(404).json({ error: "Not found" });
    return;
  }

  const [lastLog] = await db
    .select()
    .from(workoutLogsTable)
    .where(and(eq(workoutLogsTable.exerciseId, id), eq(workoutLogsTable.userId, userId)))
    .orderBy(desc(workoutLogsTable.loggedAt))
    .limit(1);

  res.json({ ...updated, currentWeight: lastLog?.weight ?? null });
});

// DELETE /exercises/:id
router.delete("/exercises/:id", requireAuth, async (req, res) => {
  const { userId } = req as AuthRequest;
  const { id } = DeleteExerciseParams.parse({ id: Number(req.params.id) });

  await db
    .delete(exercisesTable)
    .where(and(eq(exercisesTable.id, id), eq(exercisesTable.userId, userId)));

  res.status(204).send();
});

// GET /exercises/:id/history
router.get("/exercises/:id/history", requireAuth, async (req, res) => {
  const { userId } = req as AuthRequest;
  const { id } = GetExerciseParams.parse({ id: Number(req.params.id) });

  const exercise = await getExerciseWithCurrentWeight(id, userId);
  if (!exercise) {
    res.status(404).json({ error: "Not found" });
    return;
  }

  const logs = await db
    .select()
    .from(workoutLogsTable)
    .where(and(eq(workoutLogsTable.exerciseId, id), eq(workoutLogsTable.userId, userId)))
    .orderBy(desc(workoutLogsTable.loggedAt));

  const logsWithName = logs.map((l) => ({ ...l, exerciseName: exercise.name }));

  const personalBest = logs.length ? Math.max(...logs.map((l) => l.weight)) : null;
  const firstLoggedAt = logs.length ? logs[logs.length - 1].loggedAt : null;

  let weightTrend: "increasing" | "stable" | "decreasing" = "stable";
  if (logs.length >= 3) {
    const recent = logs.slice(0, 3).map((l) => l.weight);
    if (recent[0] > recent[2]) weightTrend = "increasing";
    else if (recent[0] < recent[2]) weightTrend = "decreasing";
  }

  res.json({
    exercise,
    logs: logsWithName,
    personalBest,
    weightTrend,
    firstLoggedAt: firstLoggedAt ? firstLoggedAt.toISOString() : null,
  });
});

export default router;
