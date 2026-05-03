import { Router, type IRouter, type Request } from "express";
import { eq, and, asc } from "drizzle-orm";
import { db, workoutDaysTable, exercisesTable } from "@workspace/db";
import {
  CreateWorkoutDayBody,
  UpdateWorkoutDayBody,
  GetWorkoutDayParams,
  UpdateWorkoutDayParams,
  DeleteWorkoutDayParams,
} from "@workspace/api-zod";
import { requireAuth } from "../middlewares/requireAuth";

const router: IRouter = Router();

type AuthRequest = Request & { userId: string };

// GET /workout-days
router.get("/workout-days", requireAuth, async (req, res) => {
  const { userId } = req as AuthRequest;
  const days = await db
    .select()
    .from(workoutDaysTable)
    .where(eq(workoutDaysTable.userId, userId))
    .orderBy(asc(workoutDaysTable.order));

  const result = await Promise.all(
    days.map(async (day) => {
      const exercises = await db
        .select()
        .from(exercisesTable)
        .where(
          and(
            eq(exercisesTable.workoutDayId, day.id),
            eq(exercisesTable.userId, userId),
          ),
        );
      return { ...day, exercises };
    }),
  );

  res.json(result);
});

// POST /workout-days
router.post("/workout-days", requireAuth, async (req, res) => {
  const { userId } = req as AuthRequest;
  const body = CreateWorkoutDayBody.parse(req.body);

  const [day] = await db
    .insert(workoutDaysTable)
    .values({ ...body, userId })
    .returning();

  res.status(201).json({ ...day, exercises: [] });
});

// GET /workout-days/:id
router.get("/workout-days/:id", requireAuth, async (req, res) => {
  const { userId } = req as AuthRequest;
  const { id } = GetWorkoutDayParams.parse({ id: Number(req.params.id) });

  const [day] = await db
    .select()
    .from(workoutDaysTable)
    .where(and(eq(workoutDaysTable.id, id), eq(workoutDaysTable.userId, userId)));

  if (!day) {
    res.status(404).json({ error: "Not found" });
    return;
  }

  const exercises = await db
    .select()
    .from(exercisesTable)
    .where(
      and(
        eq(exercisesTable.workoutDayId, id),
        eq(exercisesTable.userId, userId),
      ),
    );

  res.json({ ...day, exercises });
});

// PUT /workout-days/:id
router.put("/workout-days/:id", requireAuth, async (req, res) => {
  const { userId } = req as AuthRequest;
  const { id } = UpdateWorkoutDayParams.parse({ id: Number(req.params.id) });
  const body = UpdateWorkoutDayBody.parse(req.body);

  const [day] = await db
    .update(workoutDaysTable)
    .set(body)
    .where(and(eq(workoutDaysTable.id, id), eq(workoutDaysTable.userId, userId)))
    .returning();

  if (!day) {
    res.status(404).json({ error: "Not found" });
    return;
  }

  const exercises = await db
    .select()
    .from(exercisesTable)
    .where(
      and(
        eq(exercisesTable.workoutDayId, id),
        eq(exercisesTable.userId, userId),
      ),
    );

  res.json({ ...day, exercises });
});

// DELETE /workout-days/:id
router.delete("/workout-days/:id", requireAuth, async (req, res) => {
  const { userId } = req as AuthRequest;
  const { id } = DeleteWorkoutDayParams.parse({ id: Number(req.params.id) });

  await db
    .delete(workoutDaysTable)
    .where(and(eq(workoutDaysTable.id, id), eq(workoutDaysTable.userId, userId)));

  res.status(204).send();
});

export default router;
