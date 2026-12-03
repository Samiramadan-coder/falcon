import { FileText } from "lucide-react";
import { getFormatter, getLocale, getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { cn } from "@/lib/utils";
import { formatMoney } from "@/lib/money";
import type { Invoice } from "@/types/account";
import { EVENT_TIME_ZONE } from "@/constants/events";
import { buttonVariants } from "@/components/ui/button";
import {
  AccountEmpty,
  AccountRow,
  Details,
} from "@/components/reusable/account-list";

// The member's tax invoices, each with its PDF.
export default async function InvoiceList({
  invoices,
}: {
  invoices: Invoice[];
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

  return (
    <ul className="flex flex-col gap-3">
      {invoices.map((invoice) => (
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
          // Issued only once the booking is paid in full.
          note={<span className="text-emerald-400">{t("paid")}</span>}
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
      ))}
    </ul>
  );
}
