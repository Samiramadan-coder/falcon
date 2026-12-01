"use client";

import { useEffect, useRef, useState } from "react";
import { Moon, RotateCw, Sun, Sunrise } from "lucide-react";
import { useFormatter, useTranslations } from "next-intl";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import type { ActionResult } from "@/lib/api/errors";
import {
  getAircraftAvailability,
  getTrialRouteAvailability,
} from "@/lib/api/availability";
import type { AvailabilitySlot } from "@/types/availability";

type DayPart = "morning" | "afternoon" | "evening";

const icons = { morning: Sunrise, afternoon: Sun, evening: Moon } as const;
const dayParts: DayPart[] = ["morning", "afternoon", "evening"];

// Before noon is morning, from 17:00 evening.
const dayPartOf = (time: string): DayPart => {
  const hour = Number(time.slice(0, 2));
  return hour < 12 ? "morning" : hour < 17 ? "afternoon" : "evening";
};

// One day's departures, whichever endpoint they came from.
export type DayAvailability = {
  status: "open" | "closed";
  closed_reason: string | null;
  slots: AvailabilitySlot[];
};

type Loaded =
  | { key: string; ok: true; data: DayAvailability }
  | { key: string; ok: false; message: string };

// An aircraft's slots for the day and duration
// (GET /v1/availability/aircraft/{key}), or a trial route's departures that
// day (GET /v1/availability/trial-routes/{key}, from = to = date). A
// departure with no seats left reads as unavailable. Also used by the home page's
// quick booking bar.
export async function loadDay(
  slug: string,
  trialRoute: string | null,
  date: string,
  hours: number,
): Promise<ActionResult<DayAvailability>> {
  if (!trialRoute) return getAircraftAvailability(slug, date, hours);

  const result = await getTrialRouteAvailability(trialRoute, {
    from: date,
    to: date,
  });
  if (!result.ok) return result;
  const day = result.data.days.find((item) => item.date === date);
  return {
    ok: true,
    data: day
      ? {
          status: day.status,
          closed_reason: day.closed_reason,
          slots: day.departures.map(({ seats_left, ...slot }) =>
            seats_left > 0 || slot.status !== "available"
              ? slot
              : { ...slot, status: "full" },
          ),
        }
      : { status: "closed", closed_reason: null, slots: [] },
  };
}

