import { Router, Request, Response } from "express";
import { authenticate, getAuthUserId } from "../middleware/auth";
import * as progressService from "../services/progressService";
import { sendSuccess, sendError } from "../lib/responses";

const router = Router();

// All routes require authentication
router.use(authenticate);

/**
 * GET /api/progress
 * Get user progress (level, points, achievements, stats)
 */
router.get("/", async (req: Request, res: Response) => {
  try {
    const userId = getAuthUserId(req);
    const progress = await progressService.getUserProgress(userId);
    sendSuccess(res, progress);
  } catch (error: any) {
    sendError(res, error.message);
  }
});

/**
 * GET /api/progress/achievements
 * Get all possible achievements (both locked and unlocked)
 */
router.get("/achievements", async (req: Request, res: Response) => {
  try {
    const userId = getAuthUserId(req);
    const userProgress = await progressService.getUserProgress(userId);
    const allAchievements = progressService.getAllAchievements();

    // Mark which are unlocked
    const achievementsWithStatus = allAchievements.map((achievement) => {
      const unlocked = userProgress.achievements.find((a) => a.type === achievement.type);
      return {
        ...achievement,
        unlocked: !!unlocked,
        unlockedAt: unlocked?.unlockedAt,
      };
    });

    sendSuccess(res, achievementsWithStatus);
  } catch (error: any) {
    sendError(res, error.message);
  }
});

/**
 * POST /api/progress/stats
 * Update user progress stats
 */
router.post("/stats", async (req: Request, res: Response) => {
  try {
    const userId = getAuthUserId(req);
    const updates = req.body;

    const progress = await progressService.updateProgressStats(userId, updates);
    sendSuccess(res, progress);
  } catch (error: any) {
    sendError(res, error.message, 400);
  }
});

/**
 * POST /api/progress/streaks
 * Update user streaks
 */
router.post("/streaks", async (req: Request, res: Response) => {
  try {
    const userId = getAuthUserId(req);
    const { goals, habits } = req.body;

    const streaks: any = {};
    if (goals !== undefined) streaks.goals = goals;
    if (habits !== undefined) streaks.habits = habits;

    const progress = await progressService.updateStreaks(userId, streaks);
    sendSuccess(res, progress);
  } catch (error: any) {
    sendError(res, error.message, 400);
  }
});

/**
 * POST /api/progress/points
 * Add points to user
 */
router.post("/points", async (req: Request, res: Response) => {
  try {
    const userId = getAuthUserId(req);
    const { points } = req.body;

    if (typeof points !== "number" || points <= 0) {
      return sendError(res, "Points must be a positive number", 400);
    }

    const progress = await progressService.addPoints(userId, points);
    sendSuccess(res, progress);
  } catch (error: any) {
    sendError(res, error.message, 400);
  }
});

export default router;
