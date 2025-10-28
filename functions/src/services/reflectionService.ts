import { db } from "../lib/firebase";
import { ulid } from "ulid";
import type { Reflection, ReflectionFrequency, ReflectionMood } from "../types";

const REFLECTIONS_COLLECTION = "reflections";

interface ReflectionCreateInput {
  userId: string;
  type: ReflectionFrequency;
  period: string; // YYYY-MM-DD, YYYY-Www, or YYYY-MM
  responses: {
    wins: string[];
    challenges: string[];
    learnings: string[];
    gratitude: string[];
    nextSteps: string[];
  };
  mood?: ReflectionMood;
  energy?: number;
  tags?: string[];
}

interface ReflectionUpdateInput {
  responses?: {
    wins?: string[];
    challenges?: string[];
    learnings?: string[];
    gratitude?: string[];
    nextSteps?: string[];
  };
  mood?: ReflectionMood;
  energy?: number;
  tags?: string[];
}

/**
 * Create a new reflection
 */
export async function createReflection(input: ReflectionCreateInput): Promise<Reflection> {
  const now = new Date().toISOString();

  // Check if reflection already exists for this period
  const existingSnapshot = await db
    .collection(REFLECTIONS_COLLECTION)
    .where("userId", "==", input.userId)
    .where("type", "==", input.type)
    .where("period", "==", input.period)
    .limit(1)
    .get();

  if (!existingSnapshot.empty) {
    throw new Error("Reflection already exists for this period");
  }

  const reflection: Reflection = {
    id: `ref_${ulid()}`,
    userId: input.userId,
    type: input.type,
    period: input.period,
    responses: {
      wins: input.responses.wins || [],
      challenges: input.responses.challenges || [],
      learnings: input.responses.learnings || [],
      gratitude: input.responses.gratitude || [],
      nextSteps: input.responses.nextSteps || [],
    },
    mood: input.mood,
    energy: input.energy,
    tags: input.tags || [],
    createdAt: now,
    updatedAt: now,
  };

  await db.collection(REFLECTIONS_COLLECTION).doc(reflection.id).set(reflection);
  return reflection;
}

/**
 * Get reflections for a user
 */
export async function getReflections(
  userId: string,
  filters?: {
    type?: ReflectionFrequency;
    period?: string;
    tags?: string[];
    limit?: number;
  }
): Promise<Reflection[]> {
  let query = db.collection(REFLECTIONS_COLLECTION).where("userId", "==", userId);

  if (filters?.type) {
    query = query.where("type", "==", filters.type) as any;
  }

  if (filters?.period) {
    query = query.where("period", "==", filters.period) as any;
  }

  query = query.orderBy("period", "desc") as any;

  if (filters?.limit) {
    query = query.limit(filters.limit) as any;
  }

  const snapshot = await query.get();
  let reflections = snapshot.docs.map((doc) => doc.data() as Reflection);

  // Filter by tags if provided (tags are array, can't use Firestore where)
  if (filters?.tags && filters.tags.length > 0) {
    reflections = reflections.filter((r) =>
      filters.tags!.some((tag) => r.tags?.includes(tag))
    );
  }

  return reflections;
}

/**
 * Get a single reflection by ID
 */
export async function getReflection(
  reflectionId: string,
  userId: string
): Promise<Reflection | null> {
  const doc = await db.collection(REFLECTIONS_COLLECTION).doc(reflectionId).get();

  if (!doc.exists) {
    return null;
  }

  const reflection = doc.data() as Reflection;

  // Verify ownership
  if (reflection.userId !== userId) {
    throw new Error("Unauthorized");
  }

  return reflection;
}

/**
 * Get reflection by period
 */
export async function getReflectionByPeriod(
  userId: string,
  type: ReflectionFrequency,
  period: string
): Promise<Reflection | null> {
  const snapshot = await db
    .collection(REFLECTIONS_COLLECTION)
    .where("userId", "==", userId)
    .where("type", "==", type)
    .where("period", "==", period)
    .limit(1)
    .get();

  if (snapshot.empty) {
    return null;
  }

  return snapshot.docs[0].data() as Reflection;
}

/**
 * Update a reflection
 */
export async function updateReflection(
  reflectionId: string,
  userId: string,
  updates: ReflectionUpdateInput
): Promise<Reflection> {
  const reflection = await getReflection(reflectionId, userId);

  if (!reflection) {
    throw new Error("Reflection not found");
  }

  const updatedReflection: Reflection = {
    ...reflection,
    responses: {
      wins: updates.responses?.wins ?? reflection.responses.wins,
      challenges: updates.responses?.challenges ?? reflection.responses.challenges,
      learnings: updates.responses?.learnings ?? reflection.responses.learnings,
      gratitude: updates.responses?.gratitude ?? reflection.responses.gratitude,
      nextSteps: updates.responses?.nextSteps ?? reflection.responses.nextSteps,
    },
    mood: updates.mood ?? reflection.mood,
    energy: updates.energy ?? reflection.energy,
    tags: updates.tags ?? reflection.tags,
    updatedAt: new Date().toISOString(),
  };

  await db.collection(REFLECTIONS_COLLECTION).doc(reflectionId).update({
    responses: updatedReflection.responses,
    mood: updatedReflection.mood,
    energy: updatedReflection.energy,
    tags: updatedReflection.tags,
    updatedAt: updatedReflection.updatedAt,
  });

  return updatedReflection;
}

/**
 * Delete a reflection
 */
export async function deleteReflection(reflectionId: string, userId: string): Promise<void> {
  const reflection = await getReflection(reflectionId, userId);

  if (!reflection) {
    throw new Error("Reflection not found");
  }

  await db.collection(REFLECTIONS_COLLECTION).doc(reflectionId).delete();
}

/**
 * Get recent reflections
 */
export async function getRecentReflections(
  userId: string,
  limit: number = 10
): Promise<Reflection[]> {
  return getReflections(userId, { limit });
}

/**
 * Get reflections by type
 */
export async function getReflectionsByType(
  userId: string,
  type: ReflectionFrequency,
  limit?: number
): Promise<Reflection[]> {
  return getReflections(userId, { type, limit });
}

/**
 * Get reflection statistics
 */
export async function getReflectionStats(userId: string): Promise<{
  total: number;
  byType: Record<ReflectionFrequency, number>;
  byMood: Record<ReflectionMood | "unknown", number>;
  averageEnergy: number;
}> {
  const reflections = await getReflections(userId);

  const byType: Record<ReflectionFrequency, number> = {
    daily: 0,
    weekly: 0,
    monthly: 0,
    quarterly: 0,
  };

  const byMood: Record<ReflectionMood | "unknown", number> = {
    great: 0,
    good: 0,
    okay: 0,
    struggling: 0,
    unknown: 0,
  };

  let totalEnergy = 0;
  let energyCount = 0;

  reflections.forEach((r) => {
    byType[r.type]++;

    if (r.mood) {
      byMood[r.mood]++;
    } else {
      byMood.unknown++;
    }

    if (r.energy) {
      totalEnergy += r.energy;
      energyCount++;
    }
  });

  return {
    total: reflections.length,
    byType,
    byMood,
    averageEnergy: energyCount > 0 ? totalEnergy / energyCount : 0,
  };
}
