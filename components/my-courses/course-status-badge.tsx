import { getTranslations } from "next-intl/server";
import { cn } from "@/lib/utils";
import { translateOr } from "@/lib/translate-or";
import { Badge } from "@/components/ui/badge";

// Application statuses (pending_payment, submitted, approved, rejected),
// enrollment statuses (pending_payment, active, completed, cancelled) and
// installment statuses (paid, due, overdue, and transfer_pending while a
// bank transfer waits for Finance).
const statusClassName: Record<string, string> = {
  approved: "bg-emerald-500/12 text-emerald-400",
  active: "bg-emerald-500/12 text-emerald-400",
  completed: "bg-sky-500/12 text-sky-400",
  paid: "bg-emerald-500/12 text-emerald-400",
  submitted: "bg-sky-500/12 text-sky-400",
  pending_payment: "bg-primary/12 text-primary",
  due: "bg-primary/12 text-primary",
  // Not an API status: an unpaid installment whose date is still ahead.
  upcoming: "bg-foreground/10 text-foreground-2",
  overdue: "bg-destructive/12 text-destructive",
  // Not an API status: a bank transfer sent, waiting for confirmation.
  transfer_pending: "bg-sky-500/12 text-sky-400",
  rejected: "bg-destructive/12 text-destructive",
  cancelled: "bg-destructive/12 text-destructive",
};

export default async function CourseStatusBadge({
  status,
  className,
}: {
  status: string;
  className?: string;
}) {
  const t = await getTranslations("Pages.MyCourses.statuses");

  return (
    <Badge
      className={cn(
        "h-6 px-2.5 text-[12px]",
        statusClassName[status] ?? "bg-foreground/10 text-foreground-2",
        className,
      )}
    >
      {/* Falls back to the API's raw value for statuses not translated yet. */}
      {translateOr(t, status, status)}
    </Badge>
  );
}
