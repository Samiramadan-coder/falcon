"use client";

import Image from "next/image";
import { Plane } from "lucide-react";
import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils";
import type { Money } from "@/types/fleet";
import type { BookingPricing } from "@/lib/booking-pricing";
import SubmitBtn from "@/components/reusable/submit-btn";
import { useMoney } from "./use-money";

export const BOOKING_FORM_ID = "booking-details-form";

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
    <div className="flex items-baseline justify-between gap-4">
      <dt className={cn(strong ? "font-bold" : "text-foreground-2")}>
        {label}
      </dt>
      <dd
        className={cn(
          strong
            ? "font-big-shoulders text-[28px] font-extrabold text-primary"
            : "font-semibold",
        )}
      >
        {value}
      </dd>
    </div>
  );
}

// The sticky price card beside the form from 900px up. Its button submits
// the form by id, since it sits outside it.
export function BookingSummaryCard({
  name,
  image,
  hourlyPrice,
  hours,
  pricing,
  submitting,
}: {
  name: string;
  image?: string;
  hourlyPrice: Money;
  hours: number;
  pricing: BookingPricing;
  submitting: boolean;
}) {
  const t = useTranslations("Pages.Booking.summary");
  const money = useMoney();
  const price = (amount: number) => money(amount, pricing.currency);

  return (
    <aside className="hidden rounded-[26px] border border-border bg-card p-6 min-[900px]:sticky min-[900px]:top-26.25 min-[900px]:block">
      <div className="flex items-center gap-3.5 border-b border-border pb-5">
        <span className="relative flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-[14px] bg-foreground/5">
          {image ? (
            <Image
              src={image}
              alt=""
              fill
              sizes="56px"
              className="object-cover"
            />
          ) : (
            <Plane className="size-6 text-foreground-2/40" aria-hidden="true" />
          )}
        </span>
        <div className="min-w-0">
          <p className="truncate font-big-shoulders text-[24px] font-extrabold leading-tight">
            {name}
          </p>
          <p className="text-[13px] text-foreground-2">
            {t("perHour", { price: price(hourlyPrice.amount) })}
          </p>
        </div>
      </div>

      <dl className="flex flex-col gap-3 border-b border-border py-5 text-[15px]">
        <Row
          label={t("flight", { count: hours })}
          value={price(pricing.flight)}
        />
        {pricing.pilotFee > 0 && (
          <Row label={t("pilotFee")} value={price(pricing.pilotFee)} />
        )}
        {pricing.extras.map((extra) => (
          <Row key={extra.id} label={extra.name} value={price(extra.amount)} />
        ))}
      </dl>

      <dl className="flex flex-col gap-3 border-b border-border py-5 text-[15px]">
        <Row label={t("subtotal")} value={price(pricing.subtotal)} />
        <Row
          label={t("vat", { rate: pricing.vatPercent })}
          value={price(pricing.vat)}
        />
      </dl>

      <dl className="py-5 text-[15px]">
        <Row label={t("total")} value={price(pricing.total)} strong />
      </dl>

      <SubmitBtn
        form={BOOKING_FORM_ID}
        loading={submitting}
        label={t("continue")}
        className="h-13"
      />
    </aside>
  );
}

// Stands in for the card below 900px, pinned to the bottom.
export function BookingSummaryBar({
  pricing,
  submitting,
}: {
  pricing: BookingPricing;
  submitting: boolean;
}) {
  const t = useTranslations("Pages.Booking.summary");
  const money = useMoney();

  return (
    <div className="fixed inset-x-0 bottom-0 z-30 flex items-center justify-between gap-4 border-t border-border bg-card/95 px-5 py-3 backdrop-blur-md min-[900px]:hidden">
      <div>
        <p className="font-big-shoulders text-[24px] font-extrabold leading-none">
          {money(pricing.total, pricing.currency)}
        </p>
        <p className="mt-1 text-[12px] text-foreground-2/80">
          {t("vatIncluded", { rate: pricing.vatPercent })}
        </p>
      </div>
      <SubmitBtn
        form={BOOKING_FORM_ID}
        loading={submitting}
        label={t("continue")}
        className="h-11 w-auto px-6"
      />
    </div>
  );
}
