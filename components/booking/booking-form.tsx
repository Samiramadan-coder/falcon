"use client";

import { useEffect, useMemo } from "react";
import {
  ArrowRight,
  PersonStanding,
  ShieldCheck,
  UserRoundCheck,
} from "lucide-react";
import { useFormatter, useTranslations } from "next-intl";
import type { SelfFlyDocument } from "@/constants/membership";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Controller,
  useFieldArray,
  useForm,
  useWatch,
  type FieldErrors,
} from "react-hook-form";
import { Link, useRouter } from "@/i18n/navigation";
import { bookingStepHref } from "@/constants/booking";
import { saveBookingDraft, useBookingDraft } from "@/lib/booking-draft";
import { passengerAgeRules, passengerLimits } from "@/lib/passenger-age";
import PassengerLimitsLine from "@/components/reusable/passenger-limits-line";
import { cn } from "@/lib/utils";
import { useToday } from "@/hooks/use-today";
import type { Money } from "@/types/fleet";
import { NOTES_MAX } from "@/constants/booking";
import { getBookingPricing } from "@/lib/booking-pricing";
import { isBookableDate } from "@/lib/booking-dates";
import type { BookingPrefill } from "@/lib/booking-search-params";
import { useBusinessSettings } from "@/components/reusable/business-settings-provider";
import {
  bookingSchema,
  type BookingLimits,
  emptyTraveller,
  type BookingValues,
  type PilotMode,
} from "@/lib/validations/booking";
import { Checkbox } from "@/components/ui/checkbox";
import { FieldError } from "@/components/ui/field";
import LabeledField, {
  controlClassName,
} from "@/components/reusable/labeled-field";
import BookingCalendar from "./booking-calendar";
import PassengerFields from "./passenger-fields";
import CountStepper from "./count-stepper";
import TimeSlots from "./time-slots";
import { useMoney } from "./use-money";
import {
  BOOKING_FORM_ID,
  BookingSummaryBar,
  BookingSummaryCard,
} from "./booking-summary";

// An add-on with its texts already in the page's language.
export type BookingAddOn = {
  id: number;
  name: string;
  description: string;
  price: Money;
};

export type BookingAircraft = {
  // For the booking quote.
  id: number;
  // For the availability lookup.
  slug: string;
  // Where this flow's steps live (constants/booking.ts); also keys the
  // saved draft, so an aircraft and a trial flight never share one.
  basePath: string;
  // Set when booking a trial flight. Its departures then come from
  // GET /v1/availability/trial-routes/{route} instead of the aircraft's, it
  // is held, priced and booked as seats on the route (one per passenger),
  // and the flight's length and the pilot are fixed: only the date, time and
  // passengers are picked. No add-ons: the API takes them on hourly flights
  // only.
  trial: {
    id: number;
    // The slug.
    route: string;
    // The route's name, in the page's language.
    name: string;
    minutes: number;
    seats: number;
    seatPrice: Money;
  } | null;
  name: string;
  image?: string;
  hourlyPrice: Money;
  pilotFeePerHour: Money;
  limits: BookingLimits;
  // The modes this aircraft can be booked in; never empty.
  modes: PilotMode[];
};

const DATE_TIME_SECTION_ID = "booking-date-time";

// The fields in the order they appear, for jumping to the first error.
const fieldOrder = [
  "date",
  "time",
  "passengers",
  "notes",
  "travellers",
  "phone",
  "waiver",
] as const satisfies readonly (keyof BookingValues)[];

const cardClassName =
  "flex scroll-mt-28 flex-col gap-5 rounded-[26px] border border-border bg-card p-5 sm:p-6";
const headingClassName =
  "font-big-shoulders text-[30px] font-extrabold leading-tight rtl:leading-[1.3]";
const labelClassName = "text-[14px] text-foreground-2";
const linkClassName =
  "font-semibold text-primary underline underline-offset-4 hover:no-underline";

function Card({
  title,
  id,
  className,
  children,
}: {
  title?: string;
  id?: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <section id={id} className={cn(cardClassName, className)}>
      {title && <h2 className={headingClassName}>{title}</h2>}
      {children}
    </section>
  );
}

