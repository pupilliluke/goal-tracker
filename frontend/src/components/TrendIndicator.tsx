import { ArrowUp, ArrowDown, ArrowRight } from "lucide-react";
import type { Trend } from "@/types";
import { cn } from "@/lib/utils";

interface TrendIndicatorProps {
  trend: Trend;
  size?: "sm" | "md" | "lg";
}

export function TrendIndicator({ trend, size = "md" }: TrendIndicatorProps) {
  const iconSize = {
    sm: 14,
    md: 18,
    lg: 24,
  };

  const colorClass = {
    up: "text-success",
    down: "text-danger",
    flat: "text-muted-foreground",
  };

  const Icon = trend === "up" ? ArrowUp : trend === "down" ? ArrowDown : ArrowRight;

  return (
    <span className={cn("inline-flex items-center", colorClass[trend])} title={`Trend: ${trend}`}>
      <Icon size={iconSize[size]} />
    </span>
  );
}
