import { db } from "../lib/firebase";
import { ulid } from "ulid";
import type { Habit, HabitCompletion, HabitFrequency } from "../types";

const HABITS_COLLECTION = "habits";
const COMPLETIONS_COLLECTION = "habitCompletions";

interface HabitCreateInput {
  userId: string;
  title: string;
  description?: string;
  icon?: string;
  color?: string;
  frequency?: HabitFrequency;
  targetDays?: number[];
  goalId?: string;
  order?: number;
}

interface HabitUpdateInput {
  title?: string;
  description?: string;
  icon?: string;
  color?: string;
  frequency?: HabitFrequency;
  targetDays?: number[];
  goalId?: string;
  order?: number;
  archived?: boolean;
}

interface HabitCompletionCreateInput {
  habitId: string;
  userId: string;
  date: string;
  completed: boolean;
  notes?: string;
}

/**
 * Create a new habit
 */
export async function createHabit(input: HabitCreateInput): Promise<Habit> {
  const now = new Date().toISOString();

  // Get max order if not provided
  let order = input.order ?? 0;
  if (input.order === undefined) {
    const snapshot = await db
      .collection(HABITS_COLLECTION)
      .where("userId", "==", input.userId)
      .orderBy("order", "desc")
      .limit(1)
      .get();

    if (!snapshot.empty) {
      const maxOrder = snapshot.docs[0].data().order || 0;
      order = maxOrder + 1;
    }
  }

  const habit: Habit = {
    id: `hab_${ulid()}`,
    userId: input.userId,
    title: input.title,
    description: input.description,
    icon: input.icon,
    color: input.color,
    frequency: input.frequency || "daily",
    targetDays: input.targetDays,
    goalId: input.goalId,
    streak: 0,
    longestStreak: 0,
    totalCompletions: 0,
    order,
    archived: false,
    createdAt: now,
    updatedAt: now,
  };

  await db.collection(HABITS_COLLECTION).doc(habit.id).set(habit);
  return habit;
}

/**
 * Get habits for a user
 */
export async function getHabits(
  userId: string,
  filters?: {
    archived?: boolean;
    goalId?: string;
  }
): Promise<Habit[]> {
  let query = db.collection(HABITS_COLLECTION).where("userId", "==", userId);

  if (filters?.archived !== undefined) {
    query = query.where("archived", "==", filters.archived);
  }

  if (filters?.goalId) {
    query = query.where("goalId", "==", filters.goalId);
  }

  const snapshot = await query.orderBy("order", "asc").get();
  return snapshot.docs.map((doc) => doc.data() as Habit);
}

/**
 * Get a single habit by ID
 */
export async function getHabit(habitId: string, userId: string): Promise<Habit | null> {
  const doc = await db.collection(HABITS_COLLECTION).doc(habitId).get();

  if (!doc.exists) {
    return null;
  }

  const habit = doc.data() as Habit;

  // Verify ownership
  if (habit.userId !== userId) {
    throw new Error("Unauthorized");
  }

  return habit;
}

/**
 * Update a habit
 */
export async function updateHabit(
  habitId: string,
  userId: string,
  updates: HabitUpdateInput
): Promise<Habit> {
  const habit = await getHabit(habitId, userId);

  if (!habit) {
    throw new Error("Habit not found");
  }

  const updatedHabit: Habit = {
    ...habit,
    ...updates,
    updatedAt: new Date().toISOString(),
  };

  await db.collection(HABITS_COLLECTION).doc(habitId).update(updates);
  return updatedHabit;
}

/**
 * Delete a habit
 */
export async function deleteHabit(habitId: string, userId: string): Promise<void> {
  const habit = await getHabit(habitId, userId);

  if (!habit) {
    throw new Error("Habit not found");
  }

  await db.collection(HABITS_COLLECTION).doc(habitId).delete();

  // Delete all completions for this habit
  const completionsSnapshot = await db
    .collection(COMPLETIONS_COLLECTION)
    .where("habitId", "==", habitId)
    .get();

  const batch = db.batch();
  completionsSnapshot.docs.forEach((doc) => {
    batch.delete(doc.ref);
  });
  await batch.commit();
}

