import { Router, type IRouter } from "express";
import healthRouter from "./health";
import workoutDaysRouter from "./workoutDays";
import exercisesRouter from "./exercises";
import workoutLogsRouter from "./workoutLogs";
import progressionRouter from "./progression";

const router: IRouter = Router();

router.use(healthRouter);
router.use(workoutDaysRouter);
router.use(exercisesRouter);
router.use(workoutLogsRouter);
router.use(progressionRouter);

export default router;
