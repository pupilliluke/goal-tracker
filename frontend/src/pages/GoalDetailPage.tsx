import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useGoal } from "@/hooks/useGoals";
import { useGoalEntries, useCreateEntry } from "@/hooks/useEntries";
import { EntryCard } from "@/components/EntryCard";
import { ColorBadge } from "@/components/ColorBadge";
import { TrendIndicator } from "@/components/TrendIndicator";
import { Button } from "@/components/ui/Button";
import { ArrowLeft, Plus } from "lucide-react";
import { EntryForm } from "@/components/EntryForm";
import { getMondayOfWeek } from "@/lib/utils";

export function GoalDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data: goalData, isLoading } = useGoal(id!);
  const { data: entries } = useGoalEntries(id!);
  const [showEntryForm, setShowEntryForm] = useState(false);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-lg text-muted-foreground">Loading goal...</div>
      </div>
    );
  }

  if (!goalData) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-lg text-danger">Goal not found</div>
      </div>
    );
  }

  const goal = goalData.goal;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10 shadow-sm">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button
                onClick={() => navigate("/")}
                variant="ghost"
                size="sm"
              >
                <ArrowLeft size={16} className="mr-2" />
                Back
              </Button>
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <ColorBadge color={goal.status} size="sm" />
                  <TrendIndicator trend={goal.trend} />
                </div>
                <h1 className="text-2xl font-bold text-gray-900">{goal.title}</h1>
                {goal.description && (
                  <p className="text-sm text-muted-foreground">{goal.description}</p>
                )}
              </div>
            </div>
            <Button onClick={() => setShowEntryForm(true)}>
              <Plus size={16} className="mr-2" />
              Add Entry
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Target Info */}
        {goal.target && (
          <div className="bg-white rounded-lg border p-4 mb-6">
            <h3 className="font-semibold mb-2">Target</h3>
            <p className="text-muted-foreground">
              {goal.target.value} {goal.target.unit}
              {goal.target.by && ` by ${goal.target.by}`}
            </p>
          </div>
        )}

        {/* Entry Form Modal */}
        {showEntryForm && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
              <EntryForm
                goalId={id!}
                onClose={() => setShowEntryForm(false)}
                initialWeekStart={getMondayOfWeek()}
              />
            </div>
          </div>
        )}

        {/* Timeline */}
        <section>
          <h2 className="text-xl font-semibold mb-4">Timeline</h2>
          {entries && entries.length > 0 ? (
            <div className="space-y-4">
              {entries.map((entry) => (
                <EntryCard key={entry.id} entry={entry} />
              ))}
            </div>
          ) : (
            <div className="bg-white rounded-lg border p-12 text-center">
              <p className="text-lg text-muted-foreground mb-4">
                No entries yet for this goal
              </p>
              <Button onClick={() => setShowEntryForm(true)}>
                <Plus size={16} className="mr-2" />
                Add Your First Entry
              </Button>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
