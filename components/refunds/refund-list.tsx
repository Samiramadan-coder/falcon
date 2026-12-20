import { RotateCcw } from "lucide-react";
import { getFormatter, getLocale, getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import { formatMoney } from "@/lib/money";
import type { Refund } from "@/types/account";
import { EVENT_TIME_ZONE } from "@/constants/events";
import { Badge } from "@/components/ui/badge";
import {
  AccountEmpty,
  AccountRow,
  Details,
} from "@/components/reusable/account-list";

const statusClassName: Record<string, string> = {
  pending: "bg-primary/12 text-primary",
  card_refund_pending: "bg-sky-500/12 text-sky-400",
  completed: "bg-emerald-500/12 text-emerald-400",
  rejected: "bg-destructive/12 text-destructive",
};

// The member's refunds, newest first.
export default async function RefundList({ refunds }: { refunds: Refund[] }) {
  const [t, format, locale] = await Promise.all([
    getTranslations("Pages.Refunds"),
    getFormatter(),
    getLocale(),
  ]);

  if (!refunds.length) return <AccountEmpty>{t("empty")}</AccountEmpty>;

  // The API's raw value for anything not translated yet.
  const label = (group: "statuses" | "destinations", value: string) => {
    const key = `${group}.${value}` as Parameters<typeof t>[0];
    return t.has(key) ? t(key) : value;
  };
  const date = (iso: string) =>
    format.dateTime(new Date(iso), {
      dateStyle: "medium",
      timeZone: EVENT_TIME_ZONE,
    });
  const money = (amount: number, currency: string) =>
    formatMoney(amount, currency, locale);

  return (
    <ul className="flex flex-col gap-3">
      {refunds.map((refund) => (
        <AccountRow
          key={refund.id}
          icon={<RotateCcw />}
          title={
            <>
              {t("booking")}{" "}
              <Link
                href={`/my-bookings/${encodeURIComponent(refund.booking.reference)}`}
                dir="ltr"
                className="text-primary underline-offset-4 hover:underline"
              >
                {refund.booking.reference}
              </Link>
            </>
          }
          details={
            <Details
              parts={[
                t("requestedOn", { date: date(refund.created_at) }),
                t("to", {
                  destination: label("destinations", refund.destination),
                }),
              ]}
            />
          }
          amount={money(refund.amount.amount, refund.amount.currency)}
          note={
            <Badge
              className={cn(
                "h-6 px-2.5 text-[12px]",
                statusClassName[refund.status] ?? "bg-foreground/10 text-foreground-2",
              )}
            >
              {label("statuses", refund.status)}
            </Badge>
          }
        >
          {(refund.fee.amount > 0 ||
            refund.decided_at ||
            refund.reason ||
            refund.decision_reason) && (
            <dl className="flex flex-col gap-1.5 border-t border-border pt-3 text-[13px] sm:ps-13.5">
              {refund.fee.amount > 0 && (
                <Line
                  label={t("fee")}
                  value={
                    <span dir="ltr">
                      {money(refund.fee.amount, refund.fee.currency)}
                    </span>
                  }
                />
              )}
              {refund.decided_at && (
                <Line label={t("decidedOn")} value={date(refund.decided_at)} />
              )}
              {refund.reason && (
                <Line label={t("reason")} value={refund.reason} />
              )}
              {refund.decision_reason && (
                <Line label={t("decision")} value={refund.decision_reason} />
              )}
            </dl>
          )}
        </AccountRow>
      ))}
    </ul>
  );
}

function Line({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex gap-2">
      <dt className="shrink-0 text-foreground-2">{label}:</dt>
      <dd className="min-w-0 wrap-break-word">{value}</dd>
    </div>
  );
}
