import { Router } from "express";
import { authenticate, getAuthUserId } from "@/middleware/auth";
import { sendSuccess, asyncHandler } from "@/lib/utils/response";
import { getOrCreateUser } from "@/lib/services/userService";
import { auth } from "@/lib/firebase";

const router = Router();

/**
 * POST /init - Initialize user profile after first sign up
 * This is called by the frontend after successful authentication
 */
router.post(
  "/init",
  authenticate,
  asyncHandler(async (req, res) => {
    const firebaseUid = getAuthUserId(req);

    // Get Firebase user details
    const firebaseUser = await auth.getUser(firebaseUid);

    // Create or get user profile
    const user = await getOrCreateUser(
      firebaseUid,
      firebaseUser.email || "",
      firebaseUser.displayName || firebaseUser.email?.split("@")[0] || "User"
    );

    sendSuccess(res, user);
  })
);

export default router;
