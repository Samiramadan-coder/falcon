import { FileText } from "lucide-react";
import { getFormatter, getLocale, getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { cn } from "@/lib/utils";
import { formatMoney } from "@/lib/money";
import type { Invoice, Refund } from "@/types/account";
import { EVENT_TIME_ZONE } from "@/constants/events";
import { buttonVariants } from "@/components/ui/button";
import {
  AccountEmpty,
  AccountRow,
  Details,
} from "@/components/reusable/account-list";

// Fils refunded per booking reference, completed refunds only.
function refundedByReference(refunds: Refund[]) {
  const refunded = new Map<string, number>();
  for (const refund of refunds) {
    if (refund.status !== "completed") continue;
    const { reference } = refund.booking;
    refunded.set(
      reference,
      (refunded.get(reference) ?? 0) + refund.amount.amount,
    );
  }
  return refunded;
}

// The member's tax invoices, each with its PDF.
export default async function InvoiceList({
  invoices,
  refunds,
}: {
  invoices: Invoice[];
  refunds: Refund[];
}) {
  const [t, format, locale] = await Promise.all([
    getTranslations("Pages.Invoices"),
    getFormatter(),
    getLocale() as Promise<Locale>,
  ]);

  if (!invoices.length) {
    return (
      <AccountEmpty
        action={
          <Link
            href="/my-bookings"
            className={cn(
              buttonVariants(),
              "h-12 rounded-xl px-7 font-semibold",
            )}
          >
            {t("toBookings")}
          </Link>
        }
      >
        {t("empty")}
      </AccountEmpty>
    );
  }

  const refunded = refundedByReference(refunds);

  return (
    <ul className="flex flex-col gap-3">
      {invoices.map((invoice) => {
        // The API sends no invoice status and an invoice never changes once
        // issued: the only note is a refund of the invoiced booking.
        const refundedAmount =
          invoice.invoiced_for.type === "booking"
            ? (refunded.get(invoice.invoiced_for.reference) ?? 0)
            : 0;
        const note =
          refundedAmount > 0 ? (
            <span className="text-muted-foreground">
              {refundedAmount >= invoice.total.amount
                ? t("refunded")
                : t("partlyRefunded")}
            </span>
          ) : undefined;

        return (
          <AccountRow
            key={invoice.number}
            icon={<FileText />}
            // What was bought: the booking's first price line, e.g. the
            // aircraft and hours.
            title={invoice.lines[0]?.label[locale] ?? t("booking")}
            details={
              <Details
                parts={[
                  <span key="number" dir="ltr">
                    {invoice.number}
                  </span>,
                  format.dateTime(new Date(invoice.issued_at), {
                    dateStyle: "medium",
                    timeZone: EVENT_TIME_ZONE,
                  }),
                  <span key="reference" dir="ltr">
                    {invoice.invoiced_for.reference}
                  </span>,
                ]}
              />
            }
            amount={formatMoney(
              invoice.total.amount,
              invoice.total.currency,
              locale,
            )}
            note={note}
            action={
              <a
                href={`/api/invoices/${encodeURIComponent(invoice.number)}`}
                target="_blank"
                rel="noopener"
                aria-label={t("pdfLabel", { number: invoice.number })}
                className={cn(
                  buttonVariants({ variant: "outline" }),
                  "h-10 shrink-0 rounded-xl px-3.5 text-[13px] font-semibold text-primary",
                )}
              >
                {t("pdf")}
              </a>
            }
          />
        );
      })}
    </ul>
  );
}
