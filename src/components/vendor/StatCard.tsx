import { type Icon } from "@phosphor-icons/react";
import { cn } from "@/lib/utils";

interface StatCardProps {
  title: string;
  value: string | number;
  sub?: string;
  icon: Icon;
  trend?: {
    value: string;
    positive: boolean;
  };
  className?: string;
}

export default function StatCard({
  title,
  value,
  sub,
  icon: Icon,
  trend,
  className,
}: StatCardProps) {
  return (
    <div className={cn("border border-border bg-card p-5", className)}>
      <div className="flex items-start justify-between">
        <div className="flex-1 min-w-0">
          <p className="text-xs text-muted-foreground uppercase tracking-wide font-medium">
            {title}
          </p>
          <p className="text-2xl font-bold mt-1 tracking-tight">{value}</p>
          {sub && <p className="text-xs text-muted-foreground mt-0.5">{sub}</p>}
          {trend && (
            <p
              className={cn(
                "text-xs font-medium mt-1",
                trend.positive ? "text-emerald-600" : "text-red-500",
              )}
            >
              {trend.positive ? "↑" : "↓"} {trend.value}
            </p>
          )}
        </div>
        <div className="w-10 h-10 bg-primary/10 flex items-center justify-center shrink-0 ml-4">
          <Icon className="w-5 h-5 text-primary" weight="duotone" />
        </div>
      </div>
    </div>
  );
}
