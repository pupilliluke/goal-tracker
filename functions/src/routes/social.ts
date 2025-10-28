import { Router, Request, Response } from "express";
import { authenticate, getAuthUserId } from "../middleware/auth";
import { ShareCreateSchema, ShareUpdateSchema, CommentCreateSchema } from "../schemas";
import * as socialService from "../services/socialService";
import { sendSuccess, sendError } from "../lib/responses";

const router = Router();

// All routes require authentication
router.use(authenticate);

/**
 * GET /api/social/feed
 * Get public feed
 */
router.get("/feed", async (req: Request, res: Response) => {
  try {
    const limit = req.query.limit ? parseInt(req.query.limit as string) : 50;
    const shares = await socialService.getPublicFeed(limit);
    sendSuccess(res, shares);
  } catch (error: any) {
    sendError(res, error.message);
  }
});

/**
 * GET /api/social/shares
 * Get shares (optionally filtered)
 */
router.get("/shares", async (req: Request, res: Response) => {
  try {
    const { userId, type, visibility, limit } = req.query;

    const filters: any = {};
    if (userId) filters.userId = userId as string;
    if (type) filters.type = type as any;
    if (visibility) filters.visibility = visibility as any;
    if (limit) filters.limit = parseInt(limit as string);

    const shares = await socialService.getShares(filters);
    sendSuccess(res, shares);
  } catch (error: any) {
    sendError(res, error.message);
  }
});

/**
 * GET /api/social/my-shares
 * Get shares by the authenticated user
 */
router.get("/my-shares", async (req: Request, res: Response) => {
  try {
    const userId = getAuthUserId(req);
    const limit = req.query.limit ? parseInt(req.query.limit as string) : undefined;
    const shares = await socialService.getUserShares(userId, limit);
    sendSuccess(res, shares);
  } catch (error: any) {
    sendError(res, error.message);
  }
});

/**
 * POST /api/social/shares
 * Create a new share
 */
router.post("/shares", async (req: Request, res: Response) => {
  try {
    const userId = getAuthUserId(req);
    const data = ShareCreateSchema.parse(req.body);

    // TODO: Get user name from user service
    const userName = "User"; // Placeholder

    const share = await socialService.createShare({
      userId,
      userName,
      ...data,
    });

    sendSuccess(res, share, 201);
  } catch (error: any) {
    sendError(res, error.message, 400);
  }
});

/**
 * GET /api/social/shares/:id
 * Get a specific share
 */
router.get("/shares/:id", async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const share = await socialService.getShare(id);

    if (!share) {
      return sendError(res, "Share not found", 404);
    }

    sendSuccess(res, share);
  } catch (error: any) {
    sendError(res, error.message);
  }
});

/**
 * PATCH /api/social/shares/:id
 * Update a share
 */
router.patch("/shares/:id", async (req: Request, res: Response) => {
  try {
    const userId = getAuthUserId(req);
    const { id } = req.params;
    const updates = ShareUpdateSchema.parse(req.body);

    const share = await socialService.updateShare(id, userId, updates);
    sendSuccess(res, share);
  } catch (error: any) {
    if (error.message === "Share not found") {
      return sendError(res, "Share not found", 404);
    }
    if (error.message === "Unauthorized") {
      return sendError(res, "Unauthorized", 403);
    }
    sendError(res, error.message, 400);
  }
});

/**
 * DELETE /api/social/shares/:id
 * Delete a share
 */
router.delete("/shares/:id", async (req: Request, res: Response) => {
  try {
    const userId = getAuthUserId(req);
    const { id } = req.params;

    await socialService.deleteShare(id, userId);
    sendSuccess(res, { message: "Share deleted" });
  } catch (error: any) {
    if (error.message === "Share not found") {
      return sendError(res, "Share not found", 404);
    }
    if (error.message === "Unauthorized") {
      return sendError(res, "Unauthorized", 403);
    }
    sendError(res, error.message);
  }
});

/**
 * POST /api/social/shares/:id/like
 * Like a share
 */
router.post("/shares/:id/like", async (req: Request, res: Response) => {
  try {
    const userId = getAuthUserId(req);
    const { id } = req.params;

    const share = await socialService.likeShare(id, userId);
    sendSuccess(res, share);
  } catch (error: any) {
    if (error.message === "Share not found") {
      return sendError(res, "Share not found", 404);
    }
    sendError(res, error.message);
  }
});

/**
 * DELETE /api/social/shares/:id/like
 * Unlike a share
 */
router.delete("/shares/:id/like", async (req: Request, res: Response) => {
  try {
    const userId = getAuthUserId(req);
    const { id } = req.params;

    const share = await socialService.unlikeShare(id, userId);
    sendSuccess(res, share);
  } catch (error: any) {
    if (error.message === "Share not found") {
      return sendError(res, "Share not found", 404);
    }
    sendError(res, error.message);
  }
});

/**
 * POST /api/social/shares/:id/comments
 * Add a comment to a share
 */
router.post("/shares/:id/comments", async (req: Request, res: Response) => {
  try {
    const userId = getAuthUserId(req);
    const { id } = req.params;
    const data = CommentCreateSchema.parse(req.body);

    // TODO: Get user name from user service
    const userName = "User"; // Placeholder

    const comment = await socialService.addComment({
      shareId: id,
      userId,
      userName,
      ...data,
    });

    sendSuccess(res, comment, 201);
  } catch (error: any) {
    if (error.message === "Share not found") {
      return sendError(res, "Share not found", 404);
    }
    sendError(res, error.message, 400);
  }
});

/**
 * DELETE /api/social/shares/:shareId/comments/:commentId
 * Delete a comment from a share
 */
router.delete("/shares/:shareId/comments/:commentId", async (req: Request, res: Response) => {
  try {
    const userId = getAuthUserId(req);
    const { shareId, commentId } = req.params;

    await socialService.deleteComment(shareId, commentId, userId);
    sendSuccess(res, { message: "Comment deleted" });
  } catch (error: any) {
    if (error.message === "Share not found" || error.message === "Comment not found") {
      return sendError(res, error.message, 404);
    }
    if (error.message === "Unauthorized") {
      return sendError(res, "Unauthorized", 403);
    }
    sendError(res, error.message);
  }
});

export default router;
