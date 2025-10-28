import { db } from "../lib/firebase";
import { ulid } from "ulid";
import type { Reminder } from "../types";

const REMINDERS_COLLECTION = "reminders";

interface ReminderCreateInput {
  userId: string;
  title: string;
  notes?: string;
  dueDate?: string;
  dueTime?: string;
  priority?: "none" | "low" | "medium" | "high";
  repeat?: "none" | "daily" | "weekly" | "monthly" | "yearly";
  goalId?: string;
  tags?: string[];
}

interface ReminderUpdateInput {
  title?: string;
  notes?: string;
  dueDate?: string;
  dueTime?: string;
  completed?: boolean;
  priority?: "none" | "low" | "medium" | "high";
  repeat?: "none" | "daily" | "weekly" | "monthly" | "yearly";
  goalId?: string;
  tags?: string[];
}

/**
 * Create a new reminder
 */
export async function createReminder(input: ReminderCreateInput): Promise<Reminder> {
  const now = new Date().toISOString();

  const reminder: Reminder = {
    id: `rem_${ulid()}`,
    userId: input.userId,
    title: input.title,
    notes: input.notes,
    dueDate: input.dueDate,
    dueTime: input.dueTime,
    completed: false,
    priority: input.priority || "none",
    repeat: input.repeat || "none",
    goalId: input.goalId,
    tags: input.tags || [],
    createdAt: now,
    updatedAt: now,
  };

  await db.collection(REMINDERS_COLLECTION).doc(reminder.id).set(reminder);
  return reminder;
}

/**
 * Get reminders for a user
 */
export async function getReminders(
  userId: string,
  filters?: {
    completed?: boolean;
    goalId?: string;
    tags?: string[];
  }
): Promise<Reminder[]> {
  let query = db.collection(REMINDERS_COLLECTION).where("userId", "==", userId);

  if (filters?.completed !== undefined) {
    query = query.where("completed", "==", filters.completed);
  }

  if (filters?.goalId) {
    query = query.where("goalId", "==", filters.goalId);
  }

  const snapshot = await query.orderBy("dueDate", "asc").orderBy("createdAt", "desc").get();
  return snapshot.docs.map((doc) => doc.data() as Reminder);
}

/**
 * Get a single reminder by ID
 */
export async function getReminder(reminderId: string, userId: string): Promise<Reminder | null> {
  const doc = await db.collection(REMINDERS_COLLECTION).doc(reminderId).get();

  if (!doc.exists) {
    return null;
  }

  const reminder = doc.data() as Reminder;

  // Verify ownership
  if (reminder.userId !== userId) {
    throw new Error("Unauthorized");
  }

  return reminder;
}

/**
 * Update a reminder
 */
export async function updateReminder(
  reminderId: string,
  userId: string,
  updates: ReminderUpdateInput
): Promise<Reminder> {
  const existing = await getReminder(reminderId, userId);

  if (!existing) {
    throw new Error("Reminder not found");
  }

  const now = new Date().toISOString();
  const updated: Reminder = {
    ...existing,
    ...updates,
    updatedAt: now,
  };

  // If marking as completed, set completedAt
  if (updates.completed === true && !existing.completed) {
    updated.completedAt = now;
  } else if (updates.completed === false) {
    updated.completedAt = undefined;
  }

  await db.collection(REMINDERS_COLLECTION).doc(reminderId).update(updated);
  return updated;
}

/**
 * Delete a reminder
 */
export async function deleteReminder(reminderId: string, userId: string): Promise<void> {
  const existing = await getReminder(reminderId, userId);

  if (!existing) {
    throw new Error("Reminder not found");
  }

  await db.collection(REMINDERS_COLLECTION).doc(reminderId).delete();
}

/**
 * Get reminders due today or overdue
 */
export async function getDueReminders(userId: string): Promise<Reminder[]> {
  const today = new Date().toISOString().split("T")[0]; // YYYY-MM-DD

  const snapshot = await db
    .collection(REMINDERS_COLLECTION)
    .where("userId", "==", userId)
    .where("completed", "==", false)
    .where("dueDate", "<=", today)
    .orderBy("dueDate", "asc")
    .orderBy("dueTime", "asc")
    .get();

  return snapshot.docs.map((doc) => doc.data() as Reminder);
}
