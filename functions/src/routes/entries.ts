import { Router } from "express";
import { authenticate, getAuthUserId } from "@/middleware/auth";
import { validateBody } from "@/middleware/validation";
import { EntryCreateSchema, EntryUpdateSchema } from "@/schemas";
import { sendSuccess, asyncHandler } from "@/lib/utils/response";
import { createEntry, updateEntry, deleteEntry } from "@/lib/services/entryService";
import { getUserByFirebaseUid } from "@/lib/services/userService";

const router = Router();

// All routes require authentication
router.use(authenticate);

/**
 * POST /goals/:goalId/entries - Create a new entry for a goal
 */
router.post(
  "/goals/:goalId/entries",
  validateBody(EntryCreateSchema),
  asyncHandler(async (req, res) => {
    const firebaseUid = getAuthUserId(req);
    const user = await getUserByFirebaseUid(firebaseUid);

    if (!user) {
      throw new Error("User not found");
    }

    const entry = await createEntry(user.id, req.params.goalId, req.body);

    sendSuccess(res, entry, 201);
  })
);

/**
 * PATCH /entries/:id - Update an entry
 */
router.patch(
  "/:id",
  validateBody(EntryUpdateSchema),
  asyncHandler(async (req, res) => {
    const firebaseUid = getAuthUserId(req);
    const user = await getUserByFirebaseUid(firebaseUid);

    if (!user) {
      throw new Error("User not found");
    }

    const updated = await updateEntry(req.params.id, user.id, req.body);

    sendSuccess(res, updated);
  })
);

/**
 * DELETE /entries/:id - Delete an entry
 */
router.delete(
  "/:id",
  asyncHandler(async (req, res) => {
    const firebaseUid = getAuthUserId(req);
    const user = await getUserByFirebaseUid(firebaseUid);

    if (!user) {
      throw new Error("User not found");
    }

    await deleteEntry(req.params.id, user.id);

    sendSuccess(res, { message: "Entry deleted successfully" });
  })
);

export default router;
