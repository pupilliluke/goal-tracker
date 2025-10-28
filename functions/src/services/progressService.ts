import { db } from "../lib/firebase";
import { ulid } from "ulid";
import type { UserProgress, Achievement, AchievementType } from "../types";

const PROGRESS_COLLECTION = "userProgress";

// Achievement definitions with points
const ACHIEVEMENT_DEFINITIONS: Record<AchievementType, Omit<Achievement, "id" | "unlockedAt">> = {
  first_goal: {
    type: "first_goal",
    title: "First Steps",
    description: "Created your first goal",
    icon: "🎯",
    points: 10,
  },
  streak_7: {
    type: "streak_7",
    title: "Week Warrior",
    description: "Maintained a 7-week streak",
    icon: "🔥",
    points: 50,
  },
  streak_30: {
    type: "streak_30",
    title: "Month Master",
    description: "Maintained a 30-week streak",
    icon: "⭐",
    points: 200,
  },
  streak_100: {
    type: "streak_100",
    title: "Century Champion",
    description: "Maintained a 100-week streak",
    icon: "👑",
    points: 1000,
  },
  all_green_week: {
    type: "all_green_week",
    title: "Green Week",
    description: "All goals green for a week",
    icon: "💚",
    points: 25,
  },
  all_green_month: {
    type: "all_green_month",
    title: "Green Month",
    description: "All goals green for 4 weeks",
    icon: "💎",
    points: 150,
  },
  goals_5: {
    type: "goals_5",
    title: "Goal Getter",
    description: "Created 5 goals",
    icon: "📝",
    points: 20,
  },
  goals_10: {
    type: "goals_10",
    title: "Goal Master",
    description: "Created 10 goals",
    icon: "📚",
    points: 50,
  },
  wins_100: {
    type: "wins_100",
    title: "Centurion",
    description: "Logged 100 wins",
    icon: "🏆",
    points: 75,
  },
  wins_500: {
    type: "wins_500",
    title: "Victory Champion",
    description: "Logged 500 wins",
    icon: "🌟",
    points: 300,
  },
  level_10: {
    type: "level_10",
    title: "Rising Star",
    description: "Reached level 10",
    icon: "⚡",
    points: 100,
  },
  level_25: {
    type: "level_25",
    title: "Elite Performer",
    description: "Reached level 25",
    icon: "💫",
    points: 250,
  },
  habit_streak_30: {
    type: "habit_streak_30",
    title: "Habit Hero",
    description: "30-day habit streak",
    icon: "🎖️",
    points: 100,
  },
  reflection_10: {
    type: "reflection_10",
    title: "Deep Thinker",
    description: "Completed 10 reflections",
    icon: "🧠",
    points: 50,
  },
};

/**
 * Get user progress
 */
export async function getUserProgress(userId: string): Promise<UserProgress> {
  const doc = await db.collection(PROGRESS_COLLECTION).doc(userId).get();

  if (!doc.exists) {
    // Create initial progress
    const initialProgress: UserProgress = {
      userId,
      level: 1,
      totalPoints: 0,
      pointsToNextLevel: 200, // Level 2 requires 200 points
      achievements: [],
      currentStreaks: {
        goals: 0,
        habits: 0,
      },
      stats: {
        totalGoals: 0,
        completedGoals: 0,
        totalHabits: 0,
        totalReflections: 0,
        totalWins: 0,
        totalEntries: 0,
      },
      updatedAt: new Date().toISOString(),
    };

    await db.collection(PROGRESS_COLLECTION).doc(userId).set(initialProgress);
    return initialProgress;
  }

  return doc.data() as UserProgress;
}

/**
 * Update user progress stats
 */
export async function updateProgressStats(
  userId: string,
  updates: Partial<UserProgress["stats"]>
): Promise<UserProgress> {
  const progress = await getUserProgress(userId);

  const updatedProgress: UserProgress = {
    ...progress,
    stats: {
      ...progress.stats,
      ...updates,
    },
    updatedAt: new Date().toISOString(),
  };

  await db.collection(PROGRESS_COLLECTION).doc(userId).update({
    stats: updatedProgress.stats,
    updatedAt: updatedProgress.updatedAt,
  });

  // Check for new achievements based on stats
  await checkAndUnlockAchievements(userId, updatedProgress);

  return updatedProgress;
}

/**
 * Update user streaks
 */
export async function updateStreaks(
  userId: string,
  streaks: { goals?: number; habits?: number }
): Promise<UserProgress> {
  const progress = await getUserProgress(userId);

  const updatedProgress: UserProgress = {
    ...progress,
    currentStreaks: {
      ...progress.currentStreaks,
      ...streaks,
    },
    updatedAt: new Date().toISOString(),
  };

  await db.collection(PROGRESS_COLLECTION).doc(userId).update({
    currentStreaks: updatedProgress.currentStreaks,
    updatedAt: updatedProgress.updatedAt,
  });

  // Check for streak-based achievements
  await checkAndUnlockAchievements(userId, updatedProgress);

  return updatedProgress;
}

