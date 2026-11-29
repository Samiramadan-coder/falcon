"use client";

import { useMemo } from "react";
import { toast } from "sonner";
import { UserRound, UsersRound } from "lucide-react";
import { useTranslations } from "next-intl";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Controller,
  useForm,
  useWatch,
  type FieldErrors,
} from "react-hook-form";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import { useToday } from "@/hooks/use-today";
import type { Money } from "@/types/fleet";
import { NOTES_MAX } from "@/constants/booking";
import { getBookingPricing } from "@/lib/booking-pricing";
import { useBusinessSettings } from "@/components/reusable/business-settings-provider";
import {
  bookingSchema,
  type BookingLimits,
  type BookingValues,
  type PilotMode,
} from "@/lib/validations/booking";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { FieldError } from "@/components/ui/field";
import OptionCard from "@/components/gift/option-card";
import LabeledField, {
  controlClassName,
} from "@/components/reusable/labeled-field";
import BookingCalendar from "./booking-calendar";
import CountStepper from "./count-stepper";
import TimeSlots from "./time-slots";
import { useMoney } from "./use-money";
import {
  BOOKING_FORM_ID,
  BookingSummaryBar,
  BookingSummaryCard,
} from "./booking-summary";

export type BookingAircraft = {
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
  "fullName",
  "idNumber",
  "phone",
  "waiver",
] as const satisfies readonly (keyof BookingValues)[];

const sectionClassName =
  "flex flex-col gap-5 rounded-[26px] border border-border bg-card p-5 sm:p-7";
const headingClassName =
  "font-big-shoulders text-[26px] font-extrabold leading-tight rtl:leading-[1.3]";

function Section({
  title,
  id,
  children,
}: {
  title: string;
  id?: string;
  children: React.ReactNode;
}) {
  return (
    <section id={id} className={cn(sectionClassName, "scroll-mt-28")}>
      <h2 className={headingClassName}>{title}</h2>
      {children}
    </section>
  );
}

