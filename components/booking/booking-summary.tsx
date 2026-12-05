"use client";

import Image from "next/image";
import { Plane } from "lucide-react";
import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils";
import SubmitBtn from "@/components/reusable/submit-btn";
import type { BookingAircraft } from "./booking-form";
import { useMoney } from "./use-money";

export const BOOKING_FORM_ID = "booking-details-form";

// The price as the summary shows it, in minor units: the browser's sum on
// the details step, the server's quote on the review step.
export type SummaryTotals = {
  currency: string;
  lines: { key: string; label: string; amount: number }[];
  discount: number;
  subtotal: number;
  vatPercent: number;
  vat: number;
  total: number;
};

// What the summary button does: submit the details form by id (the card
// sits outside it), or run onClick on later steps.
export type SummaryAction = {
  label: string;
  loading?: boolean;
  disabled?: boolean;
  onClick?: () => void;
};

function ActionButton({
  action,
  className,
}: {
  action: SummaryAction;
  className: string;
}) {
  return (
    <SubmitBtn
      type={action.onClick ? "button" : "submit"}
      form={action.onClick ? undefined : BOOKING_FORM_ID}
      onClick={action.onClick}
      loading={action.loading}
      disabled={action.disabled}
      label={action.label}
      className={className}
    />
  );
}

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

// The sticky price card beside the content from 900px up. While `pending`
// (e.g. the quote is loading) the figures are dimmed.
export function BookingSummaryCard({
  aircraft,
  totals,
  action,
  pending = false,
}: {
  aircraft: BookingAircraft;
  totals: SummaryTotals;
  action: SummaryAction;
  pending?: boolean;
}) {
  const t = useTranslations("Pages.Booking.summary");
  const money = useMoney();
  const price = (amount: number) => money(amount, totals.currency);
  const { image, trial, hourlyPrice } = aircraft;
  // A trial flight is sold by the seat on its route.
  const name = trial ? trial.name : aircraft.name;
  const rate = trial
    ? t("perSeat", {
        price: money(trial.seatPrice.amount, trial.seatPrice.currency),
      })
    : t("perHour", {
        price: money(hourlyPrice.amount, hourlyPrice.currency),
      });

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
          <p className="text-[13px] text-foreground-2">{rate}</p>
        </div>
      </div>

      <div
        aria-busy={pending || undefined}
        className={cn("transition-opacity", pending && "opacity-50")}
      >
        <dl className="flex flex-col gap-3 border-b border-border py-5 text-[15px]">
          {totals.lines.map((line) => (
            <Row key={line.key} label={line.label} value={price(line.amount)} />
          ))}
        </dl>

        <dl className="flex flex-col gap-3 border-b border-border py-5 text-[15px]">
          {totals.discount > 0 && (
            <Row label={t("discount")} value={`−${price(totals.discount)}`} />
          )}
          <Row label={t("subtotal")} value={price(totals.subtotal)} />
          <Row
            label={t("vat", { rate: totals.vatPercent })}
            value={price(totals.vat)}
          />
        </dl>

        <dl className="py-5 text-[15px]">
          <Row label={t("total")} value={price(totals.total)} strong />
        </dl>
      </div>

      <ActionButton action={action} className="h-13" />
    </aside>
  );
}

// Stands in for the card below 900px, pinned to the bottom.
export function BookingSummaryBar({
  totals,
  action,
  pending = false,
}: {
  totals: SummaryTotals;
  action: SummaryAction;
  pending?: boolean;
}) {
  const t = useTranslations("Pages.Booking.summary");
  const money = useMoney();

  return (
    <div className="fixed inset-x-0 bottom-0 z-30 flex items-center justify-between gap-4 border-t border-border bg-card/95 px-5 py-3 backdrop-blur-md min-[900px]:hidden">
      <div className={cn("transition-opacity", pending && "opacity-50")}>
        <p className="font-big-shoulders text-[24px] font-extrabold leading-none">
          {money(totals.total, totals.currency)}
        </p>
        <p className="mt-1 text-[12px] text-foreground-2/80">
          {t("vatIncluded", { rate: totals.vatPercent })}
        </p>
      </div>
      <ActionButton action={action} className="h-11 w-auto px-6" />
    </div>
  );
}
