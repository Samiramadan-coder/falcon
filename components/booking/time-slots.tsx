"use client";

import { useSyncExternalStore } from "react";
import { Moon, Sun, Sunrise } from "lucide-react";
import { useFormatter, useTranslations } from "next-intl";
import { cn } from "@/lib/utils";
import { BOOKING_TIME_SLOTS, type DayPart } from "@/constants/booking";

const icons = { morning: Sunrise, afternoon: Sun, evening: Moon } as const;

const subscribe = (notify: () => void) => {
  const timer = setInterval(notify, 60_000);
  return () => clearInterval(timer);
};
const nowMinutes = () => {
  const now = new Date();
  return now.getHours() * 60 + now.getMinutes();
};
// The time of day in minutes, read in the browser only (see useToday).
const useNowMinutes = () => useSyncExternalStore(subscribe, nowMinutes, () => 0);

const toMinutes = (time: string) => {
  const [hours, minutes] = time.split(":").map(Number);
  return hours * 60 + minutes;
};

// The departure times for the picked day. Times already gone today are off.
export default function TimeSlots({
  date,
  today,
  value,
  invalid,
  describedBy,
  onChange,
}: {
  date: string;
  today: string;
  value: string;
  invalid: boolean;
  describedBy?: string;
  onChange: (time: string) => void;
}) {
  const t = useTranslations("Pages.Booking.form");
  const format = useFormatter();
  const now = useNowMinutes();

  if (!date) {
    return (
      <p className="rounded-[20px] border border-dashed border-border px-5 py-8 text-center text-[14px] text-foreground-2">
        {t("pickDateFirst")}
      </p>
    );
  }

  const [year, month, day] = date.split("-").map(Number);

  return (
    <div
      role="radiogroup"
      aria-label={t("time")}
      aria-invalid={invalid || undefined}
      aria-describedby={describedBy}
      className="flex flex-col gap-5"
    >
      <p className="text-[14px] font-semibold text-primary">
        {format.dateTime(new Date(year, month - 1, day), {
          weekday: "long",
          day: "numeric",
          month: "long",
        })}
      </p>

      {(Object.keys(BOOKING_TIME_SLOTS) as DayPart[]).map((part) => {
        const Icon = icons[part];

        return (
          <div key={part} className="flex flex-col gap-2.5">
            <p className="flex items-center gap-2 text-[13px] font-medium text-foreground-2">
              <Icon className="size-4" aria-hidden="true" />
              {t(`dayParts.${part}`)}
            </p>
            <div className="flex flex-wrap gap-2">
              {BOOKING_TIME_SLOTS[part].map((time) => {
                const gone = date === today && toMinutes(time) <= now;
                const selected = value === time;

                return (
                  <button
                    key={time}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    disabled={gone}
                    onClick={() => onChange(time)}
                    dir="ltr"
                    className={cn(
                      "h-11 min-w-21 cursor-pointer rounded-xl border px-4 text-[15px] font-semibold outline-none transition-colors focus-visible:ring-2 focus-visible:ring-primary/55 disabled:cursor-not-allowed disabled:text-foreground-2/40 disabled:line-through",
                      selected
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-border bg-background hover:border-foreground/40 disabled:hover:border-border",
                    )}
                  >
                    {time}
                  </button>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}
