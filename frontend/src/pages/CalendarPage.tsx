import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Calendar, dateFnsLocalizer } from "react-big-calendar";
import { format, parse, startOfWeek, getDay, addDays, startOfMonth, endOfMonth, eachWeekOfInterval, addWeeks } from "date-fns";
import { useGoals } from "@/hooks/useGoals";
import { api } from "@/lib/api";
import { guestStorage } from "@/lib/guestStorage";
import { Button } from "@/components/ui/Button";
import { ArrowLeft, Calendar as CalendarIcon, Filter, Bell } from "lucide-react";
import { ColorBadge } from "@/components/ColorBadge";
import { enUS } from "date-fns/locale";
import "react-big-calendar/lib/css/react-big-calendar.css";
import type { Goal, Entry, ColorStatus, Reminder } from "@/types";

const locales = {
  "en-US": enUS,
};

const localizer = dateFnsLocalizer({
  format,
  parse,
  startOfWeek,
  getDay,
  locales,
});

interface CalendarEvent {
  id: string;
  title: string;
  start: Date;
  end: Date;
  resource: {
    type: "goal-week" | "deadline" | "reminder";
    color?: ColorStatus;
    goal?: Goal;
    weekStart?: string;
    entry?: Entry;
    reminder?: Reminder;
  };
}

