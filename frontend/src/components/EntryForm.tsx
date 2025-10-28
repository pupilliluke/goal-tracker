import { useState } from "react";
import { useCreateEntry } from "@/hooks/useEntries";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Label } from "@/components/ui/Label";
import type { ColorStatus, EntryFormData } from "@/types";
import { X, Plus, Trash2 } from "lucide-react";

interface EntryFormProps {
  goalId: string;
  onClose: () => void;
  initialWeekStart: string;
}

export function EntryForm({ goalId, onClose, initialWeekStart }: EntryFormProps) {
  const [weekStart] = useState(initialWeekStart);
  const [color, setColor] = useState<ColorStatus>("yellow");
  const [wins, setWins] = useState<string[]>([""]);
  const [friction, setFriction] = useState("");
  const [notes, setNotes] = useState("");

  const createEntry = useCreateEntry();

  const handleAddWin = () => {
    setWins([...wins, ""]);
  };

  const handleRemoveWin = (index: number) => {
    setWins(wins.filter((_, i) => i !== index));
  };

  const handleWinChange = (index: number, value: string) => {
    const newWins = [...wins];
    newWins[index] = value;
    setWins(newWins);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const data: EntryFormData = {
      weekStart,
      color,
      wins: wins.filter((w) => w.trim() !== ""),
      friction: friction.trim() || undefined,
      notes: notes.trim() || undefined,
    };

    try {
      await createEntry.mutateAsync({ goalId, data });
      onClose();
    } catch (error) {
      console.error("Failed to create entry:", error);
    }
  };

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold">New Entry</h2>
        <Button onClick={onClose} variant="ghost" size="sm">
          <X size={20} />
        </Button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Week Start (read-only) */}
        <div>
          <Label>Week Starting</Label>
          <Input type="text" value={weekStart} disabled className="mt-1" />
        </div>

        {/* Color Status */}
        <div>
          <Label>Status</Label>
          <div className="flex gap-3 mt-2">
            {(["green", "yellow", "red"] as ColorStatus[]).map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setColor(c)}
                className={`
                  flex-1 py-3 px-4 rounded-md font-semibold text-white transition-all
                  ${c === "green" ? "bg-success" : c === "yellow" ? "bg-warning" : "bg-danger"}
                  ${color === c ? "ring-4 ring-offset-2 ring-current" : "opacity-50 hover:opacity-75"}
                `}
              >
                {c.charAt(0).toUpperCase() + c.slice(1)}
              </button>
            ))}
          </div>
        </div>

        {/* Wins */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <Label>Wins</Label>
            <Button type="button" onClick={handleAddWin} size="sm" variant="outline">
              <Plus size={14} className="mr-1" />
              Add Win
            </Button>
          </div>
          <div className="space-y-2">
            {wins.map((win, index) => (
              <div key={index} className="flex gap-2">
                <Input
                  value={win}
                  onChange={(e) => handleWinChange(index, e.target.value)}
                  placeholder={`Win #${index + 1}`}
                />
                {wins.length > 1 && (
                  <Button
                    type="button"
                    onClick={() => handleRemoveWin(index)}
                    variant="ghost"
                    size="sm"
                  >
                    <Trash2 size={16} />
                  </Button>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Friction Point */}
        <div>
          <Label htmlFor="friction">Friction Point</Label>
          <Input
            id="friction"
            value={friction}
            onChange={(e) => setFriction(e.target.value)}
            placeholder="What held you back this week?"
            className="mt-1"
          />
        </div>

        {/* Notes */}
        <div>
          <Label htmlFor="notes">Notes</Label>
          <textarea
            id="notes"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Any additional thoughts or plans..."
            className="w-full mt-1 p-3 border border-input rounded-md focus:outline-none focus:ring-2 focus:ring-ring"
            rows={4}
          />
        </div>

        {/* Actions */}
        <div className="flex gap-3 pt-4">
          <Button type="submit" className="flex-1" disabled={createEntry.isPending}>
            {createEntry.isPending ? "Saving..." : "Save Entry"}
          </Button>
          <Button type="button" onClick={onClose} variant="outline">
            Cancel
          </Button>
        </div>
      </form>
    </div>
  );
}
