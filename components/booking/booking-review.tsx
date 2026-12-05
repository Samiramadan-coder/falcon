"use client";

import { useState } from "react";
import { toast } from "sonner";
import { RotateCw } from "lucide-react";
import { useFormatter, useLocale, useTranslations } from "next-intl";
import { Link, useRouter } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { createSlotHold } from "@/lib/api/slot-holds";
import { bookingStepHref } from "@/constants/booking";
import { getBookingPricing, quoteTotals } from "@/lib/booking-pricing";
import { saveBookingHold, useBookingDraft } from "@/lib/booking-draft";
import { Button } from "@/components/ui/button";
import { useBusinessSettings } from "@/components/reusable/business-settings-provider";
import type { BookingAddOn, BookingAircraft } from "./booking-form";
import { BookingSummaryBar, BookingSummaryCard } from "./booking-summary";
import { useMoney } from "./use-money";
import { useBookingQuote } from "./use-booking-quote";
import { holdInputFor, holdMatches } from "./booking-request";

const cardClassName =
  "flex flex-col gap-4 rounded-[26px] border border-border bg-card p-5 sm:p-6";
const headingClassName =
  "font-big-shoulders text-[28px] font-extrabold leading-tight rtl:leading-[1.3]";

function ReviewCard({
  title,
  rows,
}: {
  title: string;
  rows: [label: string, value: string][];
}) {
  return (
    <section className={cardClassName}>
      <h2 className={headingClassName}>{title}</h2>
      <dl className="flex flex-col gap-3.5 text-[15px]">
        {rows.map(([label, value]) => (
          <div
            key={label}
            className="flex items-baseline justify-between gap-4"
          >
            <dt className="text-foreground-2">{label}</dt>
            <dd className="text-end font-medium">{value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

// Step 2: what the user picked in step 1 (from the saved draft), priced by
// the server (POST /v1/bookings/quote).
export default function BookingReview({
  aircraft,
  addOns,
}: {
  aircraft: BookingAircraft;
  addOns: BookingAddOn[];
}) {
  const t = useTranslations("Pages.Booking");
  const format = useFormatter();
  const locale = useLocale() as Locale;
  const money = useMoney();
  const { tax } = useBusinessSettings();
  const draft = useBookingDraft(aircraft.basePath);
  const router = useRouter();
  const [holding, setHolding] = useState(false);
  const { state: quote, retry } = useBookingQuote(aircraft, draft?.values);

  // Still reading sessionStorage.
  if (draft === undefined) {
    return <div className="h-96" aria-hidden="true" />;
  }

  if (draft === null) {
    return (
      <div className="flex flex-col items-start gap-4 rounded-[26px] border border-dashed border-border p-8">
        <p className="text-[15px] text-foreground-2">{t("review.missing")}</p>
        <Link
          href={bookingStepHref(aircraft.basePath, "details")}
          className="font-semibold text-primary underline underline-offset-4 hover:no-underline"
        >
          {t("review.startAgain")}
        </Link>
      </div>
    );
  }

  const { values } = draft;
  const { trial } = aircraft;
  const picked = addOns.filter((addOn) => values.addOns.includes(addOn.id));
  const seatPrice = trial
    ? money(trial.seatPrice.amount, trial.seatPrice.currency)
    : "";
  // The browser's sum stands in (dimmed) until the server's quote arrives.
  const totals =
    quote.status === "ready"
      ? quoteTotals(quote.quote, locale)
      : getBookingPricing({
          hourlyPrice: aircraft.hourlyPrice,
          pilotFeePerHour: aircraft.pilotFeePerHour,
          hours: values.hours,
          pilot: values.pilot,
          addOns: picked,
          seats: trial
            ? {
                price: trial.seatPrice,
                count: values.passengers,
                label: t("summary.seats", {
                  count: values.passengers,
                  price: seatPrice,
                }),
              }
            : undefined,
          tax,
          labels: {
            flight: t("summary.flight", { count: values.hours }),
            pilot: t("summary.pilotFee"),
          },
        });
  // A Y-m-d date, e.g. "November 30, 2026", read on the local calendar.
  const formatDate = (date: string) => {
    const [year, month, day] = date.split("-").map(Number);
    return format.dateTime(new Date(year, month - 1, day), {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  // Holds the slot for the payment step, so nobody else takes it.
  const holdAndContinue = async () => {
    // Back from payment with the same slot still held: keep that hold
    // instead of taking a second one.
    const held = draft.hold;
    if (held && holdMatches(held, aircraft, values)) {
      router.push(bookingStepHref(aircraft.basePath, "payment"));
      return;
    }

    setHolding(true);
    const result = await createSlotHold(holdInputFor(aircraft, values));

    if (!result.ok) {
      setHolding(false);
      toast.error(result.message);
      return;
    }
    saveBookingHold(aircraft.basePath, result.data);
    router.push(bookingStepHref(aircraft.basePath, "payment"));
  };

  const continueAction = {
    label: t("summary.toPayment"),
    loading: quote.status === "loading" || holding,
    disabled: quote.status !== "ready",
    onClick: holdAndContinue,
  };

  return (
    <div className="grid grid-cols-1 gap-6 min-[900px]:grid-cols-[1fr_300px] min-[900px]:items-start">
      <div className="flex min-w-0 flex-col gap-5">
        {quote.status === "error" && (
          <div
            role="alert"
            className="flex flex-col items-start gap-3 rounded-[20px] border border-destructive/50 bg-destructive/10 p-4 text-[14px]"
          >
            <p>
              {t("review.quoteError")} {quote.message}
            </p>
            <Button
              type="button"
              variant="outline"
              onClick={retry}
              className="cursor-pointer rounded-full"
            >
              <RotateCw className="size-4" aria-hidden="true" />
              {t("form.retry")}
            </Button>
          </div>
        )}
        {trial ? (
          // Sold by the seat; always flown by a Falcons pilot.
          <ReviewCard
            title={t("review.trialFlight")}
            rows={[
              [t("review.route"), trial.name],
              [t("review.aircraft"), aircraft.name],
              [t("review.rate"), t("review.ratePerSeat", { price: seatPrice })],
            ]}
          />
        ) : (
          <ReviewCard
            title={t("review.aircraft")}
            rows={[
              [t("review.type"), aircraft.name],
              [
                t("review.rate"),
                t("review.ratePerHour", {
                  price: money(
                    aircraft.hourlyPrice.amount,
                    aircraft.hourlyPrice.currency,
                  ),
                }),
              ],
              [t("review.pilot"), t(`form.modes.${values.pilot}.title`)],
            ]}
          />
        )}
        <ReviewCard
          title={t("review.flightDetails")}
          rows={[
            [t("review.date"), formatDate(values.date)],
            [t("review.time"), values.time],
            [
              t("review.duration"),
              aircraft.trial
                ? t("form.minutes", { count: aircraft.trial.minutes })
                : t("form.hours", { count: values.hours }),
            ],
            [t("review.passengers"), String(values.passengers)],
          ]}
        />
        {picked.length > 0 && (
          <ReviewCard
            title={t("form.addOns")}
            rows={picked.map((addOn) => [
              addOn.name,
              money(addOn.price.amount, addOn.price.currency),
            ])}
          />
        )}
        {values.travellers.map((traveller, index) => (
          <ReviewCard
            key={index}
            title={
              index === 0
                ? t("form.leadPassenger")
                : t("form.passenger", { number: index + 1 })
            }
            rows={[
              [t("form.fullName"), traveller.name],
              [t("form.idNumber"), traveller.idNumber],
              [t("review.dateOfBirth"), formatDate(traveller.dateOfBirth)],
              ...(traveller.weightKg
                ? [
                    [
                      t("review.weight"),
                      t("review.weightValue", { weight: traveller.weightKg }),
                    ] as [string, string],
                  ]
                : []),
              ...(index === 0
                ? [[t("review.contact"), values.phone] as [string, string]]
                : []),
              ...(index === 0 && values.notes
                ? [[t("review.notes"), values.notes] as [string, string]]
                : []),
            ]}
          />
        ))}
      </div>

      <BookingSummaryCard
        aircraft={aircraft}
        totals={totals}
        action={continueAction}
        pending={quote.status === "loading"}
      />
      <BookingSummaryBar
        totals={totals}
        action={continueAction}
        pending={quote.status === "loading"}
      />
    </div>
  );
}
