"use client";

import { useMemo } from "react";
import { toast } from "sonner";
import {
  ArrowRight,
  PersonStanding,
  ShieldCheck,
  UserRoundCheck,
} from "lucide-react";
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

// An add-on with its texts already in the page's language.
export type BookingAddOn = {
  id: number;
  name: string;
  description: string;
  price: Money;
};

export type BookingAircraft = {
  // For the availability lookup.
  slug: string;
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
}: {
  aircraft: BookingAircraft;
  // From GET /v1/add-ons; the card is left out when there are none.
  addOns: BookingAddOn[];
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
      addOns: [],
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
  const [date, hours, pilot, passengers, picked] = useWatch({
    control,
    name: ["date", "hours", "pilot", "passengers", "addOns"],
  });

  // Re-check once the form has been submitted so errors clear as you fix them.
  const set = <K extends keyof BookingValues>(
    name: K,
    value: BookingValues[K],
  ) => setValue(name, value as never, { shouldValidate: isSubmitted });

  const seatsFor = (mode: PilotMode) =>
    mode === "with_pilot" ? limits.seatsWithPilot : limits.seatsSelfFly;
  const seats = seatsFor(pilot);
  const pricing = getBookingPricing({
    hourlyPrice: aircraft.hourlyPrice,
    pilotFeePerHour: aircraft.pilotFeePerHour,
    hours,
    pilot,
    addOns: addOns.filter((addOn) => picked.includes(addOn.id)),
    tax,
  });

  const toggleAddOn = (id: number, on: boolean) =>
    set("addOns", on ? [...picked, id] : picked.filter((item) => item !== id));

  // TODO(EFA-33): save the draft and go on to the review step.
  const onSubmit = () => {
    toast.success(t("Pages.Booking.form.reviewSoon"));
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
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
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
            <div className="flex flex-col gap-2">
              <p id="booking-passengers-label" className={labelClassName}>
                {t("Pages.Booking.form.passengers")}
              </p>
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
          </div>
          <p className="-mt-1 text-[13px] text-foreground-2">
            {t(`Pages.Booking.form.seatsLeft.${pilot}`, { count: seats })}
          </p>
          <FieldError
            className="text-[13px] text-destructive"
            errors={[errors.passengers]}
          />
        </Card>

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

              return (
                <button
                  key={mode}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => {
                    set("pilot", mode);
                    const max = seatsFor(mode);
                    if (passengers > max) set("passengers", Math.max(1, max));
                  }}
                  className={cn(
                    "flex cursor-pointer flex-col gap-1.5 rounded-[18px] border p-4 text-start outline-none transition-colors focus-visible:ring-2 focus-visible:ring-primary/55",
                    active
                      ? "border-primary bg-foreground/5"
                      : "border-border hover:border-foreground/30",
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
                {t("Pages.Booking.form.selfFlyNote")}
              </p>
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
            </div>
          )}
        </Card>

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
          <div className="flex flex-col gap-4 rounded-[18px] border border-border p-4 sm:p-5">
            <h3 className="font-big-shoulders text-[20px] font-extrabold">
              {t("Pages.Booking.form.leadPassenger")}
            </h3>
            <p className="text-[14px]">
              {t("Pages.Booking.form.fromProfile")}{" "}
              <Link href="/profile" className={linkClassName}>
                {t("Pages.Booking.form.editProfile")}
              </Link>
            </p>

            <div className="grid grid-cols-1 items-start gap-3 md:grid-cols-3">
              <LabeledField
                id="booking-full-name"
                label={t("Pages.Booking.form.fullName")}
                error={errors.fullName}
              >
                <Input
                  id="booking-full-name"
                  autoComplete="name"
                  aria-invalid={!!errors.fullName}
                  {...register("fullName")}
                  className={cn(
                    controlClassName,
                    "h-12 bg-foreground/5 text-[15px] md:text-[15px]",
                  )}
                />
              </LabeledField>
              <LabeledField
                id="booking-id-number"
                label={t("Pages.Booking.form.idNumber")}
                error={errors.idNumber}
              >
                <Input
                  id="booking-id-number"
                  autoComplete="off"
                  placeholder={t("Pages.Booking.form.idPlaceholder")}
                  aria-invalid={!!errors.idNumber}
                  aria-describedby="booking-id-hint"
                  {...register("idNumber")}
                  className={cn(
                    controlClassName,
                    "h-12 bg-foreground/5 text-[15px] md:text-[15px]",
                  )}
                />
                <p
                  id="booking-id-hint"
                  className="text-[12px] leading-relaxed text-foreground-2"
                >
                  {t("Pages.Booking.form.idHint")}
                </p>
              </LabeledField>
              <LabeledField
                id="booking-phone"
                label={t("Pages.Booking.form.phone")}
                error={errors.phone}
              >
                <Input
                  id="booking-phone"
                  type="tel"
                  dir="ltr"
                  autoComplete="tel"
                  placeholder="+971 5X XXX XXXX"
                  aria-invalid={!!errors.phone}
                  {...register("phone")}
                  className={cn(
                    controlClassName,
                    "h-12 bg-foreground/5 text-[15px] md:text-[15px] rtl:text-end",
                  )}
                />
              </LabeledField>
            </div>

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
          </div>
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
