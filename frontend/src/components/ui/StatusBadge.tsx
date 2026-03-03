import { cn } from "~/lib/utils";

const statusColors: Record<string, string> = {
  DRAFT: "bg-gray-100 text-gray-600",
  PENDING: "bg-amber-100 text-amber-700",
  SENT: "bg-blue-100 text-blue-700",
  ACTIVE: "bg-green-100 text-green-700",
  CONFIRMED: "bg-green-100 text-green-700",
  ACCEPTED: "bg-green-100 text-green-700",
  APPROVED: "bg-green-100 text-green-700",
  PARTIAL: "bg-orange-100 text-orange-700",
  RECEIVED: "bg-teal-100 text-teal-700",
  FULFILLED: "bg-teal-100 text-teal-700",
  DELIVERED: "bg-teal-100 text-teal-700",
  COMPLETED: "bg-emerald-100 text-emerald-700",
  PAID: "bg-emerald-100 text-emerald-700",
  ISSUED: "bg-indigo-100 text-indigo-700",
  APPLIED: "bg-purple-100 text-purple-700",
  IN_PROGRESS: "bg-blue-100 text-blue-700",
  PLANNED: "bg-sky-100 text-sky-700",
  INSPECTED: "bg-cyan-100 text-cyan-700",
  OVERDUE: "bg-red-100 text-red-700",
  CANCELLED: "bg-red-100 text-red-600",
  REJECTED: "bg-red-100 text-red-600",
  EXPIRED: "bg-gray-200 text-gray-500",
  REVERSED: "bg-rose-100 text-rose-700",
};

interface StatusBadgeProps {
  status: string;
  className?: string;
}

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const colors = statusColors[status] || "bg-gray-100 text-gray-600";
  const label = status.replace(/_/g, " ");

  return (
    <span
      className={cn(
        "inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium whitespace-nowrap",
        colors,
        className
      )}
    >
      {label}
    </span>
  );
}
