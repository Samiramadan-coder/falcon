import { getFormatter, getLocale, getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { formatDate } from "@/lib/time";
import { cn } from "@/lib/utils";
import { formatMoney } from "@/lib/money";
import { businessRoutes } from "@/constants/business";
import { Badge } from "@/components/ui/badge";
import { AccountRow, Details } from "@/components/reusable/account-list";
import type { CorporateQuote } from "@/types/corporate";

// The customer's quotes; a row opens the quote to print it or order from it.
export default async function QuoteList({
  quotes,
}: {
  quotes: CorporateQuote[];
}) {
  const [t, format, locale] = await Promise.all([
    getTranslations("Pages.ForBusiness"),
    getFormatter(),
    getLocale(),
  ]);

  return (
    <ul className="flex flex-col gap-3">
      {quotes.map((quote) => {
        const date = formatDate(format, quote.valid_until, {
          dateStyle: "medium",
        });

        return (
          <AccountRow
            key={quote.number}
            className="relative transition-colors hover:border-primary/50 has-focus-visible:border-primary"
            title={
              // The whole row is the link.
              <Link
                href={businessRoutes.quote(quote.number)}
                className="outline-none after:absolute after:inset-0"
              >
                <bdi dir="ltr">{quote.number}</bdi>
              </Link>
            }
            details={
              <Details
                parts={[
                  // An English name must not reorder the Arabic line.
                  <bdi key="company">{quote.company_name}</bdi>,
                  t("orders.vouchers", { count: quote.price.voucher_count }),
                  quote.expired
                    ? t("quotes.endedOn", { date })
                    : t("quote.validUntil", { date }),
                ]}
              />
            }
            amount={formatMoney(
              quote.price.total.amount,
              quote.price.total.currency,
              locale,
            )}
            note={
              <Badge
                className={cn(
                  "h-6 px-2.5 text-[13px]",
                  quote.expired
                    ? "bg-foreground/10 text-foreground-2"
                    : "bg-emerald-500/12 text-emerald-400",
                )}
              >
                {t(quote.expired ? "quotes.expired" : "quotes.valid")}
              </Badge>
            }
          />
        );
      })}
    </ul>
  );
}
