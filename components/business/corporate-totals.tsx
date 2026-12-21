"use client";

import { useLocale, useTranslations } from "next-intl";
import { Info } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Locale } from "@/i18n/routing";
import { useMoney } from "@/components/booking/use-money";
import type { CorporatePrice } from "@/types/corporate";

function Row({
  label,
  detail,
  value,
  strong = false,
  muted = false,
}: {
  label: string;
  detail?: string;
  value: string;
  strong?: boolean;
  muted?: boolean;
}) {
  return (
    <div className="flex items-baseline justify-between gap-4 py-3">
      <dt className={cn("min-w-0", strong ? "font-bold" : "text-foreground-2")}>
        {label}
        {detail && (
          <span className="block text-[13px] text-foreground-2/80">
            {detail}
          </span>
        )}
      </dt>
      <dd
        className={cn(
          "shrink-0 whitespace-nowrap tabular-nums",
          strong
            ? "font-big-shoulders text-[34px] font-extrabold leading-none rtl:leading-[1.25]"
            : "font-bold",
          muted && "text-primary",
        )}
      >
        {value}
      </dd>
    </div>
  );
}

// The price lines of a quote, an order or the live checkout summary. It only
// shows what the API sent (POST /corporate/price): nothing is added up here,
// so the totals match the API to the fil.
export default function CorporateTotals({
  price,
  showNotes = false,
  className,
}: {
  price: CorporatePrice;
  // Next-tier, minimum and approval hints: for the live summary, not for a
  // finished quote or order.
  showNotes?: boolean;
  className?: string;
}) {
  const t = useTranslations("Pages.ForBusiness.totals");
  const locale = useLocale() as Locale;
  const money = useMoney();
  const fmt = (value: { amount: number; currency: string }) =>
    money(value.amount, value.currency);

  return (
    <div className={cn("flex flex-col gap-4", className)}>
      <dl className="flex flex-col divide-y divide-border border-t border-border text-[15px]">
        {price.lines.map((line) => (
          <Row
            key={line.product}
            label={line.name[locale]}
            detail={t("lineDetail", {
              quantity: line.quantity,
              price: fmt(line.unit_price),
            })}
            value={fmt(line.amount)}
          />
        ))}

        <Row label={t("subtotal")} value={fmt(price.subtotal)} />

        {price.discount.amount > 0 && (
          <Row
            muted
            label={t("discount", { percent: price.discount_percent })}
            value={`−${fmt(price.discount)}`}
          />
        )}

        {price.fees.map((fee) => (
          <Row
            key={fee.key}
            label={fee.label[locale]}
            detail={
              fee.quantity > 1
                ? t("lineDetail", {
                    quantity: fee.quantity,
                    price: fmt(fee.unit_price),
                  })
                : undefined
            }
            value={fmt(fee.amount)}
          />
        ))}

        <Row
          label={t("vat", { rate: price.vat_rate_percent })}
          value={fmt(price.vat)}
        />

        <Row strong label={t("total")} value={fmt(price.total)} />
      </dl>

      <p className="text-[14px] text-foreground-2/80">
        {t("summary", {
          count: price.voucher_count,
          months: price.validity_months,
        })}
      </p>

      {showNotes && (
        <div className="flex flex-col gap-2">
          {!price.minimum.met && (
            <Note tone="warning">
              {/* Wallet credit does not count toward the minimum. */}
              {t(
                price.lines.some((line) => line.kind === "wallet_credit")
                  ? "minimumWithCredit"
                  : "minimum",
                {
                  minimum: price.minimum.quantity,
                  missing: price.minimum.missing,
                },
              )}
            </Note>
          )}
          {price.next_tier && (
            <Note>
              {t("nextTier", {
                count: price.next_tier.missing,
                percent: price.next_tier.percent,
              })}
            </Note>
          )}
          {price.requires_approval && <Note>{t("approval")}</Note>}
        </div>
      )}
    </div>
  );
}

function Note({
  children,
  tone,
}: {
  children: React.ReactNode;
  tone?: "warning";
}) {
  return (
    <p
      role="status"
      className={cn(
        "flex items-start gap-2 rounded-[14px] border px-3.5 py-3 text-[14px]",
        tone === "warning"
          ? "border-destructive/50 bg-destructive/10"
          : "border-border bg-foreground/5",
      )}
    >
      <Info
        className={cn(
          "mt-0.5 size-4 shrink-0",
          tone === "warning" ? "text-destructive" : "text-primary",
        )}
        aria-hidden="true"
      />
      <span>{children}</span>
    </p>
  );
}