/**
 * Create or update a habit completion
 */
export async function setHabitCompletion(input: HabitCompletionCreateInput): Promise<HabitCompletion> {
  const now = new Date().toISOString();

  // Check if completion already exists for this date
  const existingSnapshot = await db
    .collection(COMPLETIONS_COLLECTION)
    .where("habitId", "==", input.habitId)
    .where("date", "==", input.date)
    .limit(1)
    .get();

  let completion: HabitCompletion;

  if (!existingSnapshot.empty) {
    // Update existing completion
    const existingDoc = existingSnapshot.docs[0];
    completion = {
      ...(existingDoc.data() as HabitCompletion),
      completed: input.completed,
      notes: input.notes,
    };
    await db.collection(COMPLETIONS_COLLECTION).doc(existingDoc.id).update({
      completed: input.completed,
      notes: input.notes,
    });
  } else {
    // Create new completion
    completion = {
      id: `hcp_${ulid()}`,
      habitId: input.habitId,
      userId: input.userId,
      date: input.date,
      completed: input.completed,
      notes: input.notes,
      createdAt: now,
    };
    await db.collection(COMPLETIONS_COLLECTION).doc(completion.id).set(completion);
  }

  // Update habit streak and stats
  await updateHabitStats(input.habitId, input.userId);

  return completion;
}

/**
 * Get habit completions
 */
export async function getHabitCompletions(
  habitId: string,
  userId: string,
  dateRange?: { from?: string; to?: string }
): Promise<HabitCompletion[]> {
  let query = db
    .collection(COMPLETIONS_COLLECTION)
    .where("habitId", "==", habitId)
    .where("userId", "==", userId);

  if (dateRange?.from) {
    query = query.where("date", ">=", dateRange.from);
  }

  if (dateRange?.to) {
    query = query.where("date", "<=", dateRange.to);
  }

  const snapshot = await query.orderBy("date", "desc").get();
  return snapshot.docs.map((doc) => doc.data() as HabitCompletion);
}

/**
 * Update habit statistics (streak, longest streak, total completions)
 */
async function updateHabitStats(habitId: string, userId: string): Promise<void> {
  const habit = await getHabit(habitId, userId);
  if (!habit) return;

  // Get all completions, sorted by date descending
  const completions = await getHabitCompletions(habitId, userId);
  const completedDates = completions
    .filter((c) => c.completed)
    .map((c) => new Date(c.date))
    .sort((a, b) => b.getTime() - a.getTime()); // newest first

  // Calculate current streak
  let currentStreak = 0;
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  for (let i = 0; i < completedDates.length; i++) {
    const expectedDate = new Date(today);
    expectedDate.setDate(today.getDate() - i);
    expectedDate.setHours(0, 0, 0, 0);

    const completionDate = new Date(completedDates[i]);
    completionDate.setHours(0, 0, 0, 0);

    if (completionDate.getTime() === expectedDate.getTime()) {
      currentStreak++;
    } else {
      break;
    }
  }

  // Calculate longest streak
  let longestStreak = 0;
  let tempStreak = 0;
  let prevDate: Date | null = null;

  for (const date of completedDates.reverse()) {
    if (!prevDate) {
      tempStreak = 1;
    } else {
      const dayDiff = Math.floor(
        (date.getTime() - prevDate.getTime()) / (1000 * 60 * 60 * 24)
      );

      if (dayDiff === 1) {
        tempStreak++;
      } else {
        longestStreak = Math.max(longestStreak, tempStreak);
        tempStreak = 1;
      }
    }

    prevDate = date;
  }

  longestStreak = Math.max(longestStreak, tempStreak);

  // Update habit with new stats
  await db.collection(HABITS_COLLECTION).doc(habitId).update({
    streak: currentStreak,
    longestStreak: longestStreak,
    totalCompletions: completedDates.length,
    updatedAt: new Date().toISOString(),
  });
}
