"use client";

import { useFormatter, useLocale } from "next-intl";
import { EVENT_TIME_ZONE } from "@/constants/events";

// Shared look of the /wallet cards.
export const cardClassName =
  "flex flex-col gap-5 rounded-[22px] border border-border bg-card p-5 sm:p-6";

export const cardTitleClassName = "text-[15px] font-semibold text-primary";

export const bigNumberClassName =
  "font-big-shoulders text-[64px] leading-none font-extrabold text-hz-sand md:text-[80px]";

// Rows on a darker panel inside a card, as in "How to Earn".
export const panelClassName =
  "flex flex-col divide-y divide-border overflow-hidden rounded-xl bg-background/60";

export const panelRowClassName =
  "flex items-center justify-between gap-4 px-4 py-3.5 text-[14px]";

// A filter or amount chip; add the active classes when picked.
export const chipClassName =
  "cursor-pointer rounded-full border border-border px-3.5 py-1.5 text-[13px] font-semibold text-foreground-2 transition-colors hover:border-primary/50";

// A two-way pill switch (Wallet / Points, Sent / Received).
export const tabsListClassName =
  "grid w-full grid-cols-2 gap-1 rounded-2xl border border-border bg-background/40 p-1 group-data-horizontal/tabs:h-auto";

export const tabsTriggerClassName =
  "cursor-pointer rounded-xl py-2.5 text-[14px] font-semibold text-foreground-2 data-active:bg-primary data-active:text-primary-foreground data-active:shadow-none";

// Latin digits in both languages, like the site's prices. A whole value
// shows bare ("9,370"); otherwise all `fraction` digits ("9,370.50", never
// "9,370.5"), as money always has two decimals.
export function useNumber() {
  const locale = useLocale();
  return (value: number, fraction = 0) =>
    new Intl.NumberFormat(locale, {
      numberingSystem: "latn",
      minimumFractionDigits: Number.isInteger(value) ? 0 : fraction,
      maximumFractionDigits: fraction,
    }).format(value);
}

export function useDate() {
  const format = useFormatter();
  // YYYY-MM-DD as that day; full timestamps on the club's clock.
  return (date: string) =>
    date.length === 10
      ? format.dateTime(new Date(`${date}T00:00:00`), { dateStyle: "medium" })
      : format.dateTime(new Date(date), {
          dateStyle: "medium",
          timeZone: EVENT_TIME_ZONE,
        });
}
