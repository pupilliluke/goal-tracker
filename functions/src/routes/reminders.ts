import { Router, Request, Response } from "express";
import { authenticate, getAuthUserId } from "../middleware/auth";
import { ReminderCreateSchema, ReminderUpdateSchema } from "../schemas";
import * as reminderService from "../services/reminderService";
import { sendSuccess, sendError } from "../lib/responses";

const router = Router();

// All routes require authentication
router.use(authenticate);

/**
 * GET /api/reminders
 * List all reminders for the authenticated user
 */
router.get("/", async (req: Request, res: Response) => {
  try {
    const userId = getAuthUserId(req);
    const { completed, goalId, tags } = req.query;

    const filters: any = {};
    if (completed !== undefined) {
      filters.completed = completed === "true";
    }
    if (goalId) {
      filters.goalId = goalId as string;
    }
    if (tags) {
      filters.tags = Array.isArray(tags) ? tags : [tags];
    }

    const reminders = await reminderService.getReminders(userId, filters);
    sendSuccess(res, reminders);
  } catch (error: any) {
    sendError(res, error.message);
  }
});

/**
 * GET /api/reminders/due
 * Get reminders due today or overdue
 */
router.get("/due", async (req: Request, res: Response) => {
  try {
    const userId = getAuthUserId(req);
    const reminders = await reminderService.getDueReminders(userId);
    sendSuccess(res, reminders);
  } catch (error: any) {
    sendError(res, error.message);
  }
});

/**
 * POST /api/reminders
 * Create a new reminder
 */
router.post("/", async (req: Request, res: Response) => {
  try {
    const userId = getAuthUserId(req);
    const data = ReminderCreateSchema.parse(req.body);

    const reminder = await reminderService.createReminder({
      userId,
      ...data,
    });

    sendSuccess(res, reminder, 201);
  } catch (error: any) {
    sendError(res, error.message, 400);
  }
});

/**
 * GET /api/reminders/:id
 * Get a specific reminder
 */
router.get("/:id", async (req: Request, res: Response) => {
  try {
    const userId = getAuthUserId(req);
    const { id } = req.params;

    const reminder = await reminderService.getReminder(id, userId);

    if (!reminder) {
      sendError(res, "Reminder not found", 404);
      return;
    }

    sendSuccess(res, reminder);
  } catch (error: any) {
    if (error.message === "Unauthorized") {
      sendError(res, "Unauthorized", 403);
      return;
    }
    sendError(res, error.message);
  }
});

/**
 * PATCH /api/reminders/:id
 * Update a reminder
 */
router.patch("/:id", async (req: Request, res: Response) => {
  try {
    const userId = getAuthUserId(req);
    const { id } = req.params;
    const data = ReminderUpdateSchema.parse(req.body);

    const updated = await reminderService.updateReminder(id, userId, data);
    sendSuccess(res, updated);
  } catch (error: any) {
    if (error.message === "Reminder not found") {
      sendError(res, "Reminder not found", 404);
      return;
    }
    if (error.message === "Unauthorized") {
      sendError(res, "Unauthorized", 403);
      return;
    }
    sendError(res, error.message, 400);
  }
});

/**
 * DELETE /api/reminders/:id
 * Delete a reminder
 */
router.delete("/:id", async (req: Request, res: Response) => {
  try {
    const userId = getAuthUserId(req);
    const { id } = req.params;

    await reminderService.deleteReminder(id, userId);
    sendSuccess(res, { deleted: true });
  } catch (error: any) {
    if (error.message === "Reminder not found") {
      sendError(res, "Reminder not found", 404);
      return;
    }
    if (error.message === "Unauthorized") {
      sendError(res, "Unauthorized", 403);
      return;
    }
    sendError(res, error.message);
  }
});

export default router;
