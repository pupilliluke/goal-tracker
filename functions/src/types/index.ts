// Core domain types for Goal Tracker

export type ColorStatus = "green" | "yellow" | "red";
export type Trend = "up" | "flat" | "down";
export type GoalCategory = "spiritual" | "career" | "health" | "mental" | "personal" | "other";
export type TargetType = "weight_gain" | "weight_loss" | "habit" | "milestone" | "numeric" | "custom";

export interface User {
  id: string; // usr_...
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
  by?: string; // ISO date
}

export interface Goal {
  id: string; // gol_...
  userId: string;
  title: string;
  category: GoalCategory;
  description?: string;
  target?: GoalTarget;
  deadline?: string; // ISO date string for when goal should be completed
  status: ColorStatus; // computed
  trend: Trend; // computed
  order: number;
  createdAt: string;
  archivedAt: string | null;
}

export interface Entry {
  id: string; // ent_...
  goalId: string;
  userId: string;
  weekStart: string; // YYYY-MM-DD (Monday)
  color: ColorStatus;
  wins: string[];
  friction?: string;
  notes?: string;
  metrics?: Record<string, number>;
  createdAt: string;
  updatedAt: string;
}

export interface Milestone {
  id: string; // mil_...
  goalId: string;
  userId: string;
  title: string;
  date: string; // YYYY-MM-DD
  value?: number;
}

export interface Snapshot {
  id: string; // snp_..._2025W43
  userId: string;
  isoWeek: string; // YYYY-Www
  colors: Record<string, ColorStatus>; // goalTitle -> color
  streaks: Record<string, number>; // goalTitle -> streak count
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
  id: string; // rem_...
  userId: string;
  title: string;
  notes?: string;
  dueDate?: string; // YYYY-MM-DD
  dueTime?: string; // HH:mm
  completed: boolean;
  completedAt?: string;
  priority: ReminderPriority;
  repeat: ReminderRepeat;
  goalId?: string;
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

// Habits - Daily tracking
export type HabitFrequency = "daily" | "weekly" | "custom";

export interface Habit {
  id: string; // hab_...
  userId: string;
  title: string;
  description?: string;
  icon?: string;
  color?: string;
  frequency: HabitFrequency;
  targetDays?: number[]; // [0-6] for custom frequency (0 = Sunday)
  goalId?: string; // Link to related goal
  streak: number;
  longestStreak: number;
  totalCompletions: number;
  order: number;
  archived: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface HabitCompletion {
  id: string; // hcp_...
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
  | "streak_7"
  | "streak_30"
  | "streak_100"
  | "all_green_week"
  | "all_green_month"
  | "goals_5"
  | "goals_10"
  | "wins_100"
  | "wins_500"
  | "level_10"
  | "level_25"
  | "habit_streak_30"
  | "reflection_10";

export interface Achievement {
  id: string; // ach_...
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
  pointsToNextLevel: number;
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
    totalWins: number;
    totalEntries: number;
  };
  updatedAt: string;
}

// Social & Sharing
export type ShareType = "goal" | "achievement" | "streak" | "reflection";
export type ShareVisibility = "public" | "friends" | "private";

export interface Share {
  id: string; // shr_...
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
  likes: number;
  likedBy: string[]; // user IDs
  comments: Comment[];
  visibility: ShareVisibility;
  createdAt: string;
  updatedAt: string;
}

export interface Comment {
  id: string; // cmt_...
  shareId: string;
  userId: string;
  userName?: string;
  content: string;
  createdAt: string;
}

// Reflections
export type ReflectionFrequency = "daily" | "weekly" | "monthly" | "quarterly";
export type ReflectionMood = "great" | "good" | "okay" | "struggling";

export interface Reflection {
  id: string; // ref_...
  userId: string;
  type: ReflectionFrequency;
  period: string; // YYYY-MM-DD or YYYY-Www or YYYY-MM
  responses: {
    wins: string[];
    challenges: string[];
    learnings: string[];
    gratitude: string[];
    nextSteps: string[];
  };
  mood?: ReflectionMood;
  energy?: number; // 1-10
  tags?: string[];
  createdAt: string;
  updatedAt: string;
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

// Express Request extension for authenticated user
export interface AuthenticatedRequest extends Express.Request {
  user?: {
    uid: string;
    email?: string;
  };
}
