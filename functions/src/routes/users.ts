import { Router } from "express";
import { authenticate, getAuthUserId } from "@/middleware/auth";
import { validateBody } from "@/middleware/validation";
import { UserUpdateSchema } from "@/schemas";
import { sendSuccess, asyncHandler } from "@/lib/utils/response";
import { getUserByFirebaseUid, updateUser, getUserStats } from "@/lib/services/userService";

const router = Router();

// All routes require authentication
router.use(authenticate);

/**
 * GET /me - Get current user profile and stats
 */
router.get(
  "/me",
  asyncHandler(async (req, res) => {
    const firebaseUid = getAuthUserId(req);
    const user = await getUserByFirebaseUid(firebaseUid);

    if (!user) {
      throw new Error("User not found");
    }

    const stats = await getUserStats(user.id);

    sendSuccess(res, {
      user,
      stats,
    });
  })
);

/**
 * PATCH /me - Update current user profile
 */
router.patch(
  "/me",
  validateBody(UserUpdateSchema),
  asyncHandler(async (req, res) => {
    const firebaseUid = getAuthUserId(req);
    const user = await getUserByFirebaseUid(firebaseUid);

    if (!user) {
      throw new Error("User not found");
    }

    const updated = await updateUser(user.id, req.body);

    sendSuccess(res, updated);
  })
);

export default router;
