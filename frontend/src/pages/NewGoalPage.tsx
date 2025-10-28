import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useCreateGoal } from "@/hooks/useGoals";
import { Button } from "@/components/ui/Button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Label } from "@/components/ui/Label";
import { ArrowLeft } from "lucide-react";
import type { GoalCategory, GoalFormData } from "@/types";

export function NewGoalPage() {
  const navigate = useNavigate();
  const createGoal = useCreateGoal();

  const [formData, setFormData] = useState<GoalFormData>({
    title: "",
    category: "personal",
    description: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      await createGoal.mutateAsync(formData);
      navigate("/");
    } catch (error) {
      console.error("Failed to create goal:", error);
    }
  };

  const categories: { value: GoalCategory; label: string; emoji: string }[] = [
    { value: "spiritual", label: "Spiritual", emoji: "✝️" },
    { value: "career", label: "Career", emoji: "💼" },
    { value: "health", label: "Health", emoji: "💪" },
    { value: "mental", label: "Mental", emoji: "🧠" },
    { value: "personal", label: "Personal", emoji: "🎯" },
    { value: "other", label: "Other", emoji: "📌" },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center gap-4">
            <Button onClick={() => navigate("/")} variant="ghost" size="sm">
              <ArrowLeft size={16} className="mr-2" />
              Back
            </Button>
            <h1 className="text-2xl font-bold">Create New Goal</h1>
          </div>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Card>
          <CardHeader>
            <CardTitle>Goal Details</CardTitle>
          </CardHeader>

          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Title */}
              <div>
                <Label htmlFor="title">Title *</Label>
                <Input
                  id="title"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="e.g., Software Developer, 40 lbs in a year, Christ"
                  required
                  maxLength={80}
                  className="mt-2"
                />
              </div>

              {/* Category */}
              <div>
                <Label>Category *</Label>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mt-2">
                  {categories.map((cat) => (
                    <button
                      key={cat.value}
                      type="button"
                      onClick={() => setFormData({ ...formData, category: cat.value })}
                      className={`
                        p-4 border-2 rounded-lg text-left transition-all
                        ${
                          formData.category === cat.value
                            ? "border-primary bg-primary/5"
                            : "border-gray-200 hover:border-gray-300"
                        }
                      `}
                    >
                      <div className="text-2xl mb-1">{cat.emoji}</div>
                      <div className="font-medium">{cat.label}</div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Description */}
              <div>
                <Label htmlFor="description">Description</Label>
                <textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="What does success look like? Why is this important to you?"
                  className="w-full mt-2 p-3 border border-input rounded-md focus:outline-none focus:ring-2 focus:ring-ring"
                  rows={4}
                  maxLength={500}
                />
                <p className="text-xs text-muted-foreground mt-1">
                  {formData.description?.length || 0} / 500
                </p>
              </div>

              {/* Deadline */}
              <div>
                <Label htmlFor="deadline">Deadline (Optional)</Label>
                <Input
                  id="deadline"
                  type="date"
                  value={formData.deadline || ""}
                  onChange={(e) => setFormData({ ...formData, deadline: e.target.value })}
                  className="mt-2"
                />
                <p className="text-xs text-muted-foreground mt-1">
                  When do you want to complete this goal?
                </p>
              </div>

              {/* Target (optional - simplified for now) */}
              <div className="bg-muted/30 p-4 rounded-lg">
                <p className="text-sm text-muted-foreground">
                  💡 Tip: You can add specific targets and metrics later in the goal settings.
                </p>
              </div>

              {/* Actions */}
              <div className="flex gap-3 pt-4">
                <Button type="submit" className="flex-1" disabled={createGoal.isPending}>
                  {createGoal.isPending ? "Creating..." : "Create Goal"}
                </Button>
                <Button type="button" onClick={() => navigate("/")} variant="outline">
                  Cancel
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
