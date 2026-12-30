"use client";

import { useEffect, useRef, useState } from "react";
import { CircleAlert } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { getDirection, type Locale } from "@/i18n/routing";
import { cn } from "@/lib/utils";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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
  "relative flex min-w-0 cursor-pointer flex-col gap-1 border-b border-foreground/16 px-6 py-4 transition-colors hover:bg-foreground/4 focus-within:bg-foreground/6 md:border-e xl:border-b-0";
// Tablets get two rows of three: the end of the first, and the second.
const rowEndClassName = "md:border-e-0 xl:border-e";
const lastRowClassName = "md:border-b-0";
const labelClassName = "text-[13px] leading-none text-foreground-2/80";
const fieldClassName =
  "w-full appearance-none bg-transparent pe-6 text-[18px] font-medium leading-tight outline-none md:max-lg:text-[16px] disabled:cursor-default";

// One cell of the bar as a shadcn Select: the whole cell is the trigger, with
// its label above the value. The chevron hides while there is nothing to pick.
function BarSelect({
  label,
  value,
  options,
  onChange,
  disabled = false,
  placeholder,
  ltr = false,
  className,
}: {
  label: string;
  value: string;
  options: { value: string; label: string }[];
  onChange: (value: string) => void;
  disabled?: boolean;
  // Shown while there are no options.
  placeholder?: string;
  // Times read left to right in both languages.
  ltr?: boolean;
  className?: string;
}) {
  const locale = useLocale() as Locale;

  return (
    <Select
      value={value}
      onValueChange={onChange}
      disabled={disabled}
      dir={getDirection(locale)}
    >
      {/* Named by its own text: the label, then the value. */}
      <SelectTrigger
        className={cn(
          cellClassName,
          "h-auto! w-full items-stretch justify-start rounded-none border-0 border-b bg-transparent py-4 ps-6 pe-6 text-start focus-visible:ring-0 disabled:opacity-100 data-placeholder:text-foreground-2 xl:border-b-0",
          "[&>svg]:absolute [&>svg]:inset-e-5 [&>svg]:bottom-4.5 [&>svg]:text-foreground-2/70 disabled:[&>svg]:hidden",
          className,
        )}
      >
        <span className={labelClassName}>{label}</span>
        <span
          dir={ltr && options.length > 0 ? "ltr" : undefined}
          className={cn(
            fieldClassName,
            "block truncate",
            options.length === 0 && "text-[15px] text-foreground-2",
            // Still at the cell's start on an Arabic page.
            ltr && options.length > 0 && "rtl:text-end",
          )}
        >
          <SelectValue placeholder={placeholder} />
        </span>
      </SelectTrigger>
      <SelectContent
        position="popper"
        className="rounded-[14px] border border-border bg-card"
      >
        {options.map((option) => (
          <SelectItem
            key={option.value}
            value={option.value}
            className="py-2 text-[15px]"
          >
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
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
        "grid overflow-hidden rounded-[22px] border border-foreground/16 bg-foreground/7 backdrop-blur-[14px] md:grid-cols-[1.35fr_1.15fr_1.1fr]",
        academy
          ? "xl:grid-cols-[1.3fr_4fr_auto]"
          : "xl:grid-cols-[1.3fr_1.4fr_1fr_1fr_1fr_auto]",
      )}
    >
      <BarSelect
        label={t("Pages.Home.booking.experience")}
        value={choice.key}
        options={choices.map(({ key }) => ({
          value: key,
          label: t(`Pages.Home.booking.experiences.${key}`),
        }))}
        onChange={(value) => {
          change(setExperience)(value as BookingExperience);
          setItemSlug("");
          setGuests(1);
        }}
        className={academy ? lastRowClassName : undefined}
      />

      {academy || !item ? (
        <p
          className={cn(
            cellClassName,
            lastRowClassName,
            "cursor-default justify-center text-[15px] text-foreground-2 hover:bg-transparent",
          )}
        >
          {t("Pages.Home.booking.academyNote")}
        </p>
      ) : (
        <>
          <BarSelect
            label={t(
              item.trialRoute
                ? "Pages.Home.booking.route"
                : "Pages.Home.booking.aircraft",
            )}
            value={item.trialRoute ?? item.slug}
            disabled={choice.items.length === 1}
            options={choice.items.map((entry) => ({
              value: entry.trialRoute ?? entry.slug,
              label: entry.name,
            }))}
            onChange={change(setItemSlug)}
          />

          <label className={cn(cellClassName, rowEndClassName)}>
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

          <BarSelect
            label={t("Pages.Home.booking.time")}
            value={departure}
            disabled={times.length === 0}
            placeholder={timeLabel}
            ltr
            options={times.map((slot) => ({ value: slot, label: slot }))}
            onChange={change(setTime)}
            className={lastRowClassName}
          />

          <BarSelect
            label={t("Pages.Home.booking.guests")}
            value={String(passengers)}
            disabled={seats === 1}
            options={Array.from({ length: seats }, (_, index) => ({
              value: String(index + 1),
              label: t("Pages.Home.booking.passengers", { count: index + 1 }),
            }))}
            onChange={(value) => change(setGuests)(Number(value))}
            className={lastRowClassName}
          />
        </>
      )}

      <div className="flex items-center p-3">
        <button
          type="submit"
          className="inline-flex w-full cursor-pointer items-center justify-center whitespace-nowrap rounded-full bg-primary px-6 py-3.25 text-[15px] md:max-lg:px-4 font-bold text-primary-foreground transition-[filter] hover:brightness-110 xl:w-auto"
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
