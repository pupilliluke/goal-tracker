import { Router } from "express";
import { authenticate, getAuthUserId } from "@/middleware/auth";
import { validateBody, validateQuery } from "@/middleware/validation";
import { GoalCreateSchema, GoalUpdateSchema, DateRangeQuerySchema } from "@/schemas";
import { sendSuccess, asyncHandler } from "@/lib/utils/response";
import {
  createGoal,
  getGoals,
  getGoalById,
  updateGoal,
  archiveGoal,
} from "@/lib/services/goalService";
import { getEntriesForGoal } from "@/lib/services/entryService";
import { getUserByFirebaseUid } from "@/lib/services/userService";

const router = Router();

// All routes require authentication
router.use(authenticate);

/**
 * GET /goals - List all goals
 */
router.get(
  "/",
  asyncHandler(async (req, res) => {
    const firebaseUid = getAuthUserId(req);
    const user = await getUserByFirebaseUid(firebaseUid);

    if (!user) {
      throw new Error("User not found");
    }

    const includeArchived = req.query.includeArchived === "true";
    const goals = await getGoals(user.id, includeArchived);

    sendSuccess(res, goals);
  })
);

/**
 * POST /goals - Create a new goal
 */
router.post(
  "/",
  validateBody(GoalCreateSchema),
  asyncHandler(async (req, res) => {
    const firebaseUid = getAuthUserId(req);
    const user = await getUserByFirebaseUid(firebaseUid);

    if (!user) {
      throw new Error("User not found");
    }

    const goal = await createGoal(user.id, req.body);

    sendSuccess(res, goal, 201);
  })
);

/**
 * GET /goals/:id - Get goal detail with recent entries
 */
router.get(
  "/:id",
  asyncHandler(async (req, res) => {
    const firebaseUid = getAuthUserId(req);
    const user = await getUserByFirebaseUid(firebaseUid);

    if (!user) {
      throw new Error("User not found");
    }

    const goal = await getGoalById(req.params.id, user.id);

    // Get last 12 weeks of entries by default
    const entries = await getEntriesForGoal(req.params.id, user.id);

    sendSuccess(res, {
      goal,
      entries: entries.slice(0, 12), // Limit to 12 most recent
    });
  })
);

/**
 * PATCH /goals/:id - Update a goal
 */
router.patch(
  "/:id",
  validateBody(GoalUpdateSchema),
  asyncHandler(async (req, res) => {
    const firebaseUid = getAuthUserId(req);
    const user = await getUserByFirebaseUid(firebaseUid);

    if (!user) {
      throw new Error("User not found");
    }

    const updated = await updateGoal(req.params.id, user.id, req.body);

    sendSuccess(res, updated);
  })
);

/**
 * DELETE /goals/:id - Archive a goal
 */
router.delete(
  "/:id",
  asyncHandler(async (req, res) => {
    const firebaseUid = getAuthUserId(req);
    const user = await getUserByFirebaseUid(firebaseUid);

    if (!user) {
      throw new Error("User not found");
    }

    await archiveGoal(req.params.id, user.id);

    sendSuccess(res, { message: "Goal archived successfully" });
  })
);

/**
 * GET /goals/:id/entries - Get entries for a goal
 */
router.get(
  "/:id/entries",
  validateQuery(DateRangeQuerySchema),
  asyncHandler(async (req, res) => {
    const firebaseUid = getAuthUserId(req);
    const user = await getUserByFirebaseUid(firebaseUid);

    if (!user) {
      throw new Error("User not found");
    }

    const { from, to } = req.query as { from?: string; to?: string };
    const entries = await getEntriesForGoal(req.params.id, user.id, from, to);

    sendSuccess(res, entries);
  })
);

export default router;
