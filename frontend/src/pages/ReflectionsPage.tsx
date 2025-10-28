import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { format } from "date-fns";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { ArrowLeft, Sparkles, Heart, Brain, TrendingUp, Plus } from "lucide-react";
import type { Reflection } from "@/types";

// Mock data
const mockReflections: Reflection[] = [
  {
    id: "ref_1",
    userId: "usr_1",
    type: "monthly",
    period: "2025-10",
    prompt: "Reflect on your October progress",
    responses: {
      wins: [
        "Completed marathon training",
        "Maintained meditation streak",
        "Finished 3 books",
      ],
      challenges: [
        "Struggled with consistency mid-month",
        "Work-life balance needs improvement",
      ],
      learnings: [
        "Morning routines are crucial",
        "Small wins compound over time",
      ],
      gratitude: [
        "Supportive family",
        "Good health",
        "New opportunities at work",
      ],
      nextSteps: [
        "Set clearer weekly goals",
        "Schedule dedicated family time",
        "Start new habit: journaling",
      ],
    },
    mood: "good",
    energy: 7,
    tags: ["growth", "health", "career"],
    createdAt: "2025-10-28T19:00:00Z",
    updatedAt: "2025-10-28T19:30:00Z",
  },
];

export function ReflectionsPage() {
  const navigate = useNavigate();
  const [reflections] = useState<Reflection[]>(mockReflections);
  const [showNewForm, setShowNewForm] = useState(false);

  const getMoodColor = (mood?: string) => {
    switch (mood) {
      case "great":
        return "bg-green-100 text-green-800";
      case "good":
        return "bg-blue-100 text-blue-800";
      case "okay":
        return "bg-yellow-100 text-yellow-800";
      case "struggling":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getMoodEmoji = (mood?: string) => {
    switch (mood) {
      case "great":
        return "😄";
      case "good":
        return "😊";
      case "okay":
        return "😐";
      case "struggling":
        return "😔";
      default:
        return "🤔";
    }
  };

  const ReflectionCard = ({ reflection }: { reflection: Reflection }) => {
    return (
      <Card className="p-6">
        <div className="flex items-start justify-between mb-4">
          <div>
            <h3 className="text-lg font-semibold flex items-center gap-2">
              <Sparkles size={20} className="text-purple-500" />
              {reflection.type === "monthly" ? "Monthly" : "Weekly"} Reflection
            </h3>
            <p className="text-sm text-muted-foreground">
              {format(new Date(reflection.createdAt), "MMMM d, yyyy")}
            </p>
          </div>
          <div className="flex items-center gap-2">
            {reflection.mood && (
              <span className={`px-3 py-1 rounded-full text-sm font-medium ${getMoodColor(reflection.mood)}`}>
                {getMoodEmoji(reflection.mood)} {reflection.mood}
              </span>
            )}
          </div>
        </div>

        {/* Wins */}
        {reflection.responses.wins.length > 0 && (
          <div className="mb-4">
            <h4 className="font-semibold text-sm flex items-center gap-2 mb-2 text-green-700">
              <TrendingUp size={16} />
              Wins & Achievements
            </h4>
            <ul className="space-y-1">
              {reflection.responses.wins.map((win, i) => (
                <li key={i} className="text-sm pl-4 flex items-start gap-2">
                  <span className="text-green-500">✓</span>
                  {win}
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Challenges */}
        {reflection.responses.challenges.length > 0 && (
          <div className="mb-4">
            <h4 className="font-semibold text-sm flex items-center gap-2 mb-2 text-orange-700">
              <Brain size={16} />
              Challenges & Obstacles
            </h4>
            <ul className="space-y-1">
              {reflection.responses.challenges.map((challenge, i) => (
                <li key={i} className="text-sm pl-4 flex items-start gap-2">
                  <span className="text-orange-500">•</span>
                  {challenge}
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Learnings */}
        {reflection.responses.learnings.length > 0 && (
          <div className="mb-4">
            <h4 className="font-semibold text-sm flex items-center gap-2 mb-2 text-blue-700">
              <Sparkles size={16} />
              Key Learnings
            </h4>
            <ul className="space-y-1">
              {reflection.responses.learnings.map((learning, i) => (
                <li key={i} className="text-sm pl-4 flex items-start gap-2">
                  <span className="text-blue-500">💡</span>
                  {learning}
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Gratitude */}
        {reflection.responses.gratitude.length > 0 && (
          <div className="mb-4">
            <h4 className="font-semibold text-sm flex items-center gap-2 mb-2 text-pink-700">
              <Heart size={16} />
              Gratitude
            </h4>
            <ul className="space-y-1">
              {reflection.responses.gratitude.map((item, i) => (
                <li key={i} className="text-sm pl-4 flex items-start gap-2">
                  <span className="text-pink-500">❤️</span>
                  {item}
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Next Steps */}
        {reflection.responses.nextSteps.length > 0 && (
          <div className="pt-4 border-t">
            <h4 className="font-semibold text-sm flex items-center gap-2 mb-2 text-purple-700">
              <TrendingUp size={16} />
              Next Steps
            </h4>
            <ul className="space-y-1">
              {reflection.responses.nextSteps.map((step, i) => (
                <li key={i} className="text-sm pl-4 flex items-start gap-2">
                  <span className="text-purple-500">→</span>
                  {step}
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Tags */}
        {reflection.tags && reflection.tags.length > 0 && (
          <div className="flex gap-2 mt-4">
            {reflection.tags.map((tag, i) => (
              <span
                key={i}
                className="px-2 py-1 bg-gray-100 text-gray-700 rounded text-xs"
              >
                #{tag}
              </span>
            ))}
          </div>
        )}
      </Card>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10 shadow-sm">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button onClick={() => navigate("/")} variant="ghost" size="sm">
                <ArrowLeft size={16} className="mr-2" />
                Back
              </Button>
              <div>
                <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                  <Sparkles size={24} className="text-purple-500" />
                  Reflections
                </h1>
                <p className="text-sm text-muted-foreground">
                  Document your journey and track personal growth
                </p>
              </div>
            </div>
            <Button onClick={() => setShowNewForm(true)}>
              <Plus size={16} className="mr-2" />
              New Reflection
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Prompt Card */}
        <Card className="p-6 mb-6 bg-gradient-to-r from-purple-500 to-pink-600 text-white">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-full bg-white/20 flex items-center justify-center text-2xl">
              💭
            </div>
            <div>
              <h3 className="font-semibold text-lg mb-2">Weekly Reflection Prompt</h3>
              <p className="text-purple-100 mb-4">
                "What are you most proud of this week? What would you do differently?"
              </p>
              <Button variant="outline" className="bg-white/10 text-white border-white/30 hover:bg-white/20">
                Start Reflection
              </Button>
            </div>
          </div>
        </Card>

        {/* Reflections List */}
        <div className="space-y-6">
          {reflections.map((reflection) => (
            <ReflectionCard key={reflection.id} reflection={reflection} />
          ))}
        </div>

        {/* Empty State */}
        {reflections.length === 0 && (
          <Card className="p-12 text-center">
            <Sparkles size={48} className="mx-auto mb-4 text-gray-300" />
            <h3 className="text-lg font-semibold mb-2">No Reflections Yet</h3>
            <p className="text-muted-foreground mb-4">
              Start documenting your journey with regular reflections
            </p>
            <Button onClick={() => setShowNewForm(true)}>
              <Plus size={16} className="mr-2" />
              Create First Reflection
            </Button>
          </Card>
        )}
      </main>
    </div>
  );
}
