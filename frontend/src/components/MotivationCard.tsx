import { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Sparkles, Edit2, Check, X, RefreshCw } from "lucide-react";

const SUGGESTED_QUOTES = [
  "Every accomplishment starts with the decision to try.",
  "Success is the sum of small efforts repeated day in and day out.",
  "The only way to do great work is to love what you do.",
  "Don't watch the clock; do what it does. Keep going.",
  "Believe you can and you're halfway there.",
  "Your limitation—it's only your imagination.",
  "Push yourself, because no one else is going to do it for you.",
  "Great things never come from comfort zones.",
  "Dream it. Wish it. Do it.",
  "Success doesn't just find you. You have to go out and get it.",
  "The harder you work for something, the greater you'll feel when you achieve it.",
  "Dream bigger. Do bigger.",
  "Don't stop when you're tired. Stop when you're done.",
  "Wake up with determination. Go to bed with satisfaction.",
  "Do something today that your future self will thank you for.",
  "Little things make big days.",
  "It's going to be hard, but hard does not mean impossible.",
  "Don't wait for opportunity. Create it.",
  "Sometimes we're tested not to show our weaknesses, but to discover our strengths.",
  "The key to success is to focus on goals, not obstacles.",
];

export function MotivationCard() {
  const [motivation, setMotivation] = useState<string>("");
  const [isEditing, setIsEditing] = useState(false);
  const [editValue, setEditValue] = useState("");
  const [showSuggestions, setShowSuggestions] = useState(false);

  // Load motivation from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem("user_motivation");
    if (saved) {
      setMotivation(saved);
    } else {
      // Set a random quote on first load
      const randomQuote = SUGGESTED_QUOTES[Math.floor(Math.random() * SUGGESTED_QUOTES.length)];
      setMotivation(randomQuote);
      localStorage.setItem("user_motivation", randomQuote);
    }
  }, []);

  const handleSave = () => {
    if (editValue.trim()) {
      setMotivation(editValue.trim());
      localStorage.setItem("user_motivation", editValue.trim());
      setIsEditing(false);
      setShowSuggestions(false);
    }
  };

  const handleCancel = () => {
    setEditValue(motivation);
    setIsEditing(false);
    setShowSuggestions(false);
  };

  const handleEdit = () => {
    setEditValue(motivation);
    setIsEditing(true);
  };

  const handleSelectSuggestion = (quote: string) => {
    setMotivation(quote);
    localStorage.setItem("user_motivation", quote);
    setShowSuggestions(false);
    setIsEditing(false);
  };

  const handleRandomQuote = () => {
    const randomQuote = SUGGESTED_QUOTES[Math.floor(Math.random() * SUGGESTED_QUOTES.length)];
    setMotivation(randomQuote);
    localStorage.setItem("user_motivation", randomQuote);
    setShowSuggestions(false);
  };

  return (
    <Card className="bg-gradient-to-r from-blue-50 to-purple-50 border-blue-200">
      <CardContent className="p-4 sm:p-6">
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center gap-2">
            <Sparkles className="text-blue-600" size={18} />
            <h3 className="font-semibold text-gray-900 text-sm sm:text-base">Your Motivation</h3>
          </div>
          <div className="flex items-center gap-1 sm:gap-2">
            {!isEditing && (
              <>
                <Button
                  onClick={handleRandomQuote}
                  variant="ghost"
                  size="sm"
                  title="Get random quote"
                  className="h-8 w-8 p-0"
                >
                  <RefreshCw size={14} />
                </Button>
                <Button
                  onClick={handleEdit}
                  variant="ghost"
                  size="sm"
                  title="Edit motivation"
                  className="h-8 w-8 p-0"
                >
                  <Edit2 size={14} />
                </Button>
              </>
            )}
          </div>
        </div>

        {!isEditing ? (
          <p className="text-base sm:text-lg italic text-gray-700 leading-relaxed">
            "{motivation}"
          </p>
        ) : (
          <div className="space-y-3">
            <div className="flex gap-2">
              <Input
                value={editValue}
                onChange={(e) => setEditValue(e.target.value)}
                placeholder="Enter your motivation..."
                className="flex-1"
                autoFocus
                onKeyDown={(e) => {
                  if (e.key === "Enter") handleSave();
                  if (e.key === "Escape") handleCancel();
                }}
              />
              <Button onClick={handleSave} size="sm" disabled={!editValue.trim()}>
                <Check size={16} />
              </Button>
              <Button onClick={handleCancel} variant="ghost" size="sm">
                <X size={16} />
              </Button>
            </div>

            <div className="flex gap-2">
              <Button
                onClick={() => setShowSuggestions(!showSuggestions)}
                variant="outline"
                size="sm"
                className="text-xs"
              >
                {showSuggestions ? "Hide" : "Show"} Suggested Quotes
              </Button>
            </div>

            {showSuggestions && (
              <div className="max-h-64 overflow-y-auto space-y-2 border border-gray-200 rounded-md p-3 bg-white">
                <p className="text-xs font-medium text-gray-600 mb-2">
                  Click a quote to use it:
                </p>
                {SUGGESTED_QUOTES.map((quote, index) => (
                  <button
                    key={index}
                    onClick={() => handleSelectSuggestion(quote)}
                    className="w-full text-left p-2 rounded hover:bg-blue-50 transition-colors text-sm text-gray-700 border border-transparent hover:border-blue-200"
                  >
                    "{quote}"
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
