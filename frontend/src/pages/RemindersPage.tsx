import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { ArrowLeft, Plus, Circle, CheckCircle2, Bell, Calendar as CalendarIcon, Flag, Trash2 } from "lucide-react";
import { format } from "date-fns";
import type { Reminder, ReminderPriority } from "@/types";

export function RemindersPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [showCompleted, setShowCompleted] = useState(false);
  const [newReminderTitle, setNewReminderTitle] = useState("");
  const [editingReminder, setEditingReminder] = useState<Reminder | null>(null);

  // Fetch reminders
  const { data: reminders = [], isLoading } = useQuery({
    queryKey: ["reminders", showCompleted],
    queryFn: async () => {
      return await api.reminders.list({ completed: showCompleted ? undefined : false });
    },
  });

  // Create reminder mutation
  const createReminder = useMutation({
    mutationFn: async (title: string) => {
      return await api.reminders.create({
        title,
        priority: "none",
        repeat: "none",
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["reminders"] });
      setNewReminderTitle("");
    },
  });

  // Toggle complete mutation
  const toggleComplete = useMutation({
    mutationFn: async ({ id, completed }: { id: string; completed: boolean }) => {
      return await api.reminders.update(id, { completed });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["reminders"] });
    },
  });

  // Delete reminder mutation
  const deleteReminder = useMutation({
    mutationFn: async (id: string) => {
      return await api.reminders.delete(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["reminders"] });
    },
  });

  // Update reminder mutation
  const updateReminder = useMutation({
    mutationFn: async ({
      id,
      updates,
    }: {
      id: string;
      updates: Partial<Reminder>;
    }) => {
      return await api.reminders.update(id, updates);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["reminders"] });
      setEditingReminder(null);
    },
  });

  // Group reminders
  const groupedReminders = useMemo(() => {
    const today = new Date().toISOString().split("T")[0];
    const overdue: Reminder[] = [];
    const dueToday: Reminder[] = [];
    const upcoming: Reminder[] = [];
    const noDueDate: Reminder[] = [];

    reminders.forEach((reminder) => {
      if (!reminder.dueDate) {
        noDueDate.push(reminder);
      } else if (reminder.dueDate < today) {
        overdue.push(reminder);
      } else if (reminder.dueDate === today) {
        dueToday.push(reminder);
      } else {
        upcoming.push(reminder);
      }
    });

    return { overdue, dueToday, upcoming, noDueDate };
  }, [reminders]);

  const handleQuickAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (newReminderTitle.trim()) {
      createReminder.mutate(newReminderTitle.trim());
    }
  };

  const getPriorityColor = (priority: ReminderPriority) => {
    switch (priority) {
      case "high":
        return "text-red-500";
      case "medium":
        return "text-orange-500";
      case "low":
        return "text-blue-500";
      default:
        return "text-gray-400";
    }
  };

  const ReminderItem = ({ reminder }: { reminder: Reminder }) => {
    const isOverdue = reminder.dueDate && reminder.dueDate < new Date().toISOString().split("T")[0];

    return (
      <div
        className={`
          group flex items-start gap-3 p-3 rounded-lg hover:bg-gray-50 transition-colors
          ${reminder.completed ? "opacity-60" : ""}
        `}
      >
        {/* Complete checkbox */}
        <button
          onClick={() => toggleComplete.mutate({ id: reminder.id, completed: !reminder.completed })}
          className="mt-1 hover:scale-110 transition-transform"
        >
          {reminder.completed ? (
            <CheckCircle2 size={20} className="text-success" />
          ) : (
            <Circle size={20} className="text-gray-400 hover:text-primary" />
          )}
        </button>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <div className={`font-medium ${reminder.completed ? "line-through text-gray-500" : ""}`}>
            {reminder.title}
          </div>

          {reminder.notes && (
            <div className="text-sm text-muted-foreground mt-1">{reminder.notes}</div>
          )}

          <div className="flex items-center gap-3 mt-2 text-xs text-muted-foreground">
            {reminder.dueDate && (
              <div className={`flex items-center gap-1 ${isOverdue && !reminder.completed ? "text-red-500 font-semibold" : ""}`}>
                <CalendarIcon size={12} />
                {format(new Date(reminder.dueDate), "MMM d, yyyy")}
                {reminder.dueTime && ` at ${reminder.dueTime}`}
              </div>
            )}

            {reminder.priority !== "none" && (
              <div className={`flex items-center gap-1 ${getPriorityColor(reminder.priority)}`}>
                <Flag size={12} />
                {reminder.priority}
              </div>
            )}

            {reminder.repeat !== "none" && (
              <div className="flex items-center gap-1">
                <Bell size={12} />
                {reminder.repeat}
              </div>
            )}

            {reminder.tags && reminder.tags.length > 0 && (
              <div className="flex gap-1">
                {reminder.tags.map((tag, i) => (
                  <span key={i} className="px-2 py-0.5 bg-blue-100 text-blue-700 rounded">
                    {tag}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Actions */}
        <div className="opacity-0 group-hover:opacity-100 transition-opacity">
          <Button
            onClick={() => setEditingReminder(reminder)}
            variant="ghost"
            size="sm"
            className="mr-1"
          >
            Edit
          </Button>
          <Button
            onClick={() => {
              if (confirm("Delete this reminder?")) {
                deleteReminder.mutate(reminder.id);
              }
            }}
            variant="ghost"
            size="sm"
          >
            <Trash2 size={16} className="text-red-500" />
          </Button>
        </div>
      </div>
    );
  };

  const ReminderSection = ({ title, reminders, color }: { title: string; reminders: Reminder[]; color?: string }) => {
    if (reminders.length === 0) return null;

    return (
      <div className="mb-6">
        <h3 className={`text-sm font-semibold mb-3 ${color || "text-gray-700"}`}>
          {title} ({reminders.length})
        </h3>
        <div className="space-y-1">
          {reminders.map((reminder) => (
            <ReminderItem key={reminder.id} reminder={reminder} />
          ))}
        </div>
      </div>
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
                  <Bell size={24} />
                  Reminders
                </h1>
                <p className="text-sm text-muted-foreground">
                  {reminders.filter((r) => !r.completed).length} active
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button
                onClick={() => navigate("/calendar")}
                variant="outline"
                size="sm"
              >
                <CalendarIcon size={16} className="mr-2" />
                Calendar
              </Button>
              <Button
                onClick={() => setShowCompleted(!showCompleted)}
                variant={showCompleted ? "default" : "outline"}
                size="sm"
              >
                {showCompleted ? "Hide" : "Show"} Completed
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Quick Add */}
        <Card className="p-4 mb-6">
          <form onSubmit={handleQuickAdd} className="flex items-center gap-3">
            <Plus size={20} className="text-primary" />
            <Input
              value={newReminderTitle}
              onChange={(e) => setNewReminderTitle(e.target.value)}
              placeholder="New Reminder"
              className="flex-1"
              autoFocus
            />
            <Button type="submit" disabled={!newReminderTitle.trim()}>
              Add
            </Button>
          </form>
        </Card>

        {/* Reminders List */}
        {isLoading ? (
          <div className="text-center py-12 text-muted-foreground">Loading reminders...</div>
        ) : reminders.length === 0 ? (
          <Card className="p-12 text-center">
            <Bell size={48} className="mx-auto mb-4 text-gray-300" />
            <h3 className="text-lg font-semibold mb-2">No Reminders Yet</h3>
            <p className="text-muted-foreground">
              Create your first reminder to get started
            </p>
          </Card>
        ) : (
          <Card className="p-6">
            <ReminderSection
              title="Overdue"
              reminders={groupedReminders.overdue}
              color="text-red-600"
            />
            <ReminderSection
              title="Today"
              reminders={groupedReminders.dueToday}
              color="text-orange-600"
            />
            <ReminderSection
              title="Upcoming"
              reminders={groupedReminders.upcoming}
              color="text-blue-600"
            />
            <ReminderSection
              title="No Due Date"
              reminders={groupedReminders.noDueDate}
            />
          </Card>
        )}
      </main>

      {/* Edit Modal */}
      {editingReminder && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <Card className="w-full max-w-lg p-6">
            <h3 className="text-lg font-semibold mb-4">Edit Reminder</h3>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const formData = new FormData(e.currentTarget);
                updateReminder.mutate({
                  id: editingReminder.id,
                  updates: {
                    title: formData.get("title") as string,
                    notes: formData.get("notes") as string || undefined,
                    dueDate: formData.get("dueDate") as string || undefined,
                    dueTime: formData.get("dueTime") as string || undefined,
                    priority: formData.get("priority") as ReminderPriority,
                  },
                });
              }}
              className="space-y-4"
            >
              <div>
                <label className="block text-sm font-medium mb-2">Title *</label>
                <Input
                  name="title"
                  defaultValue={editingReminder.title}
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Notes</label>
                <textarea
                  name="notes"
                  defaultValue={editingReminder.notes}
                  className="w-full p-3 border border-input rounded-md focus:outline-none focus:ring-2 focus:ring-ring"
                  rows={3}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Due Date</label>
                  <Input
                    type="date"
                    name="dueDate"
                    defaultValue={editingReminder.dueDate}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Time</label>
                  <Input
                    type="time"
                    name="dueTime"
                    defaultValue={editingReminder.dueTime}
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Priority</label>
                <select
                  name="priority"
                  defaultValue={editingReminder.priority}
                  className="w-full p-3 border border-input rounded-md focus:outline-none focus:ring-2 focus:ring-ring"
                >
                  <option value="none">None</option>
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                </select>
              </div>

              <div className="flex gap-3 pt-4">
                <Button type="submit" className="flex-1">
                  Save Changes
                </Button>
                <Button
                  type="button"
                  onClick={() => setEditingReminder(null)}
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