// The departure times for the picked day (and duration, for an aircraft).
// Only "available" slots can be picked. If the picked time stops being
// available (e.g. a longer flight no longer fits before closing),
// `onChange("")` clears it.
export default function TimeSlots({
  slug,
  trialRoute,
  date,
  hours,
  value,
  invalid,
  describedBy,
  onChange,
}: {
  slug: string;
  // Set when booking a trial flight; see loadDay.
  trialRoute: string | null;
  date: string;
  hours: number;
  value: string;
  invalid: boolean;
  describedBy?: string;
  onChange: (time: string) => void;
}) {
  const t = useTranslations("Pages.Booking.form");
  const format = useFormatter();
  const [loaded, setLoaded] = useState<Loaded | null>(null);
  const [attempt, setAttempt] = useState(0);
  // A trial route's departures don't depend on the duration.
  const key = `${trialRoute ?? slug}|${date}|${trialRoute ? "" : hours}|${attempt}`;

  // Read inside the request callback, which outlives the render it began in.
  const latest = useRef({ value, onChange });
  useEffect(() => {
    latest.current = { value, onChange };
  });

  useEffect(() => {
    if (!date) return;
    let cancelled = false;

    loadDay(slug, trialRoute, date, hours).then((result) => {
      if (cancelled) return;
      if (!result.ok) {
        setLoaded({ key, ok: false, message: result.message });
        return;
      }
      setLoaded({ key, ok: true, data: result.data });

      const picked = latest.current.value;
      const stillOpen = result.data.slots.some(
        (slot) => slot.time === picked && slot.status === "available",
      );
      if (picked && !stillOpen) latest.current.onChange("");
    });

    return () => {
      cancelled = true;
    };
    // `key` covers slug, trialRoute, date and hours.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  // The design shows the times only once a day is picked.
  if (!date) return null;

  const [year, month, day] = date.split("-").map(Number);
  const current = loaded?.key === key ? loaded : null;

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3
          id="booking-time-heading"
          className="font-big-shoulders text-[24px] font-extrabold leading-tight"
        >
          {t("time")}
        </h3>
        <p className="text-[14px] font-semibold text-primary">
          {format.dateTime(new Date(year, month - 1, day), {
            weekday: "long",
            day: "numeric",
            month: "long",
          })}
        </p>
      </div>

      {!current ? (
        <div
          role="status"
          aria-label={t("loadingTimes")}
          className="flex flex-wrap gap-2"
        >
          {Array.from({ length: 8 }, (_, index) => (
            <span
              key={index}
              className="h-14 w-22 animate-pulse rounded-[14px] bg-foreground/5"
            />
          ))}
        </div>
      ) : !current.ok ? (
        <div className="flex flex-col items-start gap-3 rounded-[14px] border border-border p-4 text-[14px] text-foreground-2">
          <p role="alert">{t("timesError")}</p>
          <Button
            type="button"
            variant="outline"
            onClick={() => setAttempt((count) => count + 1)}
            className="cursor-pointer rounded-full"
          >
            <RotateCw className="size-4" aria-hidden="true" />
            {t("retry")}
          </Button>
        </div>
      ) : current.data.status === "closed" ||
        current.data.slots.length === 0 ? (
        <p
          role="status"
          className="rounded-[14px] border border-dashed border-border px-4 py-6 text-center text-[14px] text-foreground-2"
        >
          {current.data.closed_reason === "closed_day" ||
          current.data.closed_reason === "beyond_booking_window"
            ? t(`closed.${current.data.closed_reason}`)
            : t("closed.other")}
        </p>
      ) : (
        <SlotGroups
          slots={current.data.slots}
          value={value}
          invalid={invalid}
          describedBy={describedBy}
          onChange={onChange}
        />
      )}
    </div>
  );
}

function SlotGroups({
  slots,
  value,
  invalid,
  describedBy,
  onChange,
}: {
  slots: AvailabilitySlot[];
  value: string;
  invalid: boolean;
  describedBy?: string;
  onChange: (time: string) => void;
}) {
  const t = useTranslations("Pages.Booking.form");

  return (
    <div
      role="radiogroup"
      aria-labelledby="booking-time-heading"
      aria-invalid={invalid || undefined}
      aria-describedby={describedBy}
      className="flex flex-col gap-5"
    >
      {dayParts.map((part) => {
        const group = slots.filter((slot) => dayPartOf(slot.time) === part);
        if (group.length === 0) return null;
        const Icon = icons[part];

        return (
          <div key={part} className="flex flex-col gap-2.5">
            <p className="flex items-center gap-2 text-[14px] font-semibold text-foreground-2">
              <Icon className="size-4 text-primary" aria-hidden="true" />
              {t(`dayParts.${part}`)}
            </p>
            <div className="flex flex-wrap gap-2">
              {group.map((slot) => {
                const open = slot.status === "available";
                const selected = value === slot.time;
                const reason = open
                  ? undefined
                  : t(`slotStatus.${statusKey(slot.status)}`);

                return (
                  <button
                    key={slot.time}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    disabled={!open}
                    title={reason}
                    aria-label={reason && `${slot.time}, ${reason}`}
                    onClick={() => onChange(slot.time)}
                    dir="ltr"
                    className={cn(
                      "h-14 w-22 cursor-pointer rounded-[14px] border text-[15px] font-bold outline-none transition-colors focus-visible:ring-2 focus-visible:ring-primary/55 disabled:cursor-not-allowed disabled:font-medium disabled:text-foreground-2/40 disabled:line-through",
                      selected
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-border bg-transparent hover:border-primary/60 disabled:hover:border-border",
                    )}
                  >
                    {slot.time}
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

// Known statuses get their own label; anything new reads as unavailable.
const statusKey = (status: string) =>
  status === "past" || status === "outside_hours" ? status : "unavailable";
