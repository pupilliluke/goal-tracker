import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useGoals } from "@/hooks/useGoals";
import { useCreateEntry } from "@/hooks/useEntries";
import { Button } from "@/components/ui/Button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Label } from "@/components/ui/Label";
import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import type { ColorStatus, Goal, EntryFormData } from "@/types";
import { getMondayOfWeek } from "@/lib/utils";

interface GoalEntryData {
  goalId: string;
  color: ColorStatus;
  wins: string[];
  friction: string;
  notes: string;
}

export function WeeklyReviewPage() {
  const navigate = useNavigate();
  const { data: goals } = useGoals();
  const createEntry = useCreateEntry();

  const [currentGoalIndex, setCurrentGoalIndex] = useState(0);
  const [entries, setEntries] = useState<Map<string, GoalEntryData>>(new Map());
  const [submitting, setSubmitting] = useState(false);

  const weekStart = getMondayOfWeek();
  const currentGoal = goals?.[currentGoalIndex];
  const isLastGoal = currentGoalIndex === (goals?.length || 0) - 1;

  const currentEntry = entries.get(currentGoal?.id || "") || {
    goalId: currentGoal?.id || "",
    color: "yellow" as ColorStatus,
    wins: [""],
    friction: "",
    notes: "",
  };

  const updateCurrentEntry = (updates: Partial<GoalEntryData>) => {
    if (!currentGoal) return;

    const newEntries = new Map(entries);
    newEntries.set(currentGoal.id, { ...currentEntry, ...updates });
    setEntries(newEntries);
  };

  const handleNext = () => {
    if (isLastGoal) {
      handleSubmitAll();
    } else {
      setCurrentGoalIndex(currentGoalIndex + 1);
    }
  };

  const handleBack = () => {
    if (currentGoalIndex > 0) {
      setCurrentGoalIndex(currentGoalIndex - 1);
    }
  };

  const handleSubmitAll = async () => {
    setSubmitting(true);

    try {
      // Submit all entries
      const promises = Array.from(entries.entries()).map(([goalId, entry]) => {
        const data: EntryFormData = {
          weekStart,
          color: entry.color,
          wins: entry.wins.filter((w) => w.trim() !== ""),
          friction: entry.friction.trim() || undefined,
          notes: entry.notes.trim() || undefined,
        };

        return createEntry.mutateAsync({ goalId, data });
      });

      await Promise.all(promises);
      navigate("/");
    } catch (error) {
      console.error("Failed to submit entries:", error);
    } finally {
      setSubmitting(false);
    }
  };

  if (!goals || goals.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-lg text-muted-foreground mb-4">
            You need to create some goals first
          </p>
          <Button onClick={() => navigate("/goals/new")}>Create Goal</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button onClick={() => navigate("/")} variant="ghost" size="sm">
                <ArrowLeft size={16} className="mr-2" />
                Back
              </Button>
              <div>
                <h1 className="text-2xl font-bold">Weekly Review</h1>
                <p className="text-sm text-muted-foreground">
                  Week of {weekStart} • {currentGoalIndex + 1} of {goals.length}
                </p>
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Card>
          <CardHeader>
            <CardTitle className="text-2xl">{currentGoal?.title}</CardTitle>
            <p className="text-sm text-muted-foreground">{currentGoal?.description}</p>
          </CardHeader>

          <CardContent className="space-y-6">
            {/* Status */}
            <div>
              <Label className="text-base">How did this goal go this week?</Label>
              <div className="flex gap-3 mt-3">
                {(["green", "yellow", "red"] as ColorStatus[]).map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => updateCurrentEntry({ color: c })}
                    className={`
                      flex-1 py-4 px-4 rounded-md font-semibold text-white transition-all
                      ${c === "green" ? "bg-success" : c === "yellow" ? "bg-warning" : "bg-danger"}
                      ${currentEntry.color === c ? "ring-4 ring-offset-2 ring-current" : "opacity-50 hover:opacity-75"}
                    `}
                  >
                    {c === "green" ? "✓ Great" : c === "yellow" ? "○ Okay" : "✗ Struggled"}
                  </button>
                ))}
              </div>
            </div>

            {/* Wins */}
            <div>
              <Label className="text-base">What were your wins? (up to 5)</Label>
              <div className="space-y-2 mt-3">
                {currentEntry.wins.map((win, i) => (
                  <Input
                    key={i}
                    value={win}
                    onChange={(e) => {
                      const newWins = [...currentEntry.wins];
                      newWins[i] = e.target.value;
                      updateCurrentEntry({ wins: newWins });
                    }}
                    placeholder={`Win #${i + 1}`}
                  />
                ))}
                {currentEntry.wins.length < 5 && (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => updateCurrentEntry({ wins: [...currentEntry.wins, ""] })}
                  >
                    + Add Another Win
                  </Button>
                )}
              </div>
            </div>

            {/* Friction */}
            <div>
              <Label htmlFor="friction" className="text-base">
                What was your main friction point?
              </Label>
              <Input
                id="friction"
                value={currentEntry.friction}
                onChange={(e) => updateCurrentEntry({ friction: e.target.value })}
                placeholder="What held you back?"
                className="mt-3"
              />
            </div>

            {/* Notes */}
            <div>
              <Label htmlFor="notes" className="text-base">
                Any additional notes or plans?
              </Label>
              <textarea
                id="notes"
                value={currentEntry.notes}
                onChange={(e) => updateCurrentEntry({ notes: e.target.value })}
                placeholder="Reflections, next steps, etc."
                className="w-full mt-3 p-3 border border-input rounded-md focus:outline-none focus:ring-2 focus:ring-ring"
                rows={4}
              />
            </div>
          </CardContent>
        </Card>

        {/* Navigation */}
        <div className="flex gap-3 mt-6">
          <Button
            onClick={handleBack}
            variant="outline"
            disabled={currentGoalIndex === 0}
          >
            <ArrowLeft size={16} className="mr-2" />
            Previous
          </Button>

          <Button onClick={handleNext} className="flex-1" disabled={submitting}>
            {submitting ? (
              "Submitting..."
            ) : isLastGoal ? (
              <>
                <Check size={16} className="mr-2" />
                Complete Review
              </>
            ) : (
              <>
                Next Goal
                <ArrowRight size={16} className="ml-2" />
              </>
            )}
          </Button>
        </div>

        {/* Progress Indicators */}
        <div className="flex gap-2 justify-center mt-6">
          {goals.map((goal, i) => (
            <div
              key={goal.id}
              className={`h-2 rounded-full transition-all ${
                i === currentGoalIndex
                  ? "w-8 bg-primary"
                  : entries.has(goal.id)
                  ? "w-2 bg-success"
                  : "w-2 bg-gray-300"
              }`}
            />
          ))}
        </div>
      </main>
    </div>
  );
}
