"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronDown, CircleAlert } from "lucide-react";
import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils";
import { useRouter } from "@/i18n/navigation";
import { useToday } from "@/hooks/use-today";
import { serializeBookingSearchParams } from "@/lib/booking-search-params";
import type { PilotMode } from "@/lib/validations/booking";
import type { BookingExperience } from "@/constants/home";
import { loadDay, type DayAvailability } from "@/components/booking/time-slots";

// One aircraft (or trial route) the bar can book.
export type QuickBookingItem = {
  // The aircraft, for its availability.
  slug: string;
  // Set for a trial route: its departures are looked up instead.
  trialRoute: string | null;
  name: string;
  // The most passengers it takes in this experience.
  seats: number;
  // The shortest booking, for the aircraft's availability.
  hours: number;
  // Who flies; null for a trial route, always flown by a Falcons pilot.
  pilot: PilotMode | null;
  // Step 1 of its booking flow, or its own page while online booking is off.
  href: string;
  bookable: boolean;
};

// An experience and what it can be booked on, from HomeHero. The academy
// has nothing to pick: the bar opens its page.
export type QuickBookingChoice = {
  key: BookingExperience;
  items: QuickBookingItem[];
};

type Loaded =
  { key: string; ok: true; data: DayAvailability } | { key: string; ok: false };

const cellClassName =
  "relative flex min-w-0 cursor-pointer flex-col gap-1 border-b border-foreground/16 px-6 py-4 transition-colors hover:bg-foreground/4 focus-within:bg-foreground/6 lg:border-e lg:border-b-0";
// The left-hand cells of the two-column (tablet) layout.
const leftCellClassName = "md:border-e";
const labelClassName = "text-[13px] leading-none text-foreground-2/80";
const fieldClassName =
  "w-full appearance-none bg-transparent pe-6 text-[18px] font-medium leading-tight outline-none disabled:cursor-default";
const optionClassName = "bg-background text-foreground";

function Chevron() {
  return (
    <ChevronDown
      aria-hidden="true"
      className="pointer-events-none absolute end-5 bottom-4.5 size-4 text-foreground-2/70"
    />
  );
}

