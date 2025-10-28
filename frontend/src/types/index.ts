// Core domain types (shared with backend)

export type ColorStatus = "green" | "yellow" | "red";
export type Trend = "up" | "flat" | "down";
export type GoalCategory = "spiritual" | "career" | "health" | "mental" | "personal" | "other";
export type TargetType = "weight_gain" | "weight_loss" | "habit" | "milestone" | "numeric" | "custom";

export interface User {
  id: string;
  displayName: string;
  email: string;
  createdAt: string;
  onboardingComplete: boolean;
  defaultWeekStart: "monday" | "sunday";
}

export interface GoalTarget {
  type: TargetType;
  unit?: string;
  value?: number;
  by?: string;
}

export interface Goal {
  id: string;
  userId: string;
  title: string;
  category: GoalCategory;
  description?: string;
  target?: GoalTarget;
  deadline?: string; // ISO date string for when goal should be completed
  status: ColorStatus;
  trend: Trend;
  order: number;
  createdAt: string;
  archivedAt: string | null;
}

export interface Entry {
  id: string;
  goalId: string;
  userId: string;
  weekStart: string;
  color: ColorStatus;
  wins: string[];
  friction?: string;
  notes?: string;
  metrics?: Record<string, number>;
  createdAt: string;
  updatedAt: string;
}

export interface Milestone {
  id: string;
  goalId: string;
  userId: string;
  title: string;
  date: string;
  value?: number;
}

export interface Snapshot {
  id: string;
  userId: string;
  isoWeek: string;
  colors: Record<string, ColorStatus>;
  streaks: Record<string, number>;
  totals: {
    wins: number;
    entries: number;
  };
  createdAt: string;
  computedAt: string;
}

export type ReminderPriority = "none" | "low" | "medium" | "high";
export type ReminderRepeat = "none" | "daily" | "weekly" | "monthly" | "yearly";

export interface Reminder {
  id: string;
  userId: string;
  title: string;
  notes?: string;
  dueDate?: string; // ISO date string
  dueTime?: string; // HH:mm format
  completed: boolean;
  completedAt?: string;
  priority: ReminderPriority;
  repeat: ReminderRepeat;
  goalId?: string; // Optional link to a goal
  tags?: string[];
  createdAt: string;
  updatedAt: string;
}

// Habits - Daily tracking
export type HabitFrequency = "daily" | "weekly" | "custom";

export interface Habit {
  id: string;
  userId: string;
  title: string;
  description?: string;
  icon?: string; // emoji or icon name
  color?: string;
  frequency: HabitFrequency;
  targetDays?: number[]; // [0-6] for weekly, 0=Sunday
  goalId?: string; // Optional link to a goal
  streak: number;
  longestStreak: number;
  totalCompletions: number;
  order: number;
  archived: boolean;
  createdAt: string;
}

export interface HabitCompletion {
  id: string;
  habitId: string;
  userId: string;
  date: string; // YYYY-MM-DD
  completed: boolean;
  notes?: string;
  createdAt: string;
}

// Rewards & Gamification
export type AchievementType =
  | "first_goal"
  | "week_streak_3"
  | "week_streak_10"
  | "week_streak_52"
  | "all_green_week"
  | "habit_streak_7"
  | "habit_streak_30"
  | "habit_streak_100"
  | "complete_10_goals"
  | "first_reflection"
  | "share_progress";

export interface Achievement {
  id: string;
  type: AchievementType;
  title: string;
  description: string;
  icon: string;
  points: number;
  unlockedAt?: string;
}

export interface UserProgress {
  userId: string;
  level: number;
  totalPoints: number;
  achievements: Achievement[];
  currentStreaks: {
    goals: number;
    habits: number;
  };
  stats: {
    totalGoals: number;
    completedGoals: number;
    totalHabits: number;
    totalReflections: number;
  };
  updatedAt: string;
}

// Social & Sharing
export interface Share {
  id: string;
  userId: string;
  type: "goal" | "achievement" | "streak" | "reflection";
  goalId?: string;
  achievementType?: AchievementType;
  content: string;
  image?: string;
  likes: number;
  comments: number;
  visibility: "public" | "friends" | "private";
  createdAt: string;
}

export interface Comment {
  id: string;
  shareId: string;
  userId: string;
  userName: string;
  content: string;
  createdAt: string;
}

// Reflections
export type ReflectionFrequency = "weekly" | "monthly" | "custom";

export interface Reflection {
  id: string;
  userId: string;
  type: ReflectionFrequency;
  period: string; // "2025-W01" or "2025-01"
  prompt?: string;
  responses: {
    wins: string[];
    challenges: string[];
    learnings: string[];
    gratitude: string[];
    nextSteps: string[];
  };
  mood?: "great" | "good" | "okay" | "struggling";
  energy?: number; // 1-10
  tags?: string[];
  createdAt: string;
  updatedAt: string;
}

export interface UserStats {
  goalCount: number;
  activeGoals: number;
  currentStreaks: Record<string, number>;
  totalWins: number;
}

// API Response types
export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: {
    message: string;
    code?: string;
  };
}

// Form types
export interface GoalFormData {
  title: string;
  category: GoalCategory;
  description?: string;
  target?: GoalTarget;
  deadline?: string;
}

export interface EntryFormData {
  weekStart: string;
  color: ColorStatus;
  wins: string[];
  friction?: string;
  notes?: string;
  metrics?: Record<string, number>;
}

export interface ReminderFormData {
  title: string;
  notes?: string;
  dueDate?: string;
  dueTime?: string;
  priority: ReminderPriority;
  repeat: ReminderRepeat;
  goalId?: string;
  tags?: string[];
}

// Resources - Educational content
export type ResourceType = "book" | "article" | "video" | "podcast" | "figure" | "course";
export type ResourceCategory = "productivity" | "mindset" | "health" | "spirituality" | "business" | "general";

export interface Resource {
  id: string;
  type: ResourceType;
  category: ResourceCategory;
  title: string;
  author?: string;
  description: string;
  url?: string;
  imageUrl?: string;
  featured: boolean;
  tags: string[];
  createdAt: string;
}
