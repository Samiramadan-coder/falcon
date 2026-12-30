import { getTranslations } from "next-intl/server";
import { translateOr } from "@/lib/translate-or";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";

// Ticket statuses (pending, active, cancelled), registration statuses
// (pending_payment, confirmed, cancelled) and checked_in for a scanned
// ticket.
const statusClassName: Record<string, string> = {
  active: "bg-emerald-500/12 text-emerald-400",
  confirmed: "bg-emerald-500/12 text-emerald-400",
  checked_in: "bg-sky-500/12 text-sky-400",
  pending: "bg-primary/12 text-primary",
  pending_payment: "bg-primary/12 text-primary",
  cancelled: "bg-destructive/12 text-destructive",
};

export default async function TicketStatusBadge({
  status,
  className,
}: {
  status: string;
  className?: string;
}) {
  const t = await getTranslations("Pages.Tickets.statuses");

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
