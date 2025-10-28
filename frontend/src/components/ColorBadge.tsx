import { Badge } from "@/components/ui/Badge";
import type { ColorStatus } from "@/types";

interface ColorBadgeProps {
  color: ColorStatus;
  size?: "sm" | "md" | "lg";
}

export function ColorBadge({ color, size = "md" }: ColorBadgeProps) {
  const variant = color === "green" ? "success" : color === "yellow" ? "warning" : "danger";
  const label = color.charAt(0).toUpperCase() + color.slice(1);

  const sizeClasses = {
    sm: "text-xs px-2 py-0.5",
    md: "text-sm px-3 py-1",
    lg: "text-base px-4 py-1.5",
  };

  return (
    <Badge variant={variant} className={sizeClasses[size]}>
      {label}
    </Badge>
  );
}
