import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useGoals } from "@/hooks/useGoals";
import { GoalCard } from "@/components/GoalCard";
import { MotivationCard } from "@/components/MotivationCard";
import { Button } from "@/components/ui/Button";
import { Plus, LogOut, UserCircle, AlertCircle, Calendar, Bell, Flame, Trophy, Users, Sparkles, BookOpen } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { guestStorage } from "@/lib/guestStorage";
import type { Goal } from "@/types";

export function DashboardPage() {
  const navigate = useNavigate();
  const { data: goals, isLoading, error } = useGoals();
  const { signOut, user } = useAuth();
  const isGuestMode = guestStorage.isGuestMode();

  const handleViewGoal = (goal: Goal) => {
    navigate(`/goals/${goal.id}`);
  };

  const handleSignOut = async () => {
    if (isGuestMode) {
      if (confirm("Exit guest mode? Your local data will be cleared.")) {
        guestStorage.disableGuestMode();
        navigate("/auth");
      }
    } else {
      await signOut();
      navigate("/auth");
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-lg text-muted-foreground">Loading your goals...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-lg text-danger">Error loading goals: {error.message}</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      {/* Guest Mode Banner */}
      {isGuestMode && (
        <div className="bg-warning text-white px-4 py-2 text-center text-sm">
          <div className="max-w-7xl mx-auto flex items-center justify-center gap-2">
            <AlertCircle size={16} />
            <span>
              <strong>Guest Mode:</strong> Your data is saved locally. Create an account to sync across devices.
            </span>
          </div>
        </div>
      )}

      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10 shadow-sm overflow-x-hidden">
        <div className="max-w-7xl mx-auto px-2 sm:px-4 lg:px-8 py-3 sm:py-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div className="min-w-0 flex-shrink-0">
              <h1 className="text-xl sm:text-2xl font-bold text-gray-900 truncate">Goal Tracker</h1>
              <p className="text-xs sm:text-sm text-muted-foreground truncate">
                {isGuestMode ? (
                  <>
                    <UserCircle size={12} className="inline mr-1" />
                    Guest • {goals?.length || 0} goals
                  </>
                ) : (
                  <span className="truncate">{user?.email} • {goals?.length || 0} goals</span>
                )}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 justify-start sm:justify-end">
              {/* Mobile: Show only icons, Desktop: Show icons + text */}
              <Button onClick={() => navigate("/habits")} variant="outline" size="sm">
                <Flame size={16} className="sm:mr-2" />
                <span className="hidden sm:inline">Habits</span>
              </Button>
              <Button onClick={() => navigate("/progress")} variant="outline" size="sm">
                <Trophy size={16} className="sm:mr-2" />
                <span className="hidden sm:inline">Progress</span>
              </Button>
              <Button onClick={() => navigate("/social")} variant="outline" size="sm">
                <Users size={16} className="sm:mr-2" />
                <span className="hidden sm:inline">Community</span>
              </Button>
              <Button onClick={() => navigate("/reflections")} variant="outline" size="sm">
                <Sparkles size={16} className="sm:mr-2" />
                <span className="hidden sm:inline">Reflect</span>
              </Button>
              <Button onClick={() => navigate("/resources")} variant="outline" size="sm">
                <BookOpen size={16} className="sm:mr-2" />
                <span className="hidden sm:inline">Resources</span>
              </Button>
              <Button onClick={() => navigate("/reminders")} variant="outline" size="sm">
                <Bell size={16} className="sm:mr-2" />
                <span className="hidden sm:inline">Reminders</span>
              </Button>
              <Button onClick={() => navigate("/calendar")} variant="outline" size="sm">
                <Calendar size={16} className="sm:mr-2" />
                <span className="hidden sm:inline">Calendar</span>
              </Button>
              <Button onClick={() => navigate("/weekly-review")} variant="outline" size="sm">
                <span className="hidden sm:inline">Weekly Review</span>
                <span className="sm:hidden">Review</span>
              </Button>
              <Button onClick={() => navigate("/goals/new")} size="sm">
                <Plus size={16} className="sm:mr-2" />
                <span className="hidden sm:inline">New Goal</span>
              </Button>
              <Button onClick={handleSignOut} variant="ghost" size="sm">
                <LogOut size={16} />
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Motivation Card */}
        <section className="mb-8">
          <MotivationCard />
        </section>

        {/* This Week Summary */}
        <section className="mb-8">
          <h2 className="text-xl font-semibold mb-4">This Week</h2>
          <div className="bg-white rounded-lg border p-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <div className="text-3xl font-bold text-success">
                  {goals?.filter((g) => g.status === "green").length || 0}
                </div>
                <div className="text-sm text-muted-foreground">Green Goals</div>
              </div>
              <div>
                <div className="text-3xl font-bold text-warning">
                  {goals?.filter((g) => g.status === "yellow").length || 0}
                </div>
                <div className="text-sm text-muted-foreground">Yellow Goals</div>
              </div>
              <div>
                <div className="text-3xl font-bold text-danger">
                  {goals?.filter((g) => g.status === "red").length || 0}
                </div>
                <div className="text-sm text-muted-foreground">Red Goals</div>
              </div>
            </div>
          </div>
        </section>

        {/* Goals Grid */}
        <section>
          <h2 className="text-xl font-semibold mb-4">Your Goals</h2>
          {goals && goals.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {goals.map((goal) => (
                <GoalCard key={goal.id} goal={goal} onView={handleViewGoal} />
              ))}
            </div>
          ) : (
            <div className="bg-white rounded-lg border p-12 text-center">
              <p className="text-lg text-muted-foreground mb-4">
                You don't have any goals yet
              </p>
              <Button onClick={() => navigate("/goals/new")}>
                <Plus size={16} className="mr-2" />
                Create Your First Goal
              </Button>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
