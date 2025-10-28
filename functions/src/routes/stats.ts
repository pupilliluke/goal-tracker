import { Router } from "express";
import { authenticate, getAuthUserId } from "@/middleware/auth";
import { validateQuery } from "@/middleware/validation";
import { WeekQuerySchema, TrendsQuerySchema } from "@/schemas";
import { sendSuccess, asyncHandler } from "@/lib/utils/response";
import {
  getWeeklySnapshot,
  computeWeeklySnapshot,
  getTrendData,
} from "@/lib/services/statsService";
import { getUserByFirebaseUid } from "@/lib/services/userService";
import { getMondayOfWeek } from "@/lib/utils/date";

const router = Router();

// All routes require authentication
router.use(authenticate);

/**
 * GET /stats/weekly - Get weekly snapshot
 */
router.get(
  "/weekly",
  validateQuery(WeekQuerySchema),
  asyncHandler(async (req, res) => {
    const firebaseUid = getAuthUserId(req);
    const user = await getUserByFirebaseUid(firebaseUid);

    if (!user) {
      throw new Error("User not found");
    }

    const { week } = req.query as { week: string };
    let snapshot = await getWeeklySnapshot(user.id, week);

    // If snapshot doesn't exist, compute it
    if (!snapshot) {
      // Parse week to get Monday date
      // This is a simplified version; you may want to use a proper ISO week parser
      const weekMatch = week.match(/^(\d{4})-W(\d{2})$/);
      if (!weekMatch) {
        throw new Error("Invalid week format");
      }

      // For now, use current week's Monday
      // TODO: Properly parse ISO week to Monday date
      const monday = getMondayOfWeek(new Date());
      snapshot = await computeWeeklySnapshot(user.id, monday);
    }

    sendSuccess(res, snapshot);
  })
);

/**
 * GET /stats/trends - Get trend data for charts
 */
router.get(
  "/trends",
  validateQuery(TrendsQuerySchema),
  asyncHandler(async (req, res) => {
    const firebaseUid = getAuthUserId(req);
    const user = await getUserByFirebaseUid(firebaseUid);

    if (!user) {
      throw new Error("User not found");
    }

    const { window } = req.query as { window: string };
    const weeks = parseInt(window.replace("w", ""), 10);

    const trends = await getTrendData(user.id, weeks);

    sendSuccess(res, trends);
  })
);

/**
 * POST /stats/recompute - Recompute all aggregates (admin)
 */
router.post(
  "/recompute",
  asyncHandler(async (req, res) => {
    // TODO: Add admin check or secret key validation
    // For now, just return a message
    sendSuccess(res, { message: "Recompute triggered (not implemented yet)" });
  })
);

export default router;
