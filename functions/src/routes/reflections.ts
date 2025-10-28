import { Router, Request, Response } from "express";
import { authenticate, getAuthUserId } from "../middleware/auth";
import { ReflectionCreateSchema, ReflectionUpdateSchema } from "../schemas";
import * as reflectionService from "../services/reflectionService";
import { sendSuccess, sendError } from "../lib/responses";

const router = Router();

// All routes require authentication
router.use(authenticate);

/**
 * GET /api/reflections
 * List all reflections for the authenticated user
 */
router.get("/", async (req: Request, res: Response) => {
  try {
    const userId = getAuthUserId(req);
    const { type, period, tags, limit } = req.query;

    const filters: any = {};
    if (type) filters.type = type as any;
    if (period) filters.period = period as string;
    if (tags) {
      filters.tags = Array.isArray(tags) ? tags : [tags];
    }
    if (limit) filters.limit = parseInt(limit as string);

    const reflections = await reflectionService.getReflections(userId, filters);
    sendSuccess(res, reflections);
  } catch (error: any) {
    sendError(res, error.message);
  }
});

/**
 * GET /api/reflections/stats
 * Get reflection statistics
 */
router.get("/stats", async (req: Request, res: Response) => {
  try {
    const userId = getAuthUserId(req);
    const stats = await reflectionService.getReflectionStats(userId);
    sendSuccess(res, stats);
  } catch (error: any) {
    sendError(res, error.message);
  }
});

/**
 * GET /api/reflections/recent
 * Get recent reflections
 */
router.get("/recent", async (req: Request, res: Response) => {
  try {
    const userId = getAuthUserId(req);
    const limit = req.query.limit ? parseInt(req.query.limit as string) : 10;
    const reflections = await reflectionService.getRecentReflections(userId, limit);
    sendSuccess(res, reflections);
  } catch (error: any) {
    sendError(res, error.message);
  }
});

/**
 * POST /api/reflections
 * Create a new reflection
 */
router.post("/", async (req: Request, res: Response) => {
  try {
    const userId = getAuthUserId(req);
    const data = ReflectionCreateSchema.parse(req.body);

    const reflection = await reflectionService.createReflection({
      userId,
      ...data,
    });

    sendSuccess(res, reflection, 201);
  } catch (error: any) {
    if (error.message === "Reflection already exists for this period") {
      return sendError(res, error.message, 409);
    }
    sendError(res, error.message, 400);
  }
});

/**
 * GET /api/reflections/:id
 * Get a specific reflection
 */
router.get("/:id", async (req: Request, res: Response) => {
  try {
    const userId = getAuthUserId(req);
    const { id } = req.params;

    const reflection = await reflectionService.getReflection(id, userId);

    if (!reflection) {
      return sendError(res, "Reflection not found", 404);
    }

    sendSuccess(res, reflection);
  } catch (error: any) {
    if (error.message === "Unauthorized") {
      return sendError(res, "Unauthorized", 403);
    }
    sendError(res, error.message);
  }
});

/**
 * PATCH /api/reflections/:id
 * Update a reflection
 */
router.patch("/:id", async (req: Request, res: Response) => {
  try {
    const userId = getAuthUserId(req);
    const { id } = req.params;
    const updates = ReflectionUpdateSchema.parse(req.body);

    const reflection = await reflectionService.updateReflection(id, userId, updates);
    sendSuccess(res, reflection);
  } catch (error: any) {
    if (error.message === "Reflection not found") {
      return sendError(res, "Reflection not found", 404);
    }
    if (error.message === "Unauthorized") {
      return sendError(res, "Unauthorized", 403);
    }
    sendError(res, error.message, 400);
  }
});

/**
 * DELETE /api/reflections/:id
 * Delete a reflection
 */
router.delete("/:id", async (req: Request, res: Response) => {
  try {
    const userId = getAuthUserId(req);
    const { id } = req.params;

    await reflectionService.deleteReflection(id, userId);
    sendSuccess(res, { message: "Reflection deleted" });
  } catch (error: any) {
    if (error.message === "Reflection not found") {
      return sendError(res, "Reflection not found", 404);
    }
    if (error.message === "Unauthorized") {
      return sendError(res, "Unauthorized", 403);
    }
    sendError(res, error.message);
  }
});

export default router;
