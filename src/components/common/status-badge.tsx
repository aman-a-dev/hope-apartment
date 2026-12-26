import { Badge } from "@/components/ui/badge";
import { humanizeEnum } from "@/lib/utils";
import { cn } from "@/lib/utils";

const STATUS_STYLES: Record<string, string> = {
  ACTIVE: "bg-emerald-500/10 text-emerald-700 ring-emerald-500/30 dark:text-emerald-400",
  VERIFIED: "bg-emerald-500/10 text-emerald-700 ring-emerald-500/30 dark:text-emerald-400",
  PAID: "bg-emerald-500/10 text-emerald-700 ring-emerald-500/30 dark:text-emerald-400",
  SENT: "bg-emerald-500/10 text-emerald-700 ring-emerald-500/30 dark:text-emerald-400",
  ADMIN: "bg-primary/15 text-primary ring-primary/30",
  COMPLETED: "bg-sky-500/10 text-sky-700 ring-sky-500/30 dark:text-sky-400",
  PENDING_PAYMENT: "bg-amber-500/10 text-amber-700 ring-amber-500/30 dark:text-amber-400",
  PENDING: "bg-amber-500/10 text-amber-700 ring-amber-500/30 dark:text-amber-400",
  PARTIALLY_PAID: "bg-amber-500/10 text-amber-700 ring-amber-500/30 dark:text-amber-400",
  PAST_DUE: "bg-orange-500/10 text-orange-700 ring-orange-500/30 dark:text-orange-400",
  OVERDUE: "bg-red-500/10 text-red-700 ring-red-500/30 dark:text-red-400",
  FAILED: "bg-red-500/10 text-red-700 ring-red-500/30 dark:text-red-400",
  CANCELLED: "bg-red-500/10 text-red-700 ring-red-500/30 dark:text-red-400",
  EXPIRED: "bg-muted text-muted-foreground ring-border",
  PAUSED: "bg-muted text-muted-foreground ring-border",
  USER: "bg-muted text-muted-foreground ring-border",
};

export function StatusBadge({
  value,
  className,
}: {
  value: string;
  className?: string;
}) {
  return (
    <Badge
      variant="outline"
      className={cn("ring-1", STATUS_STYLES[value] ?? "", className)}
    >
      {humanizeEnum(value)}
    </Badge>
  );
}