export function CalendarPage() {
  const navigate = useNavigate();
  const { data: goals } = useGoals();
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [selectedGoalIds, setSelectedGoalIds] = useState<Set<string>>(new Set());
  const [showFilters, setShowFilters] = useState(false);
  const isGuestMode = guestStorage.isGuestMode();

  // Fetch reminders
  const { data: reminders = [] } = useQuery({
    queryKey: ["reminders"],
    queryFn: async () => await api.reminders.list({ completed: false }),
  });

  // Get all entries for calendar
  const allEntries = useMemo(() => {
    if (isGuestMode) {
      return guestStorage.getEntries();
    }
    // TODO: Fetch all entries from API
    return [] as Entry[];
  }, [isGuestMode]);

  // Create entry map for quick lookup: goalId -> { weekStart -> Entry }
  const entryMap = useMemo(() => {
    const map: Record<string, Record<string, Entry>> = {};
    allEntries.forEach((entry) => {
      if (!map[entry.goalId]) {
        map[entry.goalId] = {};
      }
      map[entry.goalId][entry.weekStart] = entry;
    });
    return map;
  }, [allEntries]);

  // Filter goals based on selection
  const filteredGoals = useMemo(() => {
    if (!goals) return [];
    if (selectedGoalIds.size === 0) return goals; // Show all if none selected
    return goals.filter((g) => selectedGoalIds.has(g.id));
  }, [goals, selectedGoalIds]);

  // Create calendar events - show goals as week-spanning bars
  const events = useMemo(() => {
    const calendarEvents: CalendarEvent[] = [];

    if (!filteredGoals || filteredGoals.length === 0) return calendarEvents;

    filteredGoals.forEach((goal) => {
      // Determine the date range for this goal
      const goalCreatedDate = new Date(goal.createdAt);
      const today = new Date();
      const deadlineDate = goal.deadline ? new Date(goal.deadline) : addWeeks(today, 12);

      // Generate week-by-week events from goal creation to deadline
      const startDate = startOfWeek(goalCreatedDate, { weekStartsOn: 1 }); // Monday
      const endDate = startOfWeek(deadlineDate, { weekStartsOn: 1 });

      let currentWeek = startDate;
      while (currentWeek <= endDate) {
        const weekStartStr = format(currentWeek, "yyyy-MM-dd");
        const entry = entryMap[goal.id]?.[weekStartStr];

        // Build tooltip content
        let tooltip = `${goal.title}`;
        if (goal.description) {
          tooltip += `\n${goal.description}`;
        }
        if (entry) {
          tooltip += `\n\nWeek of ${format(currentWeek, "MMM d, yyyy")}`;
          tooltip += `\nStatus: ${entry.color.toUpperCase()}`;
          if (entry.wins.length > 0) {
            tooltip += `\nWins: ${entry.wins.length}`;
          }
        } else {
          tooltip += `\n\nNo entry for ${format(currentWeek, "MMM d")}`;
        }

        // Create a week-spanning event
        calendarEvents.push({
          id: `goal-${goal.id}-${weekStartStr}`,
          title: `${goal.title}`,
          start: currentWeek,
          end: addDays(currentWeek, 6), // Week spans Monday to Sunday
          resource: {
            type: "goal-week",
            color: entry?.color || undefined,
            goal,
            weekStart: weekStartStr,
            entry,
          },
        });

        currentWeek = addWeeks(currentWeek, 1);
      }

      // Add deadline marker
      if (goal.deadline) {
        calendarEvents.push({
          id: `deadline-${goal.id}`,
          title: `🎯 ${goal.title} Deadline`,
          start: new Date(goal.deadline),
          end: new Date(goal.deadline),
          resource: {
            type: "deadline",
            goal,
          },
        });
      }
    });

    // Add reminders to calendar
    reminders.forEach((reminder) => {
      if (reminder.dueDate) {
        const dueDateTime = reminder.dueTime
          ? new Date(`${reminder.dueDate}T${reminder.dueTime}`)
          : new Date(reminder.dueDate);

        calendarEvents.push({
          id: `reminder-${reminder.id}`,
          title: `🔔 ${reminder.title}`,
          start: dueDateTime,
          end: dueDateTime,
          resource: {
            type: "reminder",
            reminder,
          },
        });
      }
    });

    return calendarEvents;
  }, [filteredGoals, entryMap, reminders]);

  // Get events for selected date
  const selectedDateEvents = useMemo(() => {
    return events.filter((event) => {
      const eventDate = format(event.start, "yyyy-MM-dd");
      const selected = format(selectedDate, "yyyy-MM-dd");
      return eventDate === selected;
    });
  }, [events, selectedDate]);

  // Custom event styling
  const eventStyleGetter = (event: CalendarEvent) => {
    let backgroundColor = "#94a3b8"; // gray for no entry
    let borderColor = "#64748b";
    let opacity = 0.7;

    if (event.resource.type === "goal-week") {
      if (event.resource.color) {
        opacity = 1;
        switch (event.resource.color) {
          case "green":
            backgroundColor = "#16a34a";
            borderColor = "#15803d";
            break;
          case "yellow":
            backgroundColor = "#f59e0b";
            borderColor = "#d97706";
            break;
          case "red":
            backgroundColor = "#ef4444";
            borderColor = "#dc2626";
            break;
        }
      }
    } else if (event.resource.type === "deadline") {
      backgroundColor = "#8b5cf6";
      borderColor = "#7c3aed";
      opacity = 1;
    } else if (event.resource.type === "reminder") {
      backgroundColor = "#3b82f6";
      borderColor = "#2563eb";
      opacity = 1;
    }

    return {
      style: {
        backgroundColor,
        borderColor,
        color: "white",
        borderRadius: "4px",
        border: `2px solid ${borderColor}`,
        opacity,
      },
    };
  };

  // Toggle goal filter
  const toggleGoalFilter = (goalId: string) => {
    const newSelected = new Set(selectedGoalIds);
    if (newSelected.has(goalId)) {
      newSelected.delete(goalId);
    } else {
      newSelected.add(goalId);
    }
    setSelectedGoalIds(newSelected);
  };

  // Clear all filters
  const clearFilters = () => {
    setSelectedGoalIds(new Set());
  };

  const handleSelectEvent = (event: CalendarEvent) => {
    if (event.resource.type === "reminder") {
      navigate("/reminders");
    } else if (event.resource.goal) {
      navigate(`/goals/${event.resource.goal.id}`);
    }
  };

  const handleSelectSlot = (slotInfo: any) => {
    setSelectedDate(slotInfo.start);
  };

  // Custom event component with tooltip
  const EventComponent = ({ event }: { event: CalendarEvent }) => {
    let tooltipContent = "";

    if (event.resource.type === "reminder" && event.resource.reminder) {
      tooltipContent = event.resource.reminder.title;
      if (event.resource.reminder.notes) {
        tooltipContent += `\n${event.resource.reminder.notes}`;
      }
      tooltipContent += `\n\nDue: ${format(event.start, "MMM d, yyyy")}`;
      if (event.resource.reminder.dueTime) {
        tooltipContent += ` at ${event.resource.reminder.dueTime}`;
      }
      if (event.resource.reminder.priority !== "none") {
        tooltipContent += `\nPriority: ${event.resource.reminder.priority}`;
      }
    } else if (event.resource.goal) {
      tooltipContent = event.resource.goal.title;

      if (event.resource.goal.description) {
        tooltipContent += `\n${event.resource.goal.description}`;
      }

      if (event.resource.type === "goal-week") {
        if (event.resource.entry) {
          tooltipContent += `\n\nWeek of ${format(event.start, "MMM d, yyyy")}`;
          tooltipContent += `\nStatus: ${event.resource.entry.color.toUpperCase()}`;
          if (event.resource.entry.wins.length > 0) {
            tooltipContent += `\nWins: ${event.resource.entry.wins.length}`;
          }
          if (event.resource.entry.friction) {
            tooltipContent += `\nFriction: ${event.resource.entry.friction.substring(0, 50)}...`;
          }
        } else {
          tooltipContent += `\n\nNo entry for ${format(event.start, "MMM d")}`;
        }
      } else if (event.resource.type === "deadline") {
        tooltipContent += `\n\nDeadline: ${format(event.start, "MMM d, yyyy")}`;
      }
    }

    return (
      <div title={tooltipContent} style={{ height: "100%", width: "100%" }}>
        <span>{event.title}</span>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button onClick={() => navigate("/")} variant="ghost" size="sm">
                <ArrowLeft size={16} className="mr-2" />
                Back
              </Button>
              <div>
                <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                  <CalendarIcon size={24} />
                  Calendar View
                </h1>
                <p className="text-sm text-muted-foreground">
                  Goals shown as week-spanning bars with color status
                </p>
              </div>
            </div>
            <Button
              onClick={() => setShowFilters(!showFilters)}
              variant={selectedGoalIds.size > 0 ? "default" : "outline"}
              size="sm"
            >
              <Filter size={16} className="mr-2" />
              Filter Goals {selectedGoalIds.size > 0 && `(${selectedGoalIds.size})`}
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Goal Filter Panel */}
        {showFilters && (
          <div className="bg-white rounded-lg border shadow-sm p-6 mb-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold">Filter by Goals</h3>
              <Button onClick={clearFilters} variant="ghost" size="sm">
                Clear All
              </Button>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
              {goals?.map((goal) => (
                <button
                  key={goal.id}
                  onClick={() => toggleGoalFilter(goal.id)}
                  className={`
                    p-3 border-2 rounded-lg text-left transition-all text-sm
                    ${
                      selectedGoalIds.has(goal.id)
                        ? "border-primary bg-primary/5"
                        : "border-gray-200 hover:border-gray-300"
                    }
                  `}
                >
                  <div className="font-medium truncate">{goal.title}</div>
                  <div className="flex items-center gap-2 mt-1">
                    <ColorBadge color={goal.status} size="sm" />
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Calendar */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-lg border shadow-sm p-6">
              <div style={{ height: "600px" }}>
                <Calendar
                  localizer={localizer}
                  events={events}
                  startAccessor="start"
                  endAccessor="end"
                  style={{ height: "100%" }}
                  eventPropGetter={eventStyleGetter}
                  onSelectEvent={handleSelectEvent}
                  onSelectSlot={handleSelectSlot}
                  selectable
                  views={["month", "week", "day"]}
                  defaultView="month"
                  components={{
                    event: EventComponent,
                  }}
                />
              </div>
            </div>

            {/* Legend */}
            <div className="bg-white rounded-lg border shadow-sm p-4 mt-4">
              <h3 className="font-semibold mb-3">Legend</h3>
              <div className="grid grid-cols-2 md:grid-cols-6 gap-3">
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded bg-success"></div>
                  <span className="text-sm">Green Week</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded bg-warning"></div>
                  <span className="text-sm">Yellow Week</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded bg-danger"></div>
                  <span className="text-sm">Red Week</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded bg-slate-400 opacity-70"></div>
                  <span className="text-sm">No Entry</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded bg-purple-600"></div>
                  <span className="text-sm">Deadline</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded bg-blue-600"></div>
                  <span className="text-sm">Reminder</span>
                </div>
              </div>
            </div>
          </div>

          {/* Sidebar - Selected Date Details */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg border shadow-sm p-6 sticky top-24">
              <h3 className="font-semibold mb-4">
                {format(selectedDate, "MMMM d, yyyy")}
              </h3>

              {selectedDateEvents.length > 0 ? (
                <div className="space-y-4">
                  {selectedDateEvents.map((event) => (
                    <div
                      key={event.id}
                      className="border rounded-lg p-4 cursor-pointer hover:shadow-md transition-shadow"
                      onClick={() => handleSelectEvent(event)}
                    >
                      <div className="flex items-start justify-between mb-2">
                        <h4 className="font-medium">{event.resource.goal.title}</h4>
                        {event.resource.type === "goal-week" && event.resource.color && (
                          <ColorBadge color={event.resource.color} size="sm" />
                        )}
                      </div>

                      {event.resource.type === "goal-week" && (
                        <div className="text-sm text-muted-foreground">
                          {event.resource.entry ? (
                            <>
                              <p className="mb-1">
                                <strong>Wins:</strong> {event.resource.entry.wins?.length || 0}
                              </p>
                              {event.resource.entry.friction && (
                                <p className="text-xs italic">"{event.resource.entry.friction}"</p>
                              )}
                            </>
                          ) : (
                            <p className="text-xs italic">No entry for this week</p>
                          )}
                        </div>
                      )}

                      {event.resource.type === "deadline" && (
                        <div className="text-sm">
                          <span className="text-purple-600 font-semibold">🎯 Goal Deadline</span>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  <CalendarIcon size={48} className="mx-auto mb-2 opacity-50" />
                  <p>No events on this date</p>
                  <Button
                    onClick={() => navigate("/weekly-review")}
                    variant="outline"
                    size="sm"
                    className="mt-4"
                  >
                    Add Weekly Entry
                  </Button>
                </div>
              )}

              {/* Upcoming Deadlines */}
              <div className="mt-6 pt-6 border-t">
                <h4 className="font-semibold mb-3">Upcoming Deadlines</h4>
                {goals?.filter((g) => g.deadline).length ? (
                  <div className="space-y-2">
                    {goals
                      .filter((g) => g.deadline)
                      .sort((a, b) => (a.deadline! < b.deadline! ? -1 : 1))
                      .slice(0, 5)
                      .map((goal) => (
                        <div
                          key={goal.id}
                          className="text-sm p-2 bg-purple-50 rounded cursor-pointer hover:bg-purple-100"
                          onClick={() => navigate(`/goals/${goal.id}`)}
                        >
                          <div className="font-medium">{goal.title}</div>
                          <div className="text-xs text-muted-foreground">
                            {format(new Date(goal.deadline!), "MMM d, yyyy")}
                          </div>
                        </div>
                      ))}
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">No deadlines set</p>
                )}
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
