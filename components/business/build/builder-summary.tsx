"use client";

import { useTranslations } from "next-intl";
import type { PriceState } from "@/hooks/use-corporate-price";
import { useMoney } from "@/components/booking/use-money";
import { Button } from "@/components/ui/button";
import CorporateTotals from "@/components/business/corporate-totals";

// The package's price beside the builder, and the way on to checkout once it
// reaches the minimum order.
export default function BuilderSummary({
  empty,
  minimum,
  state,
  onRetry,
  onContinue,
}: {
  // Nothing picked yet.
  empty: boolean;
  minimum: number;
  state: PriceState;
  onRetry: () => void;
  onContinue: () => void;
}) {
  const t = useTranslations("Pages.ForBusiness.build");
  const money = useMoney();
  const price = state.status === "ready" ? state.price : null;

  return (
    <aside
      aria-labelledby="build-summary"
      className="min-w-0 rounded-[28px] border border-border bg-card lg:sticky lg:top-24 lg:max-h-[calc(100dvh-7rem)] lg:overflow-y-auto lg:[scrollbar-width:thin]"
    >
      <div className="flex flex-col gap-5 p-6">
        <h2
          id="build-summary"
          className="font-big-shoulders text-[28px] font-extrabold leading-none rtl:leading-[1.25]"
        >
          {t("summary.title")}
        </h2>

        {empty ? (
          <p className="text-[15px] text-foreground-2">
            {t("summary.empty", { count: minimum })}
          </p>
        ) : state.status === "error" ? (
          <div className="flex flex-col items-start gap-3">
            <p role="alert" className="text-[15px] text-destructive">
              {state.message}
            </p>
            <Button
              type="button"
              variant="outline"
              onClick={onRetry}
              className="h-10 rounded-full px-5"
            >
              {t("summary.retry")}
            </Button>
          </div>
        ) : !price ? (
          <div
            aria-busy="true"
            aria-label={t("summary.loading")}
            className="h-56 animate-pulse rounded-[14px] bg-foreground/5"
          />
        ) : (
          <>
            <CorporateTotals price={price} showNotes />
            {price.next_tier && (
              <TierProgress
                count={price.counted_quantity}
                target={price.next_tier.min_quantity}
                label={t("summary.tierProgress", {
                  count: price.counted_quantity,
                  target: price.next_tier.min_quantity,
                })}
              />
            )}
          </>
        )}

        <Button
          type="button"
          disabled={!price?.minimum.met}
          onClick={onContinue}
          className="h-12 rounded-full px-6 text-[16px] font-bold"
        >
          {t("continue")}
        </Button>
        {price && (
          <p className="text-[13px] text-foreground-2/80">
            {t("continueHint", {
              total: money(price.total.amount, price.total.currency),
            })}
          </p>
        )}
      </div>
    </aside>
  );
}

function TierProgress({
  count,
  target,
  label,
}: {
  count: number;
  target: number;
  label: string;
}) {
  const percent = Math.min(100, Math.round((count / target) * 100));

  return (
    <div className="flex flex-col gap-2">
      <div
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={target}
        aria-valuenow={Math.min(count, target)}
        aria-label={label}
        className="h-2 overflow-hidden rounded-full bg-foreground/10"
      >
        <div
          className="h-full rounded-full bg-primary transition-[width]"
          style={{ width: `${percent}%` }}
        />
      </div>
      <p className="text-[13px] text-foreground-2">{label}</p>
    </div>
  );
}
