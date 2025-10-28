import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { ArrowLeft, Trophy, Star, TrendingUp, Target, Zap, Award, Lock } from "lucide-react";
import type { Achievement, UserProgress } from "@/types";

// Mock data - would come from API
const mockProgress: UserProgress = {
  userId: "usr_1",
  level: 8,
  totalPoints: 1240,
  achievements: [
    {
      id: "ach_1",
      type: "first_goal",
      title: "First Step",
      description: "Created your first goal",
      icon: "🎯",
      points: 10,
      unlockedAt: "2025-01-15T10:30:00Z",
    },
    {
      id: "ach_2",
      type: "week_streak_3",
      title: "On a Roll",
      description: "Maintained a 3-week streak",
      icon: "🔥",
      points: 50,
      unlockedAt: "2025-02-01T09:15:00Z",
    },
    {
      id: "ach_3",
      type: "all_green_week",
      title: "Perfect Week",
      description: "All goals green for an entire week",
      icon: "✨",
      points: 100,
      unlockedAt: "2025-02-10T18:00:00Z",
    },
    {
      id: "ach_4",
      type: "habit_streak_30",
      title: "Habit Master",
      description: "30-day habit streak",
      icon: "💪",
      points: 150,
      unlockedAt: "2025-03-01T12:00:00Z",
    },
  ],
  currentStreaks: {
    goals: 5,
    habits: 12,
  },
  stats: {
    totalGoals: 8,
    completedGoals: 3,
    totalHabits: 5,
    totalReflections: 6,
  },
  updatedAt: new Date().toISOString(),
};

const availableAchievements: Achievement[] = [
  {
    id: "ach_5",
    type: "week_streak_10",
    title: "Consistency King",
    description: "Maintain a 10-week streak",
    icon: "👑",
    points: 200,
  },
  {
    id: "ach_6",
    type: "habit_streak_100",
    title: "Century Club",
    description: "100-day habit streak",
    icon: "🏆",
    points: 500,
  },
  {
    id: "ach_7",
    type: "complete_10_goals",
    title: "Goal Crusher",
    description: "Complete 10 goals",
    icon: "⚡",
    points: 300,
  },
  {
    id: "ach_8",
    type: "first_reflection",
    title: "Self Aware",
    description: "Complete your first reflection",
    icon: "🧠",
    points: 25,
  },
  {
    id: "ach_9",
    type: "share_progress",
    title: "Inspire Others",
    description: "Share your progress publicly",
    icon: "🌟",
    points: 50,
  },
];

