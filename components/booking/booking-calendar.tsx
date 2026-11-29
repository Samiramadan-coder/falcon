"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useFormatter, useTranslations } from "next-intl";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { useBusinessSettings } from "@/components/reusable/business-settings-provider";
import { closedWeekdays } from "@/lib/business-settings-shared";

const pad = (value: number) => String(value).padStart(2, "0");
const isoDate = (year: number, month: number, day: number) =>
  `${year}-${pad(month + 1)}-${pad(day)}`;

// YYYY-MM-DD plus a number of days, on the local calendar.
function addDays(date: string, days: number) {
  const [year, month, day] = date.split("-").map(Number);
  const next = new Date(year, month - 1, day + days);
  return isoDate(next.getFullYear(), next.getMonth(), next.getDate());
}

// 2023-01-01 was a Sunday, so weekday n falls on January n + 1.
const weekdays = [0, 1, 2, 3, 4, 5, 6].map((day) => new Date(2023, 0, day + 1));

// A month grid. Past days, closed weekdays and dates, and days beyond the
// booking window can't be picked.
export default function BookingCalendar({
  value,
  today,
  invalid,
  describedBy,
  onChange,
}: {
  // YYYY-MM-DD, or "" while nothing is picked.
  value: string;
  // YYYY-MM-DD; "" until the browser has rendered (see useToday).
  today: string;
  invalid: boolean;
  describedBy?: string;
  onChange: (date: string) => void;
}) {
  const t = useTranslations("Pages.Booking.form");
  const format = useFormatter();
  const settings = useBusinessSettings();
  const closedDays = closedWeekdays(settings);
  const closedDates = settings.hours.closed_dates;

  // The first month shown is the picked date's, or today's.
  const start = (value || today).split("-").map(Number);
  const [shown, setShown] = useState<{ year: number; month: number } | null>(
    null,
  );
  const fallback = today
    ? { year: start[0], month: start[1] - 1 }
    : { year: 0, month: 0 };
  const { year, month } = shown ?? fallback;

  if (!today) {
    // Keeps the layout while the browser's date is not known yet.
    return <div className="h-90" aria-hidden="true" />;
  }

  const lastDate = addDays(today, settings.booking.max_days_ahead);
  const [todayYear, todayMonth] = today.split("-").map(Number);
  const [lastYear, lastMonth] = lastDate.split("-").map(Number);
  const monthIndex = (y: number, m: number) => y * 12 + m;
  const first = monthIndex(todayYear, todayMonth - 1);
  const last = monthIndex(lastYear, lastMonth - 1);
  const current = monthIndex(year, month);

  const move = (step: number) => {
    const next = current + step;
    setShown({ year: Math.floor(next / 12), month: next % 12 });
  };

  const leading = new Date(year, month, 1).getDay();
  const days = new Date(year, month + 1, 0).getDate();

  return (
    <div className="rounded-[20px] border border-border p-4 sm:p-5">
      {" "}
      <div className="mb-4 flex items-center justify-between gap-3">
        <Button
          type="button"
          variant="outline"
          size="icon"
          aria-label={t("previousMonth")}
          disabled={current <= first}
          onClick={() => move(-1)}
          className="size-10 cursor-pointer rounded-full"
        >
          <ChevronLeft className="size-4 rtl:-scale-x-100" aria-hidden="true" />
        </Button>
        <p
          aria-live="polite"
          className="font-big-shoulders text-[22px] font-extrabold"
        >
          {format.dateTime(new Date(year, month, 1), {
            month: "long",
            year: "numeric",
          })}
        </p>
        <Button
          type="button"
          variant="outline"
          size="icon"
          aria-label={t("nextMonth")}
          disabled={current >= last}
          onClick={() => move(1)}
          className="size-10 cursor-pointer rounded-full"
        >
          <ChevronRight
            className="size-4 rtl:-scale-x-100"
            aria-hidden="true"
          />
        </Button>
      </div>
      <div
        role="radiogroup"
        aria-label={t("date")}
        aria-invalid={invalid || undefined}
        aria-describedby={describedBy}
        className="grid grid-cols-7 gap-1 text-center"
      >
        {weekdays.map((day) => (
          <span
            key={day.getDay()}
            aria-hidden="true"
            className="pb-2 text-[12px] font-medium text-foreground-2"
          >
            {format.dateTime(day, { weekday: "short" })}
          </span>
        ))}

        {Array.from({ length: leading }, (_, index) => (
          <span key={`blank-${index}`} aria-hidden="true" />
        ))}

        {Array.from({ length: days }, (_, index) => {
          const day = index + 1;
          const date = isoDate(year, month, day);
          const weekday = (leading + index) % 7;
          const closed =
            closedDays.includes(weekday) || closedDates.includes(date);
          const disabled = date < today || date > lastDate || closed;
          const selected = date === value;

          return (
            <button
              key={date}
              type="button"
              role="radio"
              aria-checked={selected}
              aria-label={format.dateTime(new Date(year, month, day), {
                weekday: "long",
                day: "numeric",
                month: "long",
              })}
              disabled={disabled}
              onClick={() => onChange(date)}
              className={cn(
                "relative flex h-12 cursor-pointer items-center justify-center rounded-[14px] border border-transparent text-[15px] font-medium outline-none transition-colors focus-visible:ring-2 focus-visible:ring-primary/55 disabled:cursor-not-allowed disabled:font-normal disabled:text-foreground-2/35 sm:h-16",
                selected
                  ? "bg-primary font-bold text-primary-foreground"
                  : "hover:border-border hover:bg-foreground/5 disabled:hover:border-transparent disabled:hover:bg-transparent",
                date === today && !selected && "border-border",
                closed && "line-through",
              )}
            >
              {day}
            </button>
          );
        })}
      </div>
      <ul className="mt-4 flex flex-wrap gap-x-4 gap-y-1 border-t border-border pt-3 text-[12px] text-foreground-2">
        <li className="flex items-center gap-1.5">
          <span className="size-2.5 rounded-full ring-1 ring-border" />
          {t("legend.today")}
        </li>
        <li className="flex items-center gap-1.5">
          <span className="size-2.5 rounded-full bg-primary" />
          {t("legend.selected")}
        </li>
        <li className="flex items-center gap-1.5">
          <span className="size-2.5 rounded-full ring-1 ring-foreground-2" />
          {t("legend.available")}
        </li>
        <li className="flex items-center gap-1.5">
          <span className="size-2.5 rounded-full bg-foreground-2/35" />
          {t("legend.closed")}
        </li>
      </ul>
    </div>
  );
}
