import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/Card";
import { ColorBadge } from "@/components/ColorBadge";
import { TrendIndicator } from "@/components/TrendIndicator";
import { Button } from "@/components/ui/Button";
import type { Goal } from "@/types";
import { getCategoryDisplay } from "@/lib/utils";
import { Eye } from "lucide-react";

interface GoalCardProps {
  goal: Goal;
  onView?: (goal: Goal) => void;
}

export function GoalCard({ goal, onView }: GoalCardProps) {
  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardHeader>
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              <ColorBadge color={goal.status} size="sm" />
              <TrendIndicator trend={goal.trend} size="sm" />
            </div>
            <CardTitle className="text-xl">{goal.title}</CardTitle>
            <CardDescription className="mt-1">
              {getCategoryDisplay(goal.category)}
            </CardDescription>
          </div>
          {onView && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onView(goal)}
              className="ml-2"
            >
              <Eye size={16} />
            </Button>
          )}
        </div>
      </CardHeader>
      {goal.description && (
        <CardContent>
          <p className="text-sm text-muted-foreground line-clamp-2">{goal.description}</p>
          {goal.target && (
            <div className="mt-3 text-xs text-muted-foreground">
              <strong>Target:</strong>{" "}
              {goal.target.value} {goal.target.unit}
              {goal.target.by && ` by ${goal.target.by}`}
            </div>
          )}
        </CardContent>
      )}
    </Card>
  );
}
