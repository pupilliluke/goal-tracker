import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { format, startOfDay, subDays, addDays } from "date-fns";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { ArrowLeft, Plus, Check, Flame, Trophy, TrendingUp } from "lucide-react";
import type { Habit, HabitCompletion } from "@/types";

// Mock data for demo - would come from API/localStorage in production
const mockHabits: Habit[] = [
  {
    id: "hab_1",
    userId: "usr_1",
    title: "Morning Meditation",
    description: "10 minutes of mindfulness",
    icon: "🧘",
    color: "#8b5cf6",
    frequency: "daily",
    goalId: undefined,
    streak: 7,
    longestStreak: 14,
    totalCompletions: 42,
    order: 0,
    archived: false,
    createdAt: new Date().toISOString(),
  },
  {
    id: "hab_2",
    userId: "usr_1",
    title: "Exercise",
    description: "30+ minutes of activity",
    icon: "💪",
    color: "#ef4444",
    frequency: "daily",
    targetDays: [1, 2, 3, 4, 5], // Mon-Fri
    goalId: undefined,
    streak: 3,
    longestStreak: 21,
    totalCompletions: 68,
    order: 1,
    archived: false,
    createdAt: new Date().toISOString(),
  },
  {
    id: "hab_3",
    userId: "usr_1",
    title: "Read",
    description: "At least 15 pages",
    icon: "📚",
    color: "#3b82f6",
    frequency: "daily",
    goalId: undefined,
    streak: 12,
    longestStreak: 30,
    totalCompletions: 89,
    order: 2,
    archived: false,
    createdAt: new Date().toISOString(),
  },
];