// The glass booking bar in the hero. Pick an experience, what to fly, a day
// and one of that day's free departures (GET /v1/availability/...), then
// go straight to step 1 of that booking with the picks filled in.
export default function QuickBooking({
  choices,
}: {
  // At least one.
  choices: QuickBookingChoice[];
}) {
  const t = useTranslations();
  const router = useRouter();
  const today = useToday();
  const dateRef = useRef<HTMLInputElement>(null);

  const [experience, setExperience] = useState(choices[0].key);
  const [itemSlug, setItemSlug] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [guests, setGuests] = useState(1);
  const [error, setError] = useState<string | null>(null);
  const [loaded, setLoaded] = useState<Loaded | null>(null);

  const choice = choices.find((item) => item.key === experience) ?? choices[0];
  const academy = choice.key === "academy";
  // The first one until another is picked.
  const item =
    choice.items.find(
      (entry) => (entry.trialRoute ?? entry.slug) === itemSlug,
    ) ?? choice.items[0];

  // A trial route's departures don't depend on the length.
  const availabilityKey =
    item && date
      ? `${item.trialRoute ?? item.slug}|${date}|${item.trialRoute ? "" : item.hours}`
      : null;

  useEffect(() => {
    if (!item || !date || !availabilityKey) return;
    let cancelled = false;
    loadDay(item.slug, item.trialRoute, date, item.hours).then((result) => {
      if (cancelled) return;
      setLoaded(
        result.ok
          ? { key: availabilityKey, ok: true, data: result.data }
          : { key: availabilityKey, ok: false },
      );
    });
    return () => {
      cancelled = true;
    };
    // `availabilityKey` covers the item, the date and the length.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [availabilityKey]);

  const day = loaded?.key === availabilityKey ? loaded : null;
  const times =
    day?.ok && day.data.status === "open"
      ? day.data.slots
          .filter((slot) => slot.status === "available")
          .map((slot) => slot.time)
      : [];
  // The picked time while it's still free, else the first free one.
  const departure = times.includes(time) ? time : (times[0] ?? "");
  // The day is closed, or every departure is taken or gone.
  const closedReason =
    day?.ok && times.length === 0 ? day.data.closed_reason : undefined;
  const noTimes = closedReason !== undefined;
  const seats = item?.seats ?? 1;
  const passengers = Math.min(guests, seats);

  // Any change answers the last message.
  const change =
    <T,>(set: (value: T) => void) =>
    (value: T) => {
      set(value);
      setError(null);
    };

  const timeLabel = !date
    ? t("Pages.Home.booking.pickDateFirst")
    : !day
      ? t("Pages.Home.booking.loadingTimes")
      : !day.ok
        ? t("Pages.Home.booking.timesLater")
        : t("Pages.Home.booking.noTimes");

  const submit = () => {
    if (academy || !item) {
      router.push("/academy");
      return;
    }
    if (!item.bookable) {
      router.push(item.href);
      return;
    }
    if (!date) {
      setError(t("Pages.Home.booking.dateRequired"));
      dateRef.current?.focus();
      return;
    }
    if (noTimes) {
      setError(
        t(
          `Pages.Booking.form.closed.${
            closedReason === "closed_day" ||
            closedReason === "beyond_booking_window"
              ? closedReason
              : "other"
          }`,
        ),
      );
      dateRef.current?.focus();
      return;
    }
    // Still loading, or the times failed: step 1 offers them again.
    const query = serializeBookingSearchParams({
      date,
      time: departure || null,
      passengers,
      pilot: item.pilot,
    });
    router.push(`${item.href}${query}`);
  };

  return (
    <form
      aria-label={t("Pages.Home.booking.label")}
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        submit();
      }}
      className={cn(
        "grid overflow-hidden rounded-[22px] border border-foreground/16 bg-foreground/7 backdrop-blur-[14px] md:grid-cols-2",
        academy
          ? "lg:grid-cols-[1.3fr_4fr_auto]"
          : "lg:grid-cols-[1.3fr_1.4fr_1fr_1fr_1fr_auto]",
      )}
    >
      <label className={cn(cellClassName, leftCellClassName)}>
        <span className={labelClassName}>
          {t("Pages.Home.booking.experience")}
        </span>
        <select
          value={choice.key}
          onChange={(event) => {
            change(setExperience)(event.target.value as BookingExperience);
            setItemSlug("");
            setGuests(1);
          }}
          className={fieldClassName}
        >
          {choices.map(({ key }) => (
            <option key={key} value={key} className={optionClassName}>
              {t(`Pages.Home.booking.experiences.${key}`)}
            </option>
          ))}
        </select>
        <Chevron />
      </label>

      {academy || !item ? (
        <p
          className={cn(
            cellClassName,
            "cursor-default justify-center text-[15px] text-foreground-2 hover:bg-transparent",
          )}
        >
          {t("Pages.Home.booking.academyNote")}
        </p>
      ) : (
        <>
          <label className={cellClassName}>
            <span className={labelClassName}>
              {t(
                item.trialRoute
                  ? "Pages.Home.booking.route"
                  : "Pages.Home.booking.aircraft",
              )}
            </span>
            <select
              value={item.trialRoute ?? item.slug}
              disabled={choice.items.length === 1}
              onChange={(event) => change(setItemSlug)(event.target.value)}
              className={cn(fieldClassName, "truncate")}
            >
              {choice.items.map((entry) => {
                const value = entry.trialRoute ?? entry.slug;
                return (
                  <option key={value} value={value} className={optionClassName}>
                    {entry.name}
                  </option>
                );
              })}
            </select>
            {choice.items.length > 1 && <Chevron />}
          </label>

          <label className={cn(cellClassName, leftCellClassName)}>
            <span className={labelClassName}>
              {t("Pages.Home.booking.date")}
            </span>
            <input
              ref={dateRef}
              type="date"
              value={date}
              min={today || undefined}
              aria-invalid={!!error}
              aria-describedby={error ? "quick-booking-error" : undefined}
              onChange={(event) => change(setDate)(event.target.value)}
              className={cn(
                fieldClassName,
                "scheme-dark [&::-webkit-calendar-picker-indicator]:opacity-60",
              )}
            />
          </label>

          <label className={cellClassName}>
            <span className={labelClassName}>
              {t("Pages.Home.booking.time")}
            </span>
            <select
              value={departure}
              disabled={times.length === 0}
              aria-busy={!!date && !day}
              onChange={(event) => change(setTime)(event.target.value)}
              dir={times.length > 0 ? "ltr" : undefined}
              className={cn(
                fieldClassName,
                "truncate",
                times.length === 0 && "text-[15px] text-foreground-2",
              )}
            >
              {times.length > 0 ? (
                times.map((slot) => (
                  <option key={slot} value={slot} className={optionClassName}>
                    {slot}
                  </option>
                ))
              ) : (
                <option value="" className={optionClassName}>
                  {timeLabel}
                </option>
              )}
            </select>
            {times.length > 0 && <Chevron />}
          </label>

          <label
            className={cn(cellClassName, leftCellClassName, "md:border-b-0")}
          >
            <span className={labelClassName}>
              {t("Pages.Home.booking.guests")}
            </span>
            <select
              value={passengers}
              disabled={seats === 1}
              onChange={(event) =>
                change(setGuests)(Number(event.target.value))
              }
              className={fieldClassName}
            >
              {Array.from({ length: seats }, (_, index) => (
                <option
                  key={index}
                  value={index + 1}
                  className={optionClassName}
                >
                  {t("Pages.Home.booking.passengers", { count: index + 1 })}
                </option>
              ))}
            </select>
            {seats > 1 && <Chevron />}
          </label>
        </>
      )}

      <div
        className={cn(
          "flex items-center p-3",
          academy && "md:col-span-2 lg:col-span-1",
        )}
      >
        <button
          type="submit"
          className="inline-flex w-full cursor-pointer items-center justify-center whitespace-nowrap rounded-full bg-primary px-6 py-3.25 text-[15px] font-bold text-primary-foreground transition-[filter] hover:brightness-110 lg:w-auto"
        >
          {t(
            academy
              ? "Pages.Home.booking.academySubmit"
              : "Pages.Home.booking.submit",
          )}
        </button>
      </div>

      {error && (
        <p
          id="quick-booking-error"
          role="alert"
          className="col-span-full flex items-center gap-2 border-t border-foreground/16 px-6 py-3 text-[14px] font-medium"
        >
          <CircleAlert
            className="size-4 shrink-0 text-destructive"
            aria-hidden="true"
          />
          {error}
        </p>
      )}
    </form>
  );
}
