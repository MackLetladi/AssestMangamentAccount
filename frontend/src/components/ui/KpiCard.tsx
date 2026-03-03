import { cn } from "~/lib/utils";

interface KpiCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: React.ReactNode;
  trend?: "up" | "down" | "neutral";
  trendValue?: string;
  color?: "green" | "blue" | "orange" | "red" | "purple" | "teal";
}

const colorMap = {
  green: "bg-emerald-50 text-emerald-600",
  blue: "bg-blue-50 text-blue-600",
  orange: "bg-amber-50 text-amber-600",
  red: "bg-red-50 text-red-600",
  purple: "bg-purple-50 text-purple-600",
  teal: "bg-teal-50 text-teal-600",
};

export function KpiCard({
  title,
  value,
  subtitle,
  icon,
  color = "green",
}: KpiCardProps) {
  return (
    <div className="bg-white rounded-lg border border-[var(--color-border)] p-4 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0 flex-1">
          <p className="text-xs font-medium text-[var(--color-text-secondary)] truncate">{title}</p>
          <p className="mt-1.5 text-xl font-bold text-[var(--color-text-primary)] truncate">{value}</p>
          {subtitle && (
            <p className="mt-1 text-[11px] text-[var(--color-text-muted)] truncate">{subtitle}</p>
          )}
        </div>
        <div className={cn("p-2 rounded-lg shrink-0", colorMap[color])}>
          {icon}
        </div>
      </div>
    </div>
  );
}
