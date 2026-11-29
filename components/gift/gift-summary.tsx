"use client";

import { ArrowLeft } from "lucide-react";
import { useFormatter, useTranslations } from "next-intl";
import { cn, formatAmount } from "@/lib/utils";
import { getScenicFlight } from "@/constants/flights";
import { getGiftPricing } from "@/lib/gift-pricing";
import type { GiftValues } from "@/lib/validations/gift";
import { FieldError } from "@/components/ui/field";
import SubmitBtn from "@/components/reusable/submit-btn";
import { useBusinessSettings } from "@/components/reusable/business-settings-provider";
import { vatRate } from "@/lib/business-settings-shared";

function Row({
  label,
  value,
  strong = false,
}: {
  label: string;
  value: string;
  strong?: boolean;
}) {
  return (
    <div className="flex items-center justify-between gap-4">
      <dt className={cn(strong ? "font-bold" : "text-foreground-2")}>
        {label}
      </dt>
      <dd
        className={cn(
          strong
            ? "font-big-shoulders text-[26px] font-extrabold"
            : "font-bold",
        )}
      >
        {value}
      </dd>
    </div>
  );
}

// The payment step: what is being bought and the total to pay.
// TODO: add the payment method picker once payments are wired up.
export default function GiftSummary({
  values,
  paying,
  error,
  onBack,
  onPay,
}: {
  values: GiftValues;
  paying: boolean;
  error?: string;
  onBack: () => void;
  onPay: () => void;
}) {
  const t = useTranslations();
  const format = useFormatter();
  const settings = useBusinessSettings();
  const pricing = getGiftPricing(values, vatRate(settings));
  // Whole dirhams show without decimals, VAT keeps its fils.
  const price = (amount: number) =>
    t("Pages.GiftAFlight.price", {
      amount: formatAmount(amount, Number.isInteger(amount) ? 0 : 2),
    });

  const description =
    values.type === "value"
      ? t("Pages.GiftAFlight.summary.valueVoucher", {
          amount: formatAmount(values.amountAed),
        })
      : `${t(`ScenicFlights.${getScenicFlight(values.flightKey).key}.name`)} · ${t(
          "Pages.GiftAFlight.seats",
          { count: values.seats },
        )}`;

  return (
    <form
      className="flex min-w-0 flex-col gap-6"
      onSubmit={(event) => {
        event.preventDefault();
        onPay();
      }}
    >
      <button
        type="button"
        onClick={onBack}
        className="inline-flex w-fit cursor-pointer items-center gap-2 text-[15px] font-semibold text-primary hover:underline"
      >
        <ArrowLeft className="size-4 rtl:rotate-180" aria-hidden="true" />
        {t("Pages.GiftAFlight.summary.back")}
      </button>

      <section
        aria-labelledby="gift-summary"
        className="flex flex-col gap-5 rounded-[28px] border border-border bg-card p-6 md:p-8"
      >
        <h2 id="gift-summary" className="text-[22px] font-bold">
          {t("Pages.GiftAFlight.summary.title")}
        </h2>
        <p className="text-[15px] text-foreground-2">
          {description} ·{" "}
          {t("Pages.GiftAFlight.summary.for", { name: values.recipientName })}
        </p>

        <dl className="flex flex-col gap-3 text-[15px]">
          {values.type === "experience" ? (
            <>
              <Row
                label={t("Pages.GiftAFlight.summary.seatLine", {
                  seats: t("Pages.GiftAFlight.seats", { count: values.seats }),
                  price: price(pricing.unitAed),
                })}
                value={price(pricing.subtotal)}
              />
              <Row
                label={t("Pages.GiftAFlight.summary.vat", {
                  rate: settings.tax.vat_rate_percent,
                })}
                value={price(pricing.vat)}
              />
            </>
          ) : (
            <Row
              label={t("Pages.GiftAFlight.summary.valueNoVat")}
              value={price(pricing.subtotal)}
            />
          )}
          <div className="border-t border-border pt-3">
            <Row
              strong
              label={t("Pages.GiftAFlight.summary.total")}
              value={price(pricing.total)}
            />
          </div>
        </dl>

        <p className="text-[14px] text-foreground-2/80">
          {values.deliveryMode === "date"
            ? t("Pages.GiftAFlight.summary.deliveredOn", {
                date: format.dateTime(
                  new Date(`${values.deliverOn}T00:00:00`),
                  {
                    dateStyle: "medium",
                  },
                ),
              })
            : t("Pages.GiftAFlight.summary.sentNow")}
        </p>
      </section>

      <FieldError className="text-[15px]" errors={[{ message: error }]} />

      <SubmitBtn
        loading={paying}
        label={t("Pages.GiftAFlight.summary.pay", {
          amount: price(pricing.total),
        })}
        loadingLabel={t("Pages.GiftAFlight.summary.processing")}
        className="h-14 px-8 text-[16px] hover:brightness-110 sm:w-fit"
      />
    </form>
  );
}
