import { Router, type IRouter, type Request } from "express";
import { eq, and, desc } from "drizzle-orm";
import { db, workoutLogsTable, exercisesTable } from "@workspace/db";
import {
  ListWorkoutLogsQueryParams,
  CreateWorkoutLogBody,
  UpdateWorkoutLogBody,
  UpdateWorkoutLogParams,
  DeleteWorkoutLogParams,
} from "@workspace/api-zod";
import { requireAuth } from "../middlewares/requireAuth";

const router: IRouter = Router();

type AuthRequest = Request & { userId: string };

// GET /workout-logs
router.get("/workout-logs", requireAuth, async (req, res) => {
  const { userId } = req as AuthRequest;
  const query = ListWorkoutLogsQueryParams.parse(req.query);

  const conditions = [eq(workoutLogsTable.userId, userId)];
  if (query.exerciseId) {
    conditions.push(eq(workoutLogsTable.exerciseId, query.exerciseId));
  }

  const logs = await db
    .select()
    .from(workoutLogsTable)
    .where(and(...conditions))
    .orderBy(desc(workoutLogsTable.loggedAt))
    .limit(query.limit ?? 20);

  // Enrich with exercise name
  const exerciseIds = [...new Set(logs.map((l) => l.exerciseId))];
  const exerciseMap: Record<number, string> = {};
  for (const exId of exerciseIds) {
    const [ex] = await db
      .select({ name: exercisesTable.name })
      .from(exercisesTable)
      .where(eq(exercisesTable.id, exId))
      .limit(1);
    if (ex) exerciseMap[exId] = ex.name;
  }

  const result = logs.map((l) => ({
    ...l,
    exerciseName: exerciseMap[l.exerciseId] ?? "Unknown",
  }));

  res.json(result);
});

// POST /workout-logs
router.post("/workout-logs", requireAuth, async (req, res) => {
  const { userId } = req as AuthRequest;
  const body = CreateWorkoutLogBody.parse(req.body);

  // Verify exercise belongs to user
  const [exercise] = await db
    .select()
    .from(exercisesTable)
    .where(and(eq(exercisesTable.id, body.exerciseId), eq(exercisesTable.userId, userId)))
    .limit(1);

  if (!exercise) {
    res.status(404).json({ error: "Exercise not found" });
    return;
  }

  const [log] = await db
    .insert(workoutLogsTable)
    .values({
      userId,
      exerciseId: body.exerciseId,
      weight: body.weight,
      weightUnit: body.weightUnit ?? exercise.weightUnit,
      sets: body.sets ?? 3,
      repsPerSet: body.repsPerSet ?? 10,
      completed: body.completed ?? true,
      notes: body.notes,
    })
    .returning();

  res.status(201).json({ ...log, exerciseName: exercise.name });
});

// PUT /workout-logs/:id
router.put("/workout-logs/:id", requireAuth, async (req, res) => {
  const { userId } = req as AuthRequest;
  const { id } = UpdateWorkoutLogParams.parse({ id: Number(req.params.id) });
  const body = UpdateWorkoutLogBody.parse(req.body);

  const [log] = await db
    .update(workoutLogsTable)
    .set(body)
    .where(and(eq(workoutLogsTable.id, id), eq(workoutLogsTable.userId, userId)))
    .returning();

  if (!log) {
    res.status(404).json({ error: "Not found" });
    return;
  }

  const [exercise] = await db
    .select({ name: exercisesTable.name })
    .from(exercisesTable)
    .where(eq(exercisesTable.id, log.exerciseId))
    .limit(1);

  res.json({ ...log, exerciseName: exercise?.name ?? "Unknown" });
});

// DELETE /workout-logs/:id
router.delete("/workout-logs/:id", requireAuth, async (req, res) => {
  const { userId } = req as AuthRequest;
  const { id } = DeleteWorkoutLogParams.parse({ id: Number(req.params.id) });

  await db
    .delete(workoutLogsTable)
    .where(and(eq(workoutLogsTable.id, id), eq(workoutLogsTable.userId, userId)));

  res.status(204).send();
});

export default router;
