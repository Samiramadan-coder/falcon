"use client";

import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { businessRoutes } from "@/constants/business";
import type { PriceState } from "@/hooks/use-corporate-price";
import { Button } from "@/components/ui/button";
import CorporateTotals from "@/components/business/corporate-totals";
import type { CorporatePrice } from "@/types/corporate";

// The order beside the checkout form. With a quote its prices are fixed; a
// live order can still be changed, or turned into a quote.
export default function CheckoutSummary({
  quoteNumber,
  price,
  priceState,
  onRetry,
  onLeave,
  onQuote,
  quoting,
  quoteDisabled,
}: {
  quoteNumber: string | null;
  // Null while it loads, or for a quote this browser does not have.
  price: CorporatePrice | null;
  priceState: PriceState;
  onRetry: () => void;
  // Before going back to the builder.
  onLeave: () => void;
  onQuote: () => void;
  quoting: boolean;
  quoteDisabled: boolean;
}) {
  const t = useTranslations("Pages.ForBusiness.checkout");

  return (
    <aside
      aria-label={t("summary.title")}
      className="flex min-w-0 flex-col gap-4 lg:sticky lg:top-24"
    >
      <div className="flex flex-col gap-5 rounded-[28px] border border-border bg-card p-6 md:p-8">
        <div className="flex items-start justify-between gap-3">
          <h2 className="font-big-shoulders text-[28px] font-extrabold leading-none rtl:leading-[1.25]">
            {t("summary.title")}
          </h2>
          {quoteNumber && (
            <span
              dir="ltr"
              className="rounded-full border border-primary/60 px-3 py-1 text-[13px] font-bold text-primary"
            >
              {quoteNumber}
            </span>
          )}
        </div>

        {price ? (
          <CorporateTotals price={price} showNotes={!quoteNumber} />
        ) : quoteNumber ? (
          <p className="text-[15px] text-foreground-2">
            {t("summary.quotePrices")}
          </p>
        ) : priceState.status === "error" ? (
          <div role="alert" className="flex flex-col items-start gap-3">
            <p className="text-[15px]">{priceState.message}</p>
            <Button
              type="button"
              variant="outline"
              onClick={onRetry}
              className="cursor-pointer rounded-full"
            >
              {t("summary.retry")}
            </Button>
          </div>
        ) : (
          <div
            aria-busy="true"
            aria-label={t("summary.loading")}
            className="flex flex-col gap-3"
          >
            {[0, 1, 2, 3].map((row) => (
              <div
                key={row}
                className="h-6 animate-pulse rounded-md bg-foreground/10"
              />
            ))}
          </div>
        )}

        {!quoteNumber && (
          <>
            <Link
              href={businessRoutes.build}
              onClick={onLeave}
              className="w-fit text-[15px] font-bold text-primary hover:underline"
            >
              {t("summary.change")}
            </Link>
            <Button
              type="button"
              variant="outline"
              disabled={quoteDisabled || quoting}
              onClick={onQuote}
              className="h-12 w-full cursor-pointer rounded-full border-foreground/40 bg-transparent px-6 text-[15px] font-bold"
            >
              {quoting ? t("submit.quoting") : t("submit.quote")}
            </Button>
          </>
        )}
      </div>
    </aside>
  );
}
