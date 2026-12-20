import { getTranslations } from "next-intl/server";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";

const statusClassName: Record<string, string> = {
  confirmed: "bg-emerald-500/12 text-emerald-400",
  pending: "bg-primary/12 text-primary",
  completed: "bg-sky-500/12 text-sky-400",
  cancelled: "bg-destructive/12 text-destructive",
  pending_payment: "bg-primary/12 text-primary",
  checked_in: "bg-emerald-500/12 text-emerald-400",
  no_show: "bg-destructive/12 text-destructive",
};

export default async function BookingStatusBadge({
  status,
  className,
}: {
  status: string;
  className?: string;
}) {
  const t = await getTranslations("Pages.MyBookings.statuses");
  const key = status as Parameters<typeof t>[0];

  return (
    <Badge
      className={cn(
        "h-6 px-2.5 text-[13px]",
        statusClassName[status] ?? "bg-foreground/10 text-foreground-2",
        className,
      )}
    >
      {/* Falls back to the API's raw value for statuses not translated yet. */}
      {t.has(key) ? t(key) : status}
    </Badge>
  );
}