// Step 1 of booking an aircraft: when, how long, who flies and who's aboard.
// Prices come from the aircraft and the add-ons; the summary beside it
// updates as you go.
export default function BookingForm({
  aircraft,
  addOns,
  lead,
  showMembershipLink,
  canSelfFly,
  selfFlyDocuments = [],
  prefill = {},
}: {
  aircraft: BookingAircraft;
  // From GET /v1/add-ons; the card is left out when there are none.
  addOns: BookingAddOn[];
  // Off for active members; the Self-Fly note then stands alone.
  showMembershipLink: boolean;
  // Whether the API lets this user fly Self-Fly (an active membership and
  // the documents); otherwise its card is shown but can't be picked.
  canSelfFly: boolean;
  // An active member kept off Self-Fly: the documents still needed.
  selfFlyDocuments?: SelfFlyDocument[];
  // Prefilled from the signed-in user's profile.
  lead: {
    fullName: string;
    phone: string;
    dateOfBirth: string | null;
    idNumber: string;
  };
  // Picks made before the flow; ones this aircraft (or, for Self-Fly, this
  // user) can't take are dropped, a date the calendar doesn't offer is
  // cleared, and TimeSlots clears a time that isn't available.
  prefill?: BookingPrefill;
}) {
  const t = useTranslations();
  const format = useFormatter();
  const router = useRouter();
  const today = useToday();
  const money = useMoney();
  const settings = useBusinessSettings();
  const { tax, booking, cancellation } = settings;
  // Only some notices use these; next-intl ignores the rest.
  const noticeValues = {
    minutes: booking.check_in_minutes_before,
    hours: cancellation.full_refund_hours,
  };
  const { limits } = aircraft;

  const seatsFor = (mode: PilotMode) =>
    mode === "with_pilot" ? limits.seatsWithPilot : limits.seatsSelfFly;
  const canPick = (mode: PilotMode) => mode !== "self_fly" || canSelfFly;
  const initialPilot =
    prefill.pilot &&
    aircraft.modes.includes(prefill.pilot) &&
    canPick(prefill.pilot)
      ? prefill.pilot
      : (aircraft.modes.find(canPick) ?? aircraft.modes[0]);
  const initialPassengers = Math.min(
    prefill.passengers ?? 1,
    Math.max(1, seatsFor(initialPilot)),
  );

  const { minAge } = passengerAgeRules(booking);
  const passengerLimitsInfo = passengerLimits(booking);
  const schema = useMemo(
    () => bookingSchema(t, limits, minAge),
    [t, limits, minAge],
  );
  const form = useForm<BookingValues>({
    resolver: zodResolver(schema),
    // onInvalid picks what to show, in page order.
    shouldFocusError: false,
    defaultValues: {
      date: prefill.date ?? "",
      time: prefill.time ?? "",
      hours: limits.minHours,
      pilot: initialPilot,
      passengers: initialPassengers,
      addOns: [],
      notes: "",
      travellers: [
        {
          ...emptyTraveller(),
          name: lead.fullName,
          dateOfBirth: lead.dateOfBirth ?? "",
          idNumber: lead.idNumber,
        },
        ...Array.from({ length: initialPassengers - 1 }, emptyTraveller),
      ],
      phone: lead.phone,
      waiver: false,
    },
  });
  const {
    control,
    register,
    setValue,
    handleSubmit,
    formState: { errors, isSubmitted, isSubmitting },
  } = form;
  const {
    fields: travellers,
    append,
    remove,
  } = useFieldArray({ control, name: "travellers" });
  const [date, hours, pilot, passengers, picked] = useWatch({
    control,
    name: ["date", "hours", "pilot", "passengers", "addOns"],
  });

  // A shared or saved link can carry any date: keep it only if the calendar
  // offers it. Today is known only in the browser, so this runs after the
  // first render, and leaves alone a date picked since.
  useEffect(() => {
    if (!today || !prefill.date || form.getValues("date") !== prefill.date) {
      return;
    }
    if (!isBookableDate(prefill.date, today, settings)) {
      setValue("date", "");
      setValue("time", "");
    }
  }, [today, prefill.date, settings, form, setValue]);

  // Back from the payment step because the API refused a passenger (too
  // young…): start from the values sent, show each error on its passenger,
  // and take that passenger's field into view. The errors are then dropped
  // from the draft, so a reload doesn't show them again; that also gives the
  // slot hold back, as any change made here needs the review step again.
  const draft = useBookingDraft(aircraft.basePath);
  useEffect(() => {
    if (!draft?.passengerErrors?.length) return;
    const { passengerErrors } = draft;
    // A membership may have lapsed since the draft was saved.
    const values =
      draft.values.pilot === "self_fly" &&
      !canSelfFly &&
      aircraft.modes.includes("with_pilot")
        ? { ...draft.values, pilot: "with_pilot" as const }
        : draft.values;
    form.reset(values);
    for (const { index, field, message } of passengerErrors) {
      form.setError(`travellers.${index}.${field}`, {
        type: "server",
        message,
      });
    }
    const [first] = passengerErrors;
    // After the passenger boxes for the restored count have mounted.
    requestAnimationFrame(() =>
      form.setFocus(`travellers.${first.index}.${first.field}`),
    );
    saveBookingDraft(aircraft.basePath, { values });
  }, [draft, form, aircraft.basePath, aircraft.modes, canSelfFly]);

  // Re-check once the form has been submitted so errors clear as you fix them.
  const set = <K extends keyof BookingValues>(
    name: K,
    value: BookingValues[K],
  ) => setValue(name, value as never, { shouldValidate: isSubmitted });

  // One passenger box per seat taken; the lead's is never removed.
  const setPassengers = (count: number) => {
    set("passengers", count);
    if (count > travellers.length) {
      append(
        Array.from({ length: count - travellers.length }, emptyTraveller),
        { shouldFocus: false },
      );
    } else if (count < travellers.length) {
      remove(
        Array.from(
          { length: travellers.length - count },
          (_, offset) => count + offset,
        ),
      );
    }
  };

  const seats = seatsFor(pilot);
  const totals = getBookingPricing({
    hourlyPrice: aircraft.hourlyPrice,
    pilotFeePerHour: aircraft.pilotFeePerHour,
    hours,
    pilot,
    addOns: addOns.filter((addOn) => picked.includes(addOn.id)),
    seats: aircraft.trial
      ? {
          price: aircraft.trial.seatPrice,
          count: passengers,
          label: t("Pages.Booking.summary.seats", {
            count: passengers,
            price: money(
              aircraft.trial.seatPrice.amount,
              aircraft.trial.seatPrice.currency,
            ),
          }),
        }
      : undefined,
    tax,
    labels: {
      flight: t("Pages.Booking.summary.flight", { count: hours }),
      pilot: t("Pages.Booking.summary.pilotFee"),
    },
  });

  // Submits this form; the summary sits outside it.
  const continueAction = {
    label: t("Pages.Booking.summary.continue"),
    loading: isSubmitting,
  };

  const toggleAddOn = (id: number, on: boolean) =>
    set("addOns", on ? [...picked, id] : picked.filter((item) => item !== id));

  // Hands the values to the review step, which asks the server for the quote.
  const onSubmit = (values: BookingValues) => {
    saveBookingDraft(aircraft.basePath, { values });
    router.push(bookingStepHref(aircraft.basePath, "review"));
  };

  // The date and time pickers have no single input to focus, so bring their
  // card into view; the other fields take focus.
  const onInvalid = (invalid: FieldErrors<BookingValues>) => {
    const first = fieldOrder.find((name) => invalid[name]);
    if (!first) return;
    if (first === "date" || first === "time") {
      document
        .getElementById(DATE_TIME_SECTION_ID)
        ?.scrollIntoView({ behavior: "smooth" });
    } else if (first === "travellers") {
      // The first passenger with a problem, at their first bad field.
      const list = invalid.travellers ?? [];
      const index = Array.from({ length: travellers.length }).findIndex(
        (_, item) => list[item],
      );
      const key = (
        ["name", "idNumber", "dateOfBirth", "weightKg"] as const
      ).find((name) => list[index]?.[name]);
      if (index >= 0 && key) form.setFocus(`travellers.${index}.${key}`);
    } else {
      form.setFocus(first, { shouldSelect: first !== "waiver" });
    }
  };

  return (
    <div className="grid grid-cols-1 gap-6 min-[900px]:grid-cols-[1fr_300px] min-[900px]:items-start">
      <form
        id={BOOKING_FORM_ID}
        noValidate
        onSubmit={handleSubmit(onSubmit, onInvalid)}
        className="flex min-w-0 flex-col gap-5"
      >
        <Card
          id={DATE_TIME_SECTION_ID}
          title={t("Pages.Booking.form.dateTime")}
        >
          <Controller
            control={control}
            name="date"
            render={({ field, fieldState }) => (
              <div className="flex flex-col gap-2">
                <BookingCalendar
                  value={field.value}
                  today={today}
                  invalid={!!fieldState.error}
                  describedBy={
                    fieldState.error ? "booking-date-error" : undefined
                  }
                  onChange={(value) => {
                    field.onChange(value);
                    // The old time may not be offered on the new day.
                    set("time", "");
                    // Ages are counted on the flight date.
                    if (isSubmitted) void form.trigger("travellers");
                  }}
                />
                <FieldError
                  id="booking-date-error"
                  className="text-[13px] text-destructive"
                  errors={[fieldState.error]}
                />
              </div>
            )}
          />

          <Controller
            control={control}
            name="time"
            render={({ field, fieldState }) => (
              <div className="flex flex-col gap-2">
                <TimeSlots
                  slug={aircraft.slug}
                  trialRoute={aircraft.trial?.route ?? null}
                  date={date}
                  hours={hours}
                  value={field.value}
                  invalid={!!fieldState.error}
                  describedBy={
                    fieldState.error ? "booking-time-error" : undefined
                  }
                  onChange={field.onChange}
                />
                <FieldError
                  id="booking-time-error"
                  className="text-[13px] text-destructive"
                  errors={[fieldState.error]}
                />
              </div>
            )}
          />
        </Card>

        <Card>
          <div
            className={cn(
              "grid grid-cols-1 gap-4",
              !aircraft.trial && "sm:grid-cols-2",
            )}
          >
            {/* A trial flight's length is the route's. */}
            {!aircraft.trial && (
              <div className="flex flex-col gap-2">
                <p id="booking-hours-label" className={labelClassName}>
                  {t("Pages.Booking.form.duration")}
                </p>
                <CountStepper
                  id="booking-hours-label"
                  value={hours}
                  min={limits.minHours}
                  max={limits.maxHours}
                  onChange={(value) => set("hours", value)}
                  format={(value) =>
                    t("Pages.Booking.form.hours", { count: value })
                  }
                  decreaseLabel={t("Pages.Booking.form.fewerHours")}
                  increaseLabel={t("Pages.Booking.form.moreHours")}
                />
              </div>
            )}
            <div className="flex flex-col gap-2">
              <p id="booking-passengers-label" className={labelClassName}>
                {t("Pages.Booking.form.passengers")}
              </p>
              <CountStepper
                id="booking-passengers-label"
                value={passengers}
                min={1}
                max={Math.max(1, seats)}
                onChange={setPassengers}
                decreaseLabel={t("Pages.Booking.form.fewerPassengers")}
                increaseLabel={t("Pages.Booking.form.morePassengers")}
              />
            </div>
          </div>
          <p className="-mt-1 text-[13px] text-foreground-2">
            {t(`Pages.Booking.form.seatsLeft.${pilot}`, { count: seats })}
          </p>
          <FieldError
            className="text-[13px] text-destructive"
            errors={[errors.passengers]}
          />
        </Card>

        {/* A trial flight is always flown by a Falcons pilot. */}
        {!aircraft.trial && (
          <Card title={t("Pages.Booking.form.pilot")}>
            <div
              role="radiogroup"
              aria-label={t("Pages.Booking.form.pilot")}
              className="grid grid-cols-1 gap-3 sm:grid-cols-2"
            >
              {aircraft.modes.map((mode) => {
                const Icon =
                  mode === "with_pilot" ? UserRoundCheck : PersonStanding;
                const active = pilot === mode;
                const disabled = !canPick(mode);

                return (
                  <button
                    key={mode}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    disabled={disabled}
                    onClick={() => {
                      set("pilot", mode);
                      const max = seatsFor(mode);
                      if (passengers > max) setPassengers(Math.max(1, max));
                    }}
                    className={cn(
                      "flex cursor-pointer flex-col gap-1.5 rounded-[18px] border p-4 text-start outline-none transition-colors focus-visible:ring-2 focus-visible:ring-primary/55",
                      active
                        ? "border-primary bg-foreground/5"
                        : "border-border hover:border-foreground/30",
                      disabled &&
                        "cursor-not-allowed opacity-50 hover:border-border",
                    )}
                  >
                    <span className="flex items-center gap-2 text-[15px] font-bold">
                      <Icon
                        className={cn(
                          "size-4.5",
                          active ? "text-primary" : "text-foreground-2",
                        )}
                        aria-hidden="true"
                      />
                      {t(`Pages.Booking.form.modes.${mode}.title`)}
                    </span>
                    <span className="text-[14px] text-foreground-2">
                      {t(`Pages.Booking.form.modes.${mode}.description`)}
                    </span>
                    {mode === "with_pilot" ? (
                      <span className="mt-1 font-big-shoulders text-[20px] font-extrabold text-primary">
                        {t("Pages.Booking.form.pilotFee", {
                          price: money(
                            aircraft.pilotFeePerHour.amount,
                            aircraft.pilotFeePerHour.currency,
                          ),
                        })}
                      </span>
                    ) : (
                      <span className="mt-1 text-[13px] font-semibold text-foreground-2">
                        {t("Pages.Booking.form.noPilotFee")}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {aircraft.modes.includes("self_fly") && (
              <div className="flex flex-col gap-2 rounded-[14px] border border-border bg-foreground/5 p-4">
                <p className="flex items-center gap-2 text-[14px]">
                  <ShieldCheck
                    className="size-4 shrink-0 text-primary"
                    aria-hidden="true"
                  />
                  {canSelfFly
                    ? t("Pages.Booking.form.selfFlyEligible")
                    : selfFlyDocuments.length > 0
                      ? t("Pages.Booking.form.selfFlyDocuments", {
                          documents: format.list(
                            selfFlyDocuments.map((key) =>
                              t(`Pages.Membership.selfFlyDocuments.${key}`),
                            ),
                            { type: "conjunction" },
                          ),
                        })
                      : t("Pages.Booking.form.selfFlyNote")}
                </p>
                {selfFlyDocuments.length > 0 ? (
                  <Link
                    href="/membership"
                    className="inline-flex w-fit items-center gap-1.5 text-[14px] font-semibold text-primary hover:underline"
                  >
                    {t("Pages.Booking.form.selfFlyDocumentsLink")}
                    <ArrowRight
                      className="size-3.5 rtl:-scale-x-100"
                      aria-hidden="true"
                    />
                  </Link>
                ) : (
                  !canSelfFly &&
                  showMembershipLink && (
                    <Link
                      href="/membership"
                      className="inline-flex w-fit items-center gap-1.5 text-[14px] font-semibold text-primary hover:underline"
                    >
                      {t("Pages.Booking.form.learnMembership")}
                      <ArrowRight
                        className="size-3.5 rtl:-scale-x-100"
                        aria-hidden="true"
                      />
                    </Link>
                  )
                )}
              </div>
            )}
          </Card>
        )}

        {addOns.length > 0 && (
          <Card title={t("Pages.Booking.form.addOns")}>
            <ul className="flex flex-col gap-2.5">
              {addOns.map((addOn) => {
                const id = `booking-add-on-${addOn.id}`;
                const checked = picked.includes(addOn.id);

                return (
                  <li key={addOn.id}>
                    <label
                      htmlFor={id}
                      className={cn(
                        "flex cursor-pointer items-center gap-3 rounded-[14px] border px-4 py-3.5 transition-colors",
                        checked
                          ? "border-primary bg-foreground/5"
                          : "border-border hover:border-foreground/30",
                      )}
                    >
                      <Checkbox
                        id={id}
                        checked={checked}
                        onCheckedChange={(on) =>
                          toggleAddOn(addOn.id, on === true)
                        }
                        className="size-5"
                      />
                      <span className="flex-1 text-[15px]">{addOn.name}</span>
                      <span className="font-big-shoulders text-[17px] font-extrabold text-primary">
                        {t("Pages.Booking.form.addOnPrice", {
                          price: money(
                            addOn.price.amount,
                            addOn.price.currency,
                          ),
                        })}
                      </span>
                    </label>
                  </li>
                );
              })}
            </ul>
          </Card>
        )}

        <Card title={t("Pages.Booking.form.notes")}>
          <LabeledField
            id="booking-notes"
            label={t("Pages.Booking.form.notes")}
            error={errors.notes}
            labelClassName="sr-only"
          >
            <textarea
              id="booking-notes"
              rows={4}
              maxLength={NOTES_MAX}
              placeholder={t("Pages.Booking.form.notesPlaceholder")}
              aria-invalid={!!errors.notes}
              {...register("notes")}
              className={cn(
                controlClassName,
                "h-auto resize-y bg-foreground/5 py-3 text-[15px] md:text-[15px]",
              )}
            />
          </LabeledField>
        </Card>

        <Card title={t("Pages.Booking.form.passengerDetails")}>
          {passengerLimitsInfo && (
            <PassengerLimitsLine limits={passengerLimitsInfo} />
          )}
          {travellers.map((traveller, index) => (
            <PassengerFields key={traveller.id} form={form} index={index} />
          ))}

          <Controller
            control={control}
            name="waiver"
            render={({ field, fieldState }) => (
              <div className="flex flex-col gap-2">
                <div className="flex items-start gap-3 text-[14px] leading-relaxed">
                  <Checkbox
                    id="booking-waiver"
                    ref={field.ref}
                    checked={field.value}
                    onCheckedChange={(checked) =>
                      field.onChange(checked === true)
                    }
                    aria-invalid={!!fieldState.error}
                    aria-describedby={
                      fieldState.error ? "booking-waiver-error" : undefined
                    }
                    className="mt-0.5 size-5"
                  />
                  <label htmlFor="booking-waiver" className="cursor-pointer">
                    {t.rich("Pages.Booking.form.waiver", {
                      link: (chunks) => (
                        <Link
                          href="/legal/waiver"
                          target="_blank"
                          className={linkClassName}
                        >
                          {chunks}
                        </Link>
                      ),
                    })}
                  </label>
                </div>
                <FieldError
                  id="booking-waiver-error"
                  className="text-[13px] text-destructive"
                  errors={[fieldState.error]}
                />
              </div>
            )}
          />
        </Card>

        <Card className="gap-4">
          <h2 className="font-big-shoulders text-[22px] font-extrabold">
            {t("Pages.Booking.form.goodToKnow")}
          </h2>
          <ul className="flex list-disc flex-col gap-2 ps-5 text-[14px] leading-relaxed text-foreground-2 marker:text-primary">
            {(["arrive", "weather", "cancellation", "id"] as const).map(
              (item) => (
                <li key={item}>
                  {t(`Pages.Booking.form.notices.${item}`, noticeValues)}
                </li>
              ),
            )}
          </ul>
          <Link
            href="/legal/cancellation"
            className="w-fit text-[14px] font-semibold text-primary hover:underline"
          >
            {t("Pages.Booking.form.cancellationPolicy")}
          </Link>
        </Card>
      </form>

      <BookingSummaryCard
        aircraft={aircraft}
        totals={totals}
        action={continueAction}
      />
      <BookingSummaryBar totals={totals} action={continueAction} />
    </div>
  );
}
