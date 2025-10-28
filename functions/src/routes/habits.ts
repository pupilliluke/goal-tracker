import { Router, Request, Response } from "express";
import { authenticate, getAuthUserId } from "../middleware/auth";
import { HabitCreateSchema, HabitUpdateSchema, HabitCompletionCreateSchema } from "../schemas";
import * as habitService from "../services/habitService";
import { sendSuccess, sendError } from "../lib/responses";

const router = Router();

// All routes require authentication
router.use(authenticate);

/**
 * GET /api/habits
 * List all habits for the authenticated user
 */
router.get("/", async (req: Request, res: Response) => {
  try {
    const userId = getAuthUserId(req);
    const { archived, goalId } = req.query;

    const filters: any = {};
    if (archived !== undefined) {
      filters.archived = archived === "true";
    }
    if (goalId) {
      filters.goalId = goalId as string;
    }

    const habits = await habitService.getHabits(userId, filters);
    sendSuccess(res, habits);
  } catch (error: any) {
    sendError(res, error.message);
  }
});

/**
 * POST /api/habits
 * Create a new habit
 */
router.post("/", async (req: Request, res: Response) => {
  try {
    const userId = getAuthUserId(req);
    const data = HabitCreateSchema.parse(req.body);

    const habit = await habitService.createHabit({
      userId,
      ...data,
    });

    sendSuccess(res, habit, 201);
  } catch (error: any) {
    sendError(res, error.message, 400);
  }
});

/**
 * GET /api/habits/:id
 * Get a specific habit
 */
router.get("/:id", async (req: Request, res: Response) => {
  try {
    const userId = getAuthUserId(req);
    const { id } = req.params;

    const habit = await habitService.getHabit(id, userId);

    if (!habit) {
      return sendError(res, "Habit not found", 404);
    }

    sendSuccess(res, habit);
  } catch (error: any) {
    if (error.message === "Unauthorized") {
      return sendError(res, "Unauthorized", 403);
    }
    sendError(res, error.message);
  }
});

/**
 * PATCH /api/habits/:id
 * Update a habit
 */
router.patch("/:id", async (req: Request, res: Response) => {
  try {
    const userId = getAuthUserId(req);
    const { id } = req.params;
    const updates = HabitUpdateSchema.parse(req.body);

    const habit = await habitService.updateHabit(id, userId, updates);
    sendSuccess(res, habit);
  } catch (error: any) {
    if (error.message === "Habit not found") {
      return sendError(res, "Habit not found", 404);
    }
    if (error.message === "Unauthorized") {
      return sendError(res, "Unauthorized", 403);
    }
    sendError(res, error.message, 400);
  }
});

/**
 * DELETE /api/habits/:id
 * Delete a habit
 */
router.delete("/:id", async (req: Request, res: Response) => {
  try {
    const userId = getAuthUserId(req);
    const { id } = req.params;

    await habitService.deleteHabit(id, userId);
    sendSuccess(res, { message: "Habit deleted" });
  } catch (error: any) {
    if (error.message === "Habit not found") {
      return sendError(res, "Habit not found", 404);
    }
    if (error.message === "Unauthorized") {
      return sendError(res, "Unauthorized", 403);
    }
    sendError(res, error.message);
  }
});

/**
 * GET /api/habits/:id/completions
 * Get completions for a habit
 */
router.get("/:id/completions", async (req: Request, res: Response) => {
  try {
    const userId = getAuthUserId(req);
    const { id } = req.params;
    const { from, to } = req.query;

    const dateRange: any = {};
    if (from) dateRange.from = from as string;
    if (to) dateRange.to = to as string;

    const completions = await habitService.getHabitCompletions(
      id,
      userId,
      Object.keys(dateRange).length > 0 ? dateRange : undefined
    );

    sendSuccess(res, completions);
  } catch (error: any) {
    sendError(res, error.message);
  }
});

/**
 * POST /api/habits/:id/completions
 * Set completion status for a habit on a specific date
 */
router.post("/:id/completions", async (req: Request, res: Response) => {
  try {
    const userId = getAuthUserId(req);
    const { id } = req.params;
    const data = HabitCompletionCreateSchema.parse(req.body);

    const completion = await habitService.setHabitCompletion({
      habitId: id,
      userId,
      ...data,
    });

    sendSuccess(res, completion, 201);
  } catch (error: any) {
    sendError(res, error.message, 400);
  }
});

export default router;
