"use client";

import { useState } from "react";
import { toast } from "sonner";
import { CalendarClock, CloudLightning, Landmark, Wallet } from "lucide-react";
import { useFormatter, useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import { useToday } from "@/hooks/use-today";
import SubmitBtn from "@/components/reusable/submit-btn";
import TimeSlots from "@/components/booking/time-slots";
import BookingCalendar from "@/components/booking/booking-calendar";
import { EVENT_TIME_ZONE } from "@/constants/events";
import { TIME_24 } from "@/lib/time";
import { chooseAfterWeather } from "@/lib/api/bookings";
import type {
  Booking,
  WeatherChoiceState,
  WeatherOption,
} from "@/types/bookings";

const icons = {
  reschedule: CalendarClock,
  wallet: Wallet,
  refund: Landmark,
} as const;

// After a weather cancellation, which costs the customer nothing: another
// slot of the same aircraft or route (once per booking), everything paid to
// the wallet at once, or a refund the way it was paid. Nothing picked by the
// deadline and the default (the wallet) is applied.
export default function WeatherChoice({
  booking,
  choice,
}: {
  booking: Booking;
  choice: WeatherChoiceState;
}) {
  const t = useTranslations("Pages.MyBookings.weather");
  const format = useFormatter();
  const dateTime = (iso: string) =>
    format.dateTime(new Date(iso), {
      day: "numeric",
      month: "short",
      year: "numeric",
      ...TIME_24,
      timeZone: EVENT_TIME_ZONE,
    });

  if (!choice.open) {
    return (
      <div className="flex flex-col gap-2 text-[15px]">
        {choice.chosen ? (
          <>
            <p className="font-semibold">{t(`chosen.${choice.chosen}`)}</p>
            {choice.chosen_at && (
              <p className="text-foreground-2">
                {t(
                  choice.chosen_by === "default"
                    ? "chosenByDefault"
                    : "chosenOn",
                  { date: dateTime(choice.chosen_at) },
                )}
              </p>
            )}
          </>
        ) : (
          <p className="text-foreground-2">{t("closed")}</p>
        )}
      </div>
    );
  }

  return (
    <ChoiceForm
      booking={booking}
      choice={choice}
      deadline={dateTime(choice.deadline)}
    />
  );
}

function ChoiceForm({
  booking,
  choice,
  deadline,
}: {
  booking: Booking;
  choice: WeatherChoiceState;
  deadline: string;
}) {
  const t = useTranslations("Pages.MyBookings.weather");
  const router = useRouter();
  const today = useToday();
  const [picked, setPicked] = useState<WeatherOption | null>(null);
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // The same aircraft (and hours) or the same route (and seats).
  const slug = booking.aircraft?.slug ?? booking.trial_route?.slug ?? "";
  const trialRoute = booking.trial_route?.slug ?? null;
  const canReschedule = !!slug && choice.options.includes("reschedule");
  const options = choice.options.filter(
    (option) => option !== "reschedule" || canReschedule,
  );

  const ready =
    picked !== null && (picked !== "reschedule" || (!!date && !!time));

  const onSubmit = async () => {
    if (!picked || !ready) return;
    setSubmitting(true);
    setError(null);
    try {
      const result = await chooseAfterWeather(
        booking.reference,
        picked === "reschedule"
          ? { choice: "reschedule", date, time }
          : { choice: picked },
      );
      if (!result.ok) {
        setError(result.message);
        // The slot may have just been taken: offer the times again.
        if (picked === "reschedule") setTime("");
        return;
      }
      toast.success(t(`done.${picked}`));
      router.refresh();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex flex-col gap-5 text-[15px]">
      <div className="flex gap-3 rounded-xl bg-sky-500/12 px-4 py-3 text-sky-300">
        <CloudLightning className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
        <div className="flex flex-col gap-1">
          <p className="font-semibold">{t("intro")}</p>
          <p className="text-sm">
            {t("deadline", {
              date: deadline,
              option: t(`options.${choice.default}.title`),
            })}
          </p>
        </div>
      </div>

      <div
        role="radiogroup"
        aria-label={t("title")}
        className="flex flex-col gap-2.5"
      >
        {options.map((option) => {
          const Icon = icons[option];
          const selected = picked === option;
          return (
            <button
              key={option}
              type="button"
              role="radio"
              aria-checked={selected}
              onClick={() => {
                setPicked(option);
                setError(null);
              }}
              className={cn(
                "flex cursor-pointer items-start gap-3 rounded-xl border px-4 py-3 text-start outline-none transition-colors focus-visible:ring-2 focus-visible:ring-primary/55",
                selected
                  ? "border-primary bg-primary/8"
                  : "border-border hover:border-primary/60",
              )}
            >
              <Icon
                className={cn(
                  "mt-0.5 size-5 shrink-0",
                  selected ? "text-primary" : "text-foreground-2",
                )}
                aria-hidden="true"
              />
              <span className="flex flex-col gap-0.5">
                <span className="font-semibold">
                  {t(`options.${option}.title`)}
                </span>
                <span className="text-sm text-foreground-2">
                  {t(`options.${option}.description`)}
                </span>
              </span>
            </button>
          );
        })}
      </div>

      {picked === "reschedule" && (
        <div className="flex flex-col gap-5">
          <BookingCalendar
            value={date}
            today={today}
            invalid={false}
            onChange={(value) => {
              setDate(value);
              setTime("");
            }}
          />
          <TimeSlots
            slug={slug}
            trialRoute={trialRoute}
            date={date}
            hours={booking.hours ?? 1}
            value={time}
            invalid={false}
            onChange={setTime}
          />
        </div>
      )}

      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}

      <SubmitBtn
        type="button"
        disabled={!ready}
        loading={submitting}
        onClick={onSubmit}
        className="h-12 rounded-xl"
        label={t("submit")}
        loadingLabel={t("submitting")}
      />
    </div>
  );
}
