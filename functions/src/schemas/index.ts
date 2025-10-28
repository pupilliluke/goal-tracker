import { z } from "zod";

// Color and trend enums
export const ColorStatusSchema = z.enum(["green", "yellow", "red"]);
export const TrendSchema = z.enum(["up", "flat", "down"]);
export const GoalCategorySchema = z.enum(["spiritual", "career", "health", "mental", "personal", "other"]);
export const TargetTypeSchema = z.enum(["weight_gain", "weight_loss", "habit", "milestone", "numeric", "custom"]);

// Goal target schema
export const GoalTargetSchema = z.object({
  type: TargetTypeSchema,
  unit: z.string().optional(),
  value: z.number().optional(),
  by: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(), // YYYY-MM-DD
}).strict();

// User schemas
export const UserCreateSchema = z.object({
  displayName: z.string().min(1).max(100),
  email: z.string().email(),
  defaultWeekStart: z.enum(["monday", "sunday"]).default("monday"),
}).strict();

export const UserUpdateSchema = z.object({
  displayName: z.string().min(1).max(100).optional(),
  defaultWeekStart: z.enum(["monday", "sunday"]).optional(),
  onboardingComplete: z.boolean().optional(),
}).strict();

// Goal schemas
export const GoalCreateSchema = z.object({
  title: z.string().min(1).max(80),
  category: GoalCategorySchema,
  description: z.string().max(500).optional(),
  target: GoalTargetSchema.optional(),
  deadline: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(), // YYYY-MM-DD
  order: z.number().int().min(0).optional(),
}).strict();

export const GoalUpdateSchema = z.object({
  title: z.string().min(1).max(80).optional(),
  category: GoalCategorySchema.optional(),
  description: z.string().max(500).optional(),
  target: GoalTargetSchema.optional(),
  deadline: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(), // YYYY-MM-DD
  order: z.number().int().min(0).optional(),
}).strict();

// Entry schemas
export const EntryCreateSchema = z.object({
  weekStart: z.string().regex(/^\d{4}-\d{2}-\d{2}$/), // Will be validated as Monday
  color: ColorStatusSchema,
  wins: z.array(z.string().max(200)).max(10).default([]),
  friction: z.string().max(500).optional(),
  notes: z.string().max(1000).optional(),
  metrics: z.record(z.string(), z.number()).optional(),
}).strict();

export const EntryUpdateSchema = z.object({
  color: ColorStatusSchema.optional(),
  wins: z.array(z.string().max(200)).max(10).optional(),
  friction: z.string().max(500).optional(),
  notes: z.string().max(1000).optional(),
  metrics: z.record(z.string(), z.number()).optional(),
}).strict();

// Milestone schemas
export const MilestoneCreateSchema = z.object({
  title: z.string().min(1).max(100),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  value: z.number().optional(),
}).strict();

export const MilestoneUpdateSchema = z.object({
  title: z.string().min(1).max(100).optional(),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  value: z.number().optional(),
}).strict();

// Query parameter schemas
export const DateRangeQuerySchema = z.object({
  from: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  to: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
});

export const WeekQuerySchema = z.object({
  week: z.string().regex(/^\d{4}-W\d{2}$/), // YYYY-Www
});

export const TrendsQuerySchema = z.object({
  window: z.string().regex(/^\d+w$/).default("12w"), // e.g., "12w" for 12 weeks
});

// Reminder schemas
export const ReminderPrioritySchema = z.enum(["none", "low", "medium", "high"]);
export const ReminderRepeatSchema = z.enum(["none", "daily", "weekly", "monthly", "yearly"]);

export const ReminderCreateSchema = z.object({
  title: z.string().min(1).max(200),
  notes: z.string().max(1000).optional(),
  dueDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  dueTime: z.string().regex(/^\d{2}:\d{2}$/).optional(), // HH:mm
  priority: ReminderPrioritySchema.default("none"),
  repeat: ReminderRepeatSchema.default("none"),
  goalId: z.string().optional(),
  tags: z.array(z.string().max(50)).max(10).optional(),
}).strict();

