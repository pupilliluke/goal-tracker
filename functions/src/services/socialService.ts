import { db } from "../lib/firebase";
import { ulid } from "ulid";
import type { Share, Comment, ShareType, ShareVisibility, AchievementType } from "../types";

const SHARES_COLLECTION = "shares";

interface ShareCreateInput {
  userId: string;
  userName?: string;
  type: ShareType;
  content: string;
  metadata?: {
    goalId?: string;
    achievementType?: AchievementType;
    streakCount?: number;
    reflectionId?: string;
  };
  visibility?: ShareVisibility;
}

interface ShareUpdateInput {
  content?: string;
  visibility?: ShareVisibility;
}

interface CommentCreateInput {
  shareId: string;
  userId: string;
  userName?: string;
  content: string;
}

/**
 * Create a new share
 */
export async function createShare(input: ShareCreateInput): Promise<Share> {
  const now = new Date().toISOString();

  const share: Share = {
    id: `shr_${ulid()}`,
    userId: input.userId,
    userName: input.userName,
    type: input.type,
    content: input.content,
    metadata: input.metadata,
    likes: 0,
    likedBy: [],
    comments: [],
    visibility: input.visibility || "public",
    createdAt: now,
    updatedAt: now,
  };

  await db.collection(SHARES_COLLECTION).doc(share.id).set(share);
  return share;
}

/**
 * Get shares (feed)
 */
export async function getShares(
  filters?: {
    userId?: string;
    type?: ShareType;
    visibility?: ShareVisibility;
    limit?: number;
  }
): Promise<Share[]> {
  let query = db.collection(SHARES_COLLECTION);

  if (filters?.userId) {
    query = query.where("userId", "==", filters.userId) as any;
  }

  if (filters?.type) {
    query = query.where("type", "==", filters.type) as any;
  }

  if (filters?.visibility) {
    query = query.where("visibility", "==", filters.visibility) as any;
  }

  query = query.orderBy("createdAt", "desc") as any;

  if (filters?.limit) {
    query = query.limit(filters.limit) as any;
  }

  const snapshot = await query.get();
  return snapshot.docs.map((doc) => doc.data() as Share);
}

/**
 * Get a single share by ID
 */
export async function getShare(shareId: string): Promise<Share | null> {
  const doc = await db.collection(SHARES_COLLECTION).doc(shareId).get();

  if (!doc.exists) {
    return null;
  }

  return doc.data() as Share;
}

/**
 * Update a share
 */
export async function updateShare(
  shareId: string,
  userId: string,
  updates: ShareUpdateInput
): Promise<Share> {
  const share = await getShare(shareId);

  if (!share) {
    throw new Error("Share not found");
  }

  // Verify ownership
  if (share.userId !== userId) {
    throw new Error("Unauthorized");
  }

  const updatedShare: Share = {
    ...share,
    ...updates,
    updatedAt: new Date().toISOString(),
  };

  await db.collection(SHARES_COLLECTION).doc(shareId).update({
    ...updates,
    updatedAt: updatedShare.updatedAt,
  });

  return updatedShare;
}

/**
 * Delete a share
 */
export async function deleteShare(shareId: string, userId: string): Promise<void> {
  const share = await getShare(shareId);

  if (!share) {
    throw new Error("Share not found");
  }

  // Verify ownership
  if (share.userId !== userId) {
    throw new Error("Unauthorized");
  }

  await db.collection(SHARES_COLLECTION).doc(shareId).delete();
}

/**
 * Like a share
 */
export async function likeShare(shareId: string, userId: string): Promise<Share> {
  const share = await getShare(shareId);

  if (!share) {
    throw new Error("Share not found");
  }

  // Check if already liked
  if (share.likedBy.includes(userId)) {
    return share;
  }

  const updatedLikedBy = [...share.likedBy, userId];

  await db.collection(SHARES_COLLECTION).doc(shareId).update({
    likes: share.likes + 1,
    likedBy: updatedLikedBy,
    updatedAt: new Date().toISOString(),
  });

  return {
    ...share,
    likes: share.likes + 1,
    likedBy: updatedLikedBy,
    updatedAt: new Date().toISOString(),
  };
}

/**
 * Unlike a share
 */
export async function unlikeShare(shareId: string, userId: string): Promise<Share> {
  const share = await getShare(shareId);

  if (!share) {
    throw new Error("Share not found");
  }

  // Check if not liked
  if (!share.likedBy.includes(userId)) {
    return share;
  }

  const updatedLikedBy = share.likedBy.filter((id) => id !== userId);

  await db.collection(SHARES_COLLECTION).doc(shareId).update({
    likes: Math.max(0, share.likes - 1),
    likedBy: updatedLikedBy,
    updatedAt: new Date().toISOString(),
  });

  return {
    ...share,
    likes: Math.max(0, share.likes - 1),
    likedBy: updatedLikedBy,
    updatedAt: new Date().toISOString(),
  };
}

/**
 * Add a comment to a share
 */
export async function addComment(input: CommentCreateInput): Promise<Comment> {
  const share = await getShare(input.shareId);

  if (!share) {
    throw new Error("Share not found");
  }

  const comment: Comment = {
    id: `cmt_${ulid()}`,
    shareId: input.shareId,
    userId: input.userId,
    userName: input.userName,
    content: input.content,
    createdAt: new Date().toISOString(),
  };

  const updatedComments = [...share.comments, comment];

  await db.collection(SHARES_COLLECTION).doc(input.shareId).update({
    comments: updatedComments,
    updatedAt: new Date().toISOString(),
  });

  return comment;
}

/**
 * Delete a comment from a share
 */
export async function deleteComment(
  shareId: string,
  commentId: string,
  userId: string
): Promise<void> {
  const share = await getShare(shareId);

  if (!share) {
    throw new Error("Share not found");
  }

  const comment = share.comments.find((c) => c.id === commentId);

  if (!comment) {
    throw new Error("Comment not found");
  }

  // Verify ownership (either comment owner or share owner can delete)
  if (comment.userId !== userId && share.userId !== userId) {
    throw new Error("Unauthorized");
  }

  const updatedComments = share.comments.filter((c) => c.id !== commentId);

  await db.collection(SHARES_COLLECTION).doc(shareId).update({
    comments: updatedComments,
    updatedAt: new Date().toISOString(),
  });
}

/**
 * Get shares by user
 */
export async function getUserShares(
  userId: string,
  limit?: number
): Promise<Share[]> {
  return getShares({ userId, limit });
}

/**
 * Get public feed
 */
export async function getPublicFeed(limit: number = 50): Promise<Share[]> {
  return getShares({ visibility: "public", limit });
}