/**
 * Add points to user
 */
export async function addPoints(userId: string, points: number): Promise<UserProgress> {
  const progress = await getUserProgress(userId);

  let newPoints = progress.totalPoints + points;
  let newLevel = progress.level;

  // Calculate new level (each level requires level * 200 points)
  while (newPoints >= newLevel * 200) {
    newPoints -= newLevel * 200;
    newLevel++;
  }

  const pointsToNextLevel = newLevel * 200 - newPoints;

  const updatedProgress: UserProgress = {
    ...progress,
    level: newLevel,
    totalPoints: progress.totalPoints + points,
    pointsToNextLevel,
    updatedAt: new Date().toISOString(),
  };

  await db.collection(PROGRESS_COLLECTION).doc(userId).update({
    level: updatedProgress.level,
    totalPoints: updatedProgress.totalPoints,
    pointsToNextLevel: updatedProgress.pointsToNextLevel,
    updatedAt: updatedProgress.updatedAt,
  });

  // Check for level-based achievements
  await checkAndUnlockAchievements(userId, updatedProgress);

  return updatedProgress;
}

/**
 * Unlock an achievement for a user
 */
export async function unlockAchievement(
  userId: string,
  achievementType: AchievementType
): Promise<Achievement | null> {
  const progress = await getUserProgress(userId);

  // Check if already unlocked
  if (progress.achievements.some((a) => a.type === achievementType)) {
    return null;
  }

  const achievementDef = ACHIEVEMENT_DEFINITIONS[achievementType];
  const achievement: Achievement = {
    id: `ach_${ulid()}`,
    ...achievementDef,
    unlockedAt: new Date().toISOString(),
  };

  const updatedAchievements = [...progress.achievements, achievement];

  await db.collection(PROGRESS_COLLECTION).doc(userId).update({
    achievements: updatedAchievements,
    updatedAt: new Date().toISOString(),
  });

  // Award points for the achievement
  await addPoints(userId, achievement.points);

  return achievement;
}

/**
 * Check and unlock achievements based on current progress
 */
async function checkAndUnlockAchievements(
  userId: string,
  progress: UserProgress
): Promise<void> {
  const toUnlock: AchievementType[] = [];

  // Goal-based achievements
  if (progress.stats.totalGoals >= 1 && !hasAchievement(progress, "first_goal")) {
    toUnlock.push("first_goal");
  }
  if (progress.stats.totalGoals >= 5 && !hasAchievement(progress, "goals_5")) {
    toUnlock.push("goals_5");
  }
  if (progress.stats.totalGoals >= 10 && !hasAchievement(progress, "goals_10")) {
    toUnlock.push("goals_10");
  }

  // Wins-based achievements
  if (progress.stats.totalWins >= 100 && !hasAchievement(progress, "wins_100")) {
    toUnlock.push("wins_100");
  }
  if (progress.stats.totalWins >= 500 && !hasAchievement(progress, "wins_500")) {
    toUnlock.push("wins_500");
  }

  // Streak-based achievements
  if (progress.currentStreaks.goals >= 7 && !hasAchievement(progress, "streak_7")) {
    toUnlock.push("streak_7");
  }
  if (progress.currentStreaks.goals >= 30 && !hasAchievement(progress, "streak_30")) {
    toUnlock.push("streak_30");
  }
  if (progress.currentStreaks.goals >= 100 && !hasAchievement(progress, "streak_100")) {
    toUnlock.push("streak_100");
  }

  if (progress.currentStreaks.habits >= 30 && !hasAchievement(progress, "habit_streak_30")) {
    toUnlock.push("habit_streak_30");
  }

  // Level-based achievements
  if (progress.level >= 10 && !hasAchievement(progress, "level_10")) {
    toUnlock.push("level_10");
  }
  if (progress.level >= 25 && !hasAchievement(progress, "level_25")) {
    toUnlock.push("level_25");
  }

  // Reflection-based achievements
  if (progress.stats.totalReflections >= 10 && !hasAchievement(progress, "reflection_10")) {
    toUnlock.push("reflection_10");
  }

  // Unlock all new achievements
  for (const type of toUnlock) {
    await unlockAchievement(userId, type);
  }
}

/**
 * Helper to check if user has an achievement
 */
function hasAchievement(progress: UserProgress, type: AchievementType): boolean {
  return progress.achievements.some((a) => a.type === type);
}

/**
 * Get all possible achievements
 */
export function getAllAchievements(): Omit<Achievement, "id" | "unlockedAt">[] {
  return Object.values(ACHIEVEMENT_DEFINITIONS);
}