export const ReminderUpdateSchema = z.object({
  title: z.string().min(1).max(200).optional(),
  notes: z.string().max(1000).optional(),
  dueDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  dueTime: z.string().regex(/^\d{2}:\d{2}$/).optional(),
  completed: z.boolean().optional(),
  priority: ReminderPrioritySchema.optional(),
  repeat: ReminderRepeatSchema.optional(),
  goalId: z.string().optional(),
  tags: z.array(z.string().max(50)).max(10).optional(),
}).strict();

// Habit schemas
export const HabitFrequencySchema = z.enum(["daily", "weekly", "custom"]);

export const HabitCreateSchema = z.object({
  title: z.string().min(1).max(100),
  description: z.string().max(500).optional(),
  icon: z.string().max(50).optional(),
  color: z.string().max(20).optional(),
  frequency: HabitFrequencySchema.default("daily"),
  targetDays: z.array(z.number().int().min(0).max(6)).max(7).optional(),
  goalId: z.string().optional(),
  order: z.number().int().min(0).optional(),
}).strict();

export const HabitUpdateSchema = z.object({
  title: z.string().min(1).max(100).optional(),
  description: z.string().max(500).optional(),
  icon: z.string().max(50).optional(),
  color: z.string().max(20).optional(),
  frequency: HabitFrequencySchema.optional(),
  targetDays: z.array(z.number().int().min(0).max(6)).max(7).optional(),
  goalId: z.string().optional(),
  order: z.number().int().min(0).optional(),
  archived: z.boolean().optional(),
}).strict();

export const HabitCompletionCreateSchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  completed: z.boolean(),
  notes: z.string().max(500).optional(),
}).strict();

// Progress schemas
export const AchievementTypeSchema = z.enum([
  "first_goal",
  "streak_7",
  "streak_30",
  "streak_100",
  "all_green_week",
  "all_green_month",
  "goals_5",
  "goals_10",
  "wins_100",
  "wins_500",
  "level_10",
  "level_25",
  "habit_streak_30",
  "reflection_10",
]);

// Social schemas
export const ShareTypeSchema = z.enum(["goal", "achievement", "streak", "reflection"]);
export const ShareVisibilitySchema = z.enum(["public", "friends", "private"]);

export const ShareCreateSchema = z.object({
  type: ShareTypeSchema,
  content: z.string().min(1).max(1000),
  metadata: z.object({
    goalId: z.string().optional(),
    achievementType: AchievementTypeSchema.optional(),
    streakCount: z.number().int().min(0).optional(),
    reflectionId: z.string().optional(),
  }).optional(),
  visibility: ShareVisibilitySchema.default("public"),
}).strict();

export const ShareUpdateSchema = z.object({
  content: z.string().min(1).max(1000).optional(),
  visibility: ShareVisibilitySchema.optional(),
}).strict();

export const CommentCreateSchema = z.object({
  content: z.string().min(1).max(500),
}).strict();

// Reflection schemas
export const ReflectionFrequencySchema = z.enum(["daily", "weekly", "monthly", "quarterly"]);
export const ReflectionMoodSchema = z.enum(["great", "good", "okay", "struggling"]);

export const ReflectionCreateSchema = z.object({
  type: ReflectionFrequencySchema,
  period: z.string().min(1).max(20), // YYYY-MM-DD, YYYY-Www, or YYYY-MM
  responses: z.object({
    wins: z.array(z.string().max(200)).max(20).default([]),
    challenges: z.array(z.string().max(200)).max(20).default([]),
    learnings: z.array(z.string().max(200)).max(20).default([]),
    gratitude: z.array(z.string().max(200)).max(20).default([]),
    nextSteps: z.array(z.string().max(200)).max(20).default([]),
  }),
  mood: ReflectionMoodSchema.optional(),
  energy: z.number().int().min(1).max(10).optional(),
  tags: z.array(z.string().max(50)).max(10).optional(),
}).strict();

export const ReflectionUpdateSchema = z.object({
  responses: z.object({
    wins: z.array(z.string().max(200)).max(20).optional(),
    challenges: z.array(z.string().max(200)).max(20).optional(),
    learnings: z.array(z.string().max(200)).max(20).optional(),
    gratitude: z.array(z.string().max(200)).max(20).optional(),
    nextSteps: z.array(z.string().max(200)).max(20).optional(),
  }).optional(),
  mood: ReflectionMoodSchema.optional(),
  energy: z.number().int().min(1).max(10).optional(),
  tags: z.array(z.string().max(50)).max(10).optional(),
}).strict();