export function ProgressPage() {
  const navigate = useNavigate();
  const [progress] = useState<UserProgress>(mockProgress);

  const nextLevelPoints = progress.level * 200;
  const currentLevelProgress = progress.totalPoints % 200;
  const progressPercent = (currentLevelProgress / nextLevelPoints) * 100;

  const AchievementCard = ({ achievement, unlocked }: { achievement: Achievement; unlocked: boolean }) => {
    return (
      <Card
        className={`
          p-4 transition-all
          ${unlocked
            ? "bg-gradient-to-br from-yellow-50 to-orange-50 border-yellow-200"
            : "bg-gray-50 opacity-60"
          }
        `}
      >
        <div className="flex items-start gap-3">
          <div
            className={`
              w-14 h-14 rounded-full flex items-center justify-center text-2xl
              ${unlocked ? "bg-yellow-100" : "bg-gray-200"}
            `}
          >
            {unlocked ? achievement.icon : <Lock size={20} className="text-gray-400" />}
          </div>
          <div className="flex-1">
            <h4 className="font-semibold flex items-center gap-2">
              {achievement.title}
              {unlocked && <Trophy size={14} className="text-yellow-600" />}
            </h4>
            <p className="text-sm text-muted-foreground mb-2">{achievement.description}</p>
            <div className="flex items-center gap-2 text-sm">
              <Star size={14} className="text-yellow-600" />
              <span className="font-medium text-yellow-700">{achievement.points} points</span>
              {unlocked && achievement.unlockedAt && (
                <span className="text-xs text-muted-foreground ml-auto">
                  Unlocked {new Date(achievement.unlockedAt).toLocaleDateString()}
                </span>
              )}
            </div>
          </div>
        </div>
      </Card>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10 shadow-sm">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button onClick={() => navigate("/")} variant="ghost" size="sm">
                <ArrowLeft size={16} className="mr-2" />
                Back
              </Button>
              <div>
                <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                  <Trophy size={24} className="text-yellow-500" />
                  Your Progress
                </h1>
                <p className="text-sm text-muted-foreground">
                  Level {progress.level} • {progress.totalPoints} total points
                </p>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Level Card */}
        <Card className="p-6 mb-6 bg-gradient-to-r from-purple-500 to-pink-600 text-white">
          <div className="flex items-center justify-between mb-4">
            <div>
              <div className="text-sm opacity-90 mb-1">Current Level</div>
              <div className="text-4xl font-bold flex items-center gap-2">
                Level {progress.level}
                <Zap size={32} className="text-yellow-300" />
              </div>
            </div>
            <div className="text-right">
              <div className="text-sm opacity-90 mb-1">Next Level</div>
              <div className="text-2xl font-bold">
                {currentLevelProgress} / {nextLevelPoints}
              </div>
            </div>
          </div>
          <div className="w-full bg-white/20 rounded-full h-4 overflow-hidden">
            <div
              className="bg-white h-full rounded-full transition-all duration-500"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </Card>

        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <Card className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-lg bg-blue-100 flex items-center justify-center">
                <Target size={24} className="text-blue-600" />
              </div>
              <div>
                <div className="text-2xl font-bold">{progress.stats.totalGoals}</div>
                <div className="text-sm text-muted-foreground">Total Goals</div>
              </div>
            </div>
          </Card>

          <Card className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-lg bg-green-100 flex items-center justify-center">
                <TrendingUp size={24} className="text-green-600" />
              </div>
              <div>
                <div className="text-2xl font-bold">{progress.stats.completedGoals}</div>
                <div className="text-sm text-muted-foreground">Completed</div>
              </div>
            </div>
          </Card>

          <Card className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-lg bg-orange-100 flex items-center justify-center">
                <span className="text-2xl">🔥</span>
              </div>
              <div>
                <div className="text-2xl font-bold">{progress.currentStreaks.goals}</div>
                <div className="text-sm text-muted-foreground">Week Streak</div>
              </div>
            </div>
          </Card>

          <Card className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-lg bg-purple-100 flex items-center justify-center">
                <Award size={24} className="text-purple-600" />
              </div>
              <div>
                <div className="text-2xl font-bold">{progress.achievements.length}</div>
                <div className="text-sm text-muted-foreground">Achievements</div>
              </div>
            </div>
          </Card>
        </div>

        {/* Achievements Section */}
        <div className="mb-6">
          <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
            <Trophy className="text-yellow-500" />
            Unlocked Achievements
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {progress.achievements.map((achievement) => (
              <AchievementCard key={achievement.id} achievement={achievement} unlocked={true} />
            ))}
          </div>
        </div>

        {/* Available Achievements */}
        <div>
          <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
            <Lock className="text-gray-400" />
            Locked Achievements
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {availableAchievements.map((achievement) => (
              <AchievementCard key={achievement.id} achievement={achievement} unlocked={false} />
            ))}
          </div>
        </div>

        {/* Motivational Message */}
        <Card className="p-6 mt-6 bg-gradient-to-r from-blue-50 to-cyan-50 border-blue-200">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-full bg-blue-100 flex items-center justify-center text-3xl">
              💪
            </div>
            <div>
              <h3 className="font-semibold text-lg mb-1">Keep Going!</h3>
              <p className="text-muted-foreground">
                You're making great progress. Complete more goals and maintain your streaks to unlock
                more achievements and level up faster!
              </p>
            </div>
          </div>
        </Card>
      </main>
    </div>
  );
}
