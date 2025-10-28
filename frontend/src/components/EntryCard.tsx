import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/Card";
import { ColorBadge } from "@/components/ColorBadge";
import type { Entry } from "@/types";
import { formatDate } from "@/lib/utils";
import { CheckCircle2, AlertCircle } from "lucide-react";

interface EntryCardProps {
  entry: Entry;
}

export function EntryCard({ entry }: EntryCardProps) {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-base">
            Week of {formatDate(entry.weekStart, "MMM d, yyyy")}
          </CardTitle>
          <ColorBadge color={entry.color} size="sm" />
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        {entry.wins && entry.wins.length > 0 && (
          <div>
            <h4 className="text-sm font-semibold flex items-center gap-1 mb-2">
              <CheckCircle2 size={16} className="text-success" />
              Wins
            </h4>
            <ul className="list-disc list-inside text-sm space-y-1">
              {entry.wins.map((win, i) => (
                <li key={i} className="text-muted-foreground">
                  {win}
                </li>
              ))}
            </ul>
          </div>
        )}

        {entry.friction && (
          <div>
            <h4 className="text-sm font-semibold flex items-center gap-1 mb-2">
              <AlertCircle size={16} className="text-warning" />
              Friction Point
            </h4>
            <p className="text-sm text-muted-foreground">{entry.friction}</p>
          </div>
        )}

        {entry.notes && (
          <div>
            <h4 className="text-sm font-semibold mb-2">Notes</h4>
            <p className="text-sm text-muted-foreground">{entry.notes}</p>
          </div>
        )}

        {entry.metrics && Object.keys(entry.metrics).length > 0 && (
          <div>
            <h4 className="text-sm font-semibold mb-2">Metrics</h4>
            <div className="grid grid-cols-2 gap-2 text-sm">
              {Object.entries(entry.metrics).map(([key, value]) => (
                <div key={key} className="flex justify-between">
                  <span className="text-muted-foreground">{key}:</span>
                  <span className="font-medium">{value}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