// Step 1 of booking an aircraft: when, how long, who flies and who's aboard.
// Prices come from the aircraft; the summary beside it updates as you go.
export default function BookingForm({
  aircraft,
  lead,
}: {
  aircraft: BookingAircraft;
  // Prefilled from the signed-in user's profile.
  lead: { fullName: string; phone: string };
}) {
  const t = useTranslations();
  const today = useToday();
  const money = useMoney();
  const { tax, booking, cancellation } = useBusinessSettings();
  // Only some notices use these; next-intl ignores the rest.
  const noticeValues = {
    minutes: booking.check_in_minutes_before,
    hours: cancellation.full_refund_hours,
  };
  const { limits } = aircraft;

  const schema = useMemo(() => bookingSchema(t, limits), [t, limits]);
  const form = useForm<BookingValues>({
    resolver: zodResolver(schema),
    // onInvalid picks what to show, in page order.
    shouldFocusError: false,
    defaultValues: {
      date: "",
      time: "",
      hours: limits.minHours,
      pilot: aircraft.modes[0],
      passengers: 1,
      notes: "",
      fullName: lead.fullName,
      idNumber: "",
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
  const [date, hours, pilot, passengers, notes] = useWatch({
    control,
    name: ["date", "hours", "pilot", "passengers", "notes"],
  });

  // Re-check once the form has been submitted so errors clear as you fix them.
  const set = <K extends keyof BookingValues>(
    name: K,
    value: BookingValues[K],
  ) => setValue(name, value as never, { shouldValidate: isSubmitted });

  const seats =
    pilot === "with_pilot" ? limits.seatsWithPilot : limits.seatsSelfFly;
  const pricing = getBookingPricing({
    hourlyPrice: aircraft.hourlyPrice,
    pilotFeePerHour: aircraft.pilotFeePerHour,
    hours,
    pilot,
    tax,
  });

  // TODO(EFA-33): save the draft and go on to the review step.
  const onSubmit = () => {
    toast.success(t("Pages.Booking.form.reviewSoon"));
  };

  // The date and time pickers have no single input to focus, so bring their
  // section into view; the other fields take focus.
  const onInvalid = (invalid: FieldErrors<BookingValues>) => {
    const first = fieldOrder.find((name) => invalid[name]);
    if (!first) return;
    if (first === "date" || first === "time") {
      document
        .getElementById(DATE_TIME_SECTION_ID)
        ?.scrollIntoView({ behavior: "smooth" });
    } else {
      form.setFocus(first, { shouldSelect: first !== "waiver" });
    }
  };

  return (
    <div className="grid grid-cols-1 gap-8 min-[900px]:grid-cols-[1fr_340px] min-[900px]:items-start">
      <form
        id={BOOKING_FORM_ID}
        noValidate
        onSubmit={handleSubmit(onSubmit, onInvalid)}
        className="flex min-w-0 flex-col gap-6"
      >
        <Section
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
                  describedBy={fieldState.error ? "booking-date-error" : undefined}
                  onChange={(value) => {
                    field.onChange(value);
                    // The old time may not be offered on the new day.
                    set("time", "");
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

          <div className="flex flex-col gap-3">
            <h3 className="text-[15px] font-semibold">
              {t("Pages.Booking.form.time")}
            </h3>
            <Controller
              control={control}
              name="time"
              render={({ field, fieldState }) => (
                <div className="flex flex-col gap-2">
                  <TimeSlots
                    date={date}
                    today={today}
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
          </div>
        </Section>

        <Section title={t("Pages.Booking.form.flight")}>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p id="booking-hours-label" className="text-[15px] font-semibold">
                {t("Pages.Booking.form.duration")}
              </p>
              <p className="text-[13px] text-foreground-2">
                {t("Pages.Booking.form.durationRange", {
                  min: limits.minHours,
                  max: limits.maxHours,
                })}
              </p>
            </div>
            <CountStepper
              id="booking-hours-label"
              value={hours}
              min={limits.minHours}
              max={limits.maxHours}
              onChange={(value) => set("hours", value)}
              format={(value) => t("Pages.Booking.form.hours", { count: value })}
              decreaseLabel={t("Pages.Booking.form.fewerHours")}
              increaseLabel={t("Pages.Booking.form.moreHours")}
            />
          </div>

          <div className="flex flex-col gap-3 border-t border-border pt-5">
            <p className="text-[15px] font-semibold">
              {t("Pages.Booking.form.pilot")}
            </p>
            <div
              role="radiogroup"
              aria-label={t("Pages.Booking.form.pilot")}
              className="grid grid-cols-1 gap-3 sm:grid-cols-2"
            >
              {aircraft.modes.map((mode) => {
                const Icon = mode === "with_pilot" ? UsersRound : UserRound;

                return (
                  <OptionCard
                    key={mode}
                    active={pilot === mode}
                    onSelect={() => {
                      set("pilot", mode);
                      const max =
                        mode === "with_pilot"
                          ? limits.seatsWithPilot
                          : limits.seatsSelfFly;
                      if (passengers > max) set("passengers", Math.max(1, max));
                    }}
                    className="flex flex-col gap-1.5 rounded-[20px] p-4 pe-11"
                  >
                    <Icon className="size-5 text-primary" aria-hidden="true" />
                    <span className="text-[15px] font-bold">
                      {t(`Pages.Booking.form.modes.${mode}.title`)}
                    </span>
                    <span className="text-[13px] text-foreground-2">
                      {t(`Pages.Booking.form.modes.${mode}.description`)}
                    </span>
                    <span className="text-[13px] font-semibold text-primary">
                      {mode === "with_pilot"
                        ? t("Pages.Booking.form.pilotFee", {
                            price: money(
                              aircraft.pilotFeePerHour.amount,
                              aircraft.pilotFeePerHour.currency,
                            ),
                          })
                        : t("Pages.Booking.form.noPilotFee")}
                    </span>
                  </OptionCard>
                );
              })}
            </div>
            {pilot === "self_fly" && (
              <p className="text-[13px] text-foreground-2">
                {t("Pages.Booking.form.selfFlyNote")}{" "}
                <Link
                  href="/membership"
                  className="font-semibold text-primary underline-offset-4 hover:underline"
                >
                  {t("Pages.Booking.form.learnMembership")}
                </Link>
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-border pt-5">
            <div>
              <p
                id="booking-passengers-label"
                className="text-[15px] font-semibold"
              >
                {t("Pages.Booking.form.passengers")}
              </p>
              <p className="text-[13px] text-foreground-2">
                {t(`Pages.Booking.form.seatsLeft.${pilot}`, { count: seats })}
              </p>
            </div>
            <CountStepper
              id="booking-passengers-label"
              value={passengers}
              min={1}
              max={Math.max(1, seats)}
              onChange={(value) => set("passengers", value)}
              decreaseLabel={t("Pages.Booking.form.fewerPassengers")}
              increaseLabel={t("Pages.Booking.form.morePassengers")}
            />
          </div>
          <FieldError
            className="text-[13px] text-destructive"
            errors={[errors.passengers]}
          />

          <LabeledField
            id="booking-notes"
            label={t("Pages.Booking.form.notes")}
            error={errors.notes}
            className="border-t border-border pt-5"
          >
            <textarea
              id="booking-notes"
              rows={3}
              maxLength={NOTES_MAX}
              placeholder={t("Pages.Booking.form.notesPlaceholder")}
              aria-invalid={!!errors.notes}
              {...register("notes")}
              className={cn(controlClassName, "h-auto resize-y py-3")}
            />
            <span className="self-end text-[12px] text-foreground-2/70">
              {notes.length}/{NOTES_MAX}
            </span>
          </LabeledField>
        </Section>

        <Section title={t("Pages.Booking.form.passengerDetails")}>
          <div className="flex flex-col gap-1">
            <p className="text-[15px] font-semibold">
              {t("Pages.Booking.form.leadPassenger")}
            </p>
            <p className="text-[13px] text-foreground-2">
              {t("Pages.Booking.form.fromProfile")}{" "}
              <Link
                href="/profile"
                className="font-semibold text-primary underline-offset-4 hover:underline"
              >
                {t("Pages.Booking.form.editProfile")}
              </Link>
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <LabeledField
              id="booking-full-name"
              label={t("Pages.Booking.form.fullName")}
              error={errors.fullName}
              required
              className="sm:col-span-2"
            >
              <Input
                id="booking-full-name"
                autoComplete="name"
                aria-invalid={!!errors.fullName}
                {...register("fullName")}
                className={controlClassName}
              />
            </LabeledField>
            <LabeledField
              id="booking-id-number"
              label={t("Pages.Booking.form.idNumber")}
              error={errors.idNumber}
              required
            >
              <Input
                id="booking-id-number"
                autoComplete="off"
                aria-invalid={!!errors.idNumber}
                {...register("idNumber")}
                className={controlClassName}
              />
            </LabeledField>
            <LabeledField
              id="booking-phone"
              label={t("Pages.Booking.form.phone")}
              error={errors.phone}
              required
            >
              <Input
                id="booking-phone"
                type="tel"
                dir="ltr"
                autoComplete="tel"
                placeholder="+971 5X XXX XXXX"
                aria-invalid={!!errors.phone}
                {...register("phone")}
                className={cn(controlClassName, "rtl:text-end")}
              />
            </LabeledField>
          </div>

          <Controller
            control={control}
            name="waiver"
            render={({ field, fieldState }) => (
              <div className="flex flex-col gap-2 border-t border-border pt-5">
                <label className="flex cursor-pointer items-start gap-3 text-[14px] leading-relaxed">
                  <Checkbox
                    ref={field.ref}
                    checked={field.value}
                    onCheckedChange={(checked) => field.onChange(checked === true)}
                    aria-invalid={!!fieldState.error}
                    aria-describedby={
                      fieldState.error ? "booking-waiver-error" : undefined
                    }
                    className="mt-1 size-5"
                  />
                  <span>{t("Pages.Booking.form.waiver")}</span>
                </label>
                <FieldError
                  id="booking-waiver-error"
                  className="text-[13px] text-destructive"
                  errors={[fieldState.error]}
                />
              </div>
            )}
          />
        </Section>

        <section className={sectionClassName}>
          <h2 className={headingClassName}>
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
        </section>
      </form>

      <BookingSummaryCard
        name={aircraft.name}
        image={aircraft.image}
        hourlyPrice={aircraft.hourlyPrice}
        hours={hours}
        pricing={pricing}
        submitting={isSubmitting}
      />
      <BookingSummaryBar pricing={pricing} submitting={isSubmitting} />
    </div>
  );
}