export function HabitsPage() {
  const navigate = useNavigate();
  const [habits, setHabits] = useState<Habit[]>(mockHabits);
  const [showAddForm, setShowAddForm] = useState(false);
  const [selectedDate, setSelectedDate] = useState(format(new Date(), "yyyy-MM-dd"));

  // Generate last 7 days for quick view
  const last7Days = useMemo(() => {
    const days = [];
    for (let i = 6; i >= 0; i--) {
      const date = subDays(new Date(), i);
      days.push({
        date: format(date, "yyyy-MM-dd"),
        dayName: format(date, "EEE"),
        dayNum: format(date, "d"),
        isToday: format(date, "yyyy-MM-dd") === format(new Date(), "yyyy-MM-dd"),
      });
    }
    return days;
  }, []);

  // Mock completion status - would come from API
  const isCompleted = (habitId: string, date: string) => {
    // For demo, mark some as completed randomly
    return Math.random() > 0.5;
  };

  const toggleHabit = (habitId: string, date: string) => {
    // Would call API here
    console.log("Toggle habit", habitId, date);
  };

  const getStreakColor = (streak: number) => {
    if (streak >= 30) return "text-purple-600";
    if (streak >= 7) return "text-orange-600";
    if (streak >= 3) return "text-blue-600";
    return "text-gray-600";
  };

  const HabitCard = ({ habit }: { habit: Habit }) => {
    const completed = isCompleted(habit.id, selectedDate);
    const completionRate = Math.round((habit.totalCompletions / 100) * 100); // Mock

    return (
      <Card className="p-4 hover:shadow-md transition-shadow">
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center gap-3">
            <div
              className="w-12 h-12 rounded-lg flex items-center justify-center text-2xl"
              style={{ backgroundColor: habit.color + "20" }}
            >
              {habit.icon}
            </div>
            <div>
              <h3 className="font-semibold text-lg">{habit.title}</h3>
              {habit.description && (
                <p className="text-sm text-muted-foreground">{habit.description}</p>
              )}
            </div>
          </div>
          <button
            onClick={() => toggleHabit(habit.id, selectedDate)}
            className={`
              w-10 h-10 rounded-full flex items-center justify-center transition-all
              ${completed
                ? "bg-success text-white scale-110"
                : "border-2 border-gray-300 hover:border-success"
              }
            `}
          >
            {completed && <Check size={20} />}
          </button>
        </div>

        {/* Stats Row */}
        <div className="flex items-center gap-4 text-sm">
          <div className="flex items-center gap-1">
            <Flame size={16} className={getStreakColor(habit.streak)} />
            <span className={getStreakColor(habit.streak)}>
              <strong>{habit.streak}</strong> day streak
            </span>
          </div>
          <div className="flex items-center gap-1 text-muted-foreground">
            <Trophy size={14} />
            <span>Best: {habit.longestStreak}</span>
          </div>
          <div className="flex items-center gap-1 text-muted-foreground">
            <TrendingUp size={14} />
            <span>{completionRate}%</span>
          </div>
        </div>

        {/* 7-day mini calendar */}
        <div className="flex gap-1 mt-3 pt-3 border-t">
          {last7Days.map((day) => {
            const dayCompleted = isCompleted(habit.id, day.date);
            return (
              <button
                key={day.date}
                onClick={() => toggleHabit(habit.id, day.date)}
                className={`
                  flex-1 py-2 rounded text-xs font-medium transition-all
                  ${day.isToday ? "ring-2 ring-primary" : ""}
                  ${dayCompleted
                    ? "bg-success text-white"
                    : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                  }
                `}
              >
                <div>{day.dayName}</div>
                <div className="text-xs">{day.dayNum}</div>
              </button>
            );
          })}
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
                  <Flame size={24} className="text-orange-500" />
                  Daily Habits
                </h1>
                <p className="text-sm text-muted-foreground">
                  {habits.filter((h) => !h.archived).length} active habits • Build consistency
                </p>
              </div>
            </div>
            <Button onClick={() => setShowAddForm(true)}>
              <Plus size={16} className="mr-2" />
              New Habit
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Today's Progress Overview */}
        <Card className="p-6 mb-6 bg-gradient-to-r from-blue-500 to-purple-600 text-white">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold mb-2">
                {format(new Date(), "EEEE, MMMM d")}
              </h2>
              <p className="text-blue-100">
                Complete your daily habits to maintain your streaks
              </p>
            </div>
            <div className="text-center">
              <div className="text-5xl font-bold">
                {habits.filter((h) => isCompleted(h.id, selectedDate)).length}/{habits.length}
              </div>
              <div className="text-blue-100 text-sm mt-1">Completed</div>
            </div>
          </div>
        </Card>

        {/* Habits List */}
        <div className="space-y-4">
          {habits.filter((h) => !h.archived).map((habit) => (
            <HabitCard key={habit.id} habit={habit} />
          ))}
        </div>

        {/* Empty State */}
        {habits.filter((h) => !h.archived).length === 0 && (
          <Card className="p-12 text-center">
            <Flame size={48} className="mx-auto mb-4 text-gray-300" />
            <h3 className="text-lg font-semibold mb-2">No Habits Yet</h3>
            <p className="text-muted-foreground mb-4">
              Start building positive habits to support your goals
            </p>
            <Button onClick={() => setShowAddForm(true)}>
              <Plus size={16} className="mr-2" />
              Create Your First Habit
            </Button>
          </Card>
        )}
      </main>

      {/* Add Habit Modal - Simplified for now */}
      {showAddForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <Card className="w-full max-w-md p-6">
            <h3 className="text-lg font-semibold mb-4">Create New Habit</h3>
            <form className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">Habit Name *</label>
                <Input placeholder="e.g., Morning Meditation" />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Icon</label>
                <Input placeholder="Choose an emoji: 🧘 💪 📚 🌅" />
              </div>
              <div className="flex gap-3 pt-4">
                <Button type="submit" className="flex-1">
                  Create Habit
                </Button>
                <Button
                  type="button"
                  onClick={() => setShowAddForm(false)}
                  variant="outline"
                >
                  Cancel
                </Button>
              </div>
            </form>
          </Card>
        </div>
      )}
    </div>
  );
}
