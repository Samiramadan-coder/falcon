"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils";
import { useRouter } from "@/i18n/navigation";
import { useToday } from "@/hooks/use-today";
import {
  bookingExperiences,
  bookingTimeSlots,
  type BookingExperience,
} from "@/constants/home";

const cellClassName =
  "relative flex min-w-0 cursor-pointer flex-col gap-1 border-foreground/16 px-6 py-4 transition-colors hover:bg-foreground/4 focus-within:bg-foreground/6";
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

// The glass booking bar in the hero.
// TODO: send the visitor straight into the matching booking flow once those
// pages exist; for now it opens the listing page with the choice in the URL.
export default function QuickBooking({
  experiences,
}: {
  // The choices to offer (the ones whose page is open), at least one.
  experiences: BookingExperience[];
}) {
  const t = useTranslations();
  const router = useRouter();
  const today = useToday();
  const options = bookingExperiences.filter((item) =>
    experiences.includes(item.key),
  );
  const [experience, setExperience] = useState<BookingExperience>(
    options[0].key,
  );
  const [date, setDate] = useState("");
  const [time, setTime] = useState<string>(bookingTimeSlots[0]);
  const [guests, setGuests] = useState(1);

  const selected =
    options.find((item) => item.key === experience) ?? options[0];

  return (
    <form
      aria-label={t("Pages.Home.booking.label")}
      onSubmit={(event) => {
        event.preventDefault();
        const query = new URLSearchParams({
          date,
          time,
          guests: String(guests),
        });
        router.push(`${selected.href}?${query}`);
      }}
      className="grid overflow-hidden rounded-[22px] border border-foreground/16 bg-foreground/7 backdrop-blur-[14px] md:grid-cols-[1.6fr_1fr_1fr_1fr_auto]"
    >
      <label
        className={cn(cellClassName, "border-b md:border-e md:border-b-0")}
      >
        <span className="text-[13px] leading-none text-foreground-2/80">
          {t("Pages.Home.booking.experience")}
        </span>
        <select
          value={experience}
          onChange={(event) => {
            const next = event.target.value as BookingExperience;
            setExperience(next);
            setGuests(1);
          }}
          className={fieldClassName}
        >
          {options.map((item) => (
            <option key={item.key} value={item.key} className={optionClassName}>
              {t(`Pages.Home.booking.experiences.${item.key}`)}
            </option>
          ))}
        </select>
        <Chevron />
      </label>

      <label
        className={cn(cellClassName, "border-b md:border-e md:border-b-0")}
      >
        <span className="text-[13px] leading-none text-foreground-2/80">
          {t("Pages.Home.booking.date")}
        </span>
        <input
          type="date"
          required
          value={date}
          min={today || undefined}
          onChange={(event) => setDate(event.target.value)}
          className={cn(
            fieldClassName,
            "scheme-dark [&::-webkit-calendar-picker-indicator]:opacity-60",
          )}
        />
      </label>

      <label
        className={cn(cellClassName, "border-b md:border-e md:border-b-0")}
      >
        <span className="text-[13px] leading-none text-foreground-2/80">
          {t("Pages.Home.booking.time")}
        </span>
        <select
          value={time}
          onChange={(event) => setTime(event.target.value)}
          className={fieldClassName}
        >
          {bookingTimeSlots.map((slot, index) => (
            <option key={slot} value={slot} className={optionClassName}>
              {index === 0
                ? t("Pages.Home.booking.sunrise", { time: slot })
                : slot}
            </option>
          ))}
        </select>
        <Chevron />
      </label>

      <label className={cellClassName}>
        <span className="text-[13px] leading-none text-foreground-2/80">
          {t("Pages.Home.booking.guests")}
        </span>
        <select
          value={guests}
          disabled={selected.guests === 1}
          onChange={(event) => setGuests(Number(event.target.value))}
          className={fieldClassName}
        >
          {Array.from({ length: selected.guests }, (_, index) => (
            <option key={index} value={index + 1} className={optionClassName}>
              {t("Pages.Home.booking.passengers", { count: index + 1 })}
            </option>
          ))}
        </select>
        {selected.guests > 1 && <Chevron />}
      </label>

      <div className="flex items-center border-t border-foreground/16 p-3 md:border-s md:border-t-0">
        <button
          type="submit"
          className="inline-flex w-full cursor-pointer items-center justify-center whitespace-nowrap rounded-full bg-primary px-6 py-3.25 text-[15px] font-bold text-primary-foreground transition-[filter] hover:brightness-110 md:w-auto"
        >
          {t("Pages.Home.booking.submit")}
        </button>
      </div>
    </form>
  );
}
