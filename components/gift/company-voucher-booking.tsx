"use client";

import { useMemo, useState } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { useFormatter, useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { cn } from "@/lib/utils";
import { formatDate } from "@/lib/time";
import { NOTES_MAX } from "@/constants/booking";
import { useToday } from "@/hooks/use-today";
import { passengerAgeRules, passengerLimits } from "@/lib/passenger-age";
import { redeemVoucherFlight } from "@/lib/api/company-vouchers";
import {
  bookingSchema,
  emptyTraveller,
  type BookingValues,
} from "@/lib/validations/booking";
import { Checkbox } from "@/components/ui/checkbox";
import { FieldError } from "@/components/ui/field";
import LabeledField, {
  controlClassName,
} from "@/components/reusable/labeled-field";
import PassengerLimitsLine from "@/components/reusable/passenger-limits-line";
import SubmitBtn from "@/components/reusable/submit-btn";
import { useBusinessSettings } from "@/components/reusable/business-settings-provider";
import BookingCalendar from "@/components/booking/booking-calendar";
import BookingDone from "@/components/booking/booking-done";
import PassengerFields from "@/components/booking/passenger-fields";
import TimeSlots from "@/components/booking/time-slots";
import { passengerErrorsFrom } from "@/components/booking/booking-request";
import { useMoney } from "@/components/booking/use-money";
import SectionCard from "@/components/business/section-card";
import type { Booking } from "@/types/bookings";
import type { VoucherLookup, VoucherRoute } from "@/types/company-voucher";

// A voucher is one seat with a Falcons pilot, for the route's own duration.
const LIMITS = { minHours: 1, maxHours: 1, seatsWithPilot: 1, seatsSelfFly: 1 };

// The departure went, or the day is out of vouchers: another time is needed.
const SLOT_ERRORS = ["slot_unavailable", "voucher_day_full"];

// Books the flight a company voucher is for, at AED 0: the route when it
// covers more than one, a departure up to the voucher's last day, and who
// flies.
export default function CompanyVoucherBooking({
  voucher,
  routes,
  lead,
}: {
  voucher: VoucherLookup;
  // At least one.
  routes: VoucherRoute[];
  lead: {
    fullName: string;
    phone: string;
    dateOfBirth: string | null;
    idNumber: string;
  };
}) {
  const t = useTranslations();
  const format = useFormatter();
  const locale = useLocale() as Locale;
  const money = useMoney();
  const today = useToday();
  const { booking: rules } = useBusinessSettings();
  const { minAge } = passengerAgeRules(rules);
  const limits = passengerLimits(rules);

  const [route, setRoute] = useState(routes[0]);
  const [booking, setBooking] = useState<Booking | null>(null);
  const [error, setError] = useState<string>();
  // Remounts the times, so they load again after one was refused.
  const [timesKey, setTimesKey] = useState(0);

  const schema = useMemo(() => bookingSchema(t, LIMITS, minAge), [t, minAge]);
  const form = useForm<BookingValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      date: "",
      time: "",
      hours: 1,
      pilot: "with_pilot",
      passengers: 1,
      addOns: [],
      notes: "",
      travellers: [
        {
          ...emptyTraveller(),
          name: lead.fullName,
          dateOfBirth: lead.dateOfBirth ?? "",
          idNumber: lead.idNumber,
        },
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
    formState: { errors, isSubmitting },
  } = form;
  const date = useWatch({ control, name: "date" });

  const pickRoute = (next: VoucherRoute) => {
    if (next.id === route.id) return;
    setRoute(next);
    // Each route has its own departures.
    setValue("time", "");
  };

  const book = async (values: BookingValues) => {
    setError(undefined);
    const [traveller] = values.travellers;
    const result = await redeemVoucherFlight(voucher.code, {
      trialRouteId: route.id,
      date: values.date,
      time: values.time,
      passenger: {
        name: traveller.name,
        idNumber: traveller.idNumber,
        dateOfBirth: traveller.dateOfBirth,
        weightKg: traveller.weightKg ? Number(traveller.weightKg) : null,
      },
      waiverAccepted: values.waiver,
      notes: values.notes,
    }).catch(() => null);

    if (!result) {
      setError(t("Auth.Common.genericError"));
      return;
    }
    if (!result.ok) {
      const passengerErrors = passengerErrorsFrom(result);
      passengerErrors.forEach(({ index, field, message }, position) =>
        form.setError(
          `travellers.${index}.${field}`,
          { type: "server", message },
          { shouldFocus: position === 0 },
        ),
      );
      if (passengerErrors.length > 0) return;

      if (result.code && SLOT_ERRORS.includes(result.code)) {
        setValue("time", "");
        setTimesKey((key) => key + 1);
      }
      setError(result.message);
      toast.error(result.message);
      return;
    }
    setBooking(result.data);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  if (booking) {
    return (
      <BookingDone booking={booking} voucherCompany={voucher.company?.name} />
    );
  }

  return (
    <form
      noValidate
      onSubmit={handleSubmit(book)}
      className="flex min-w-0 flex-col gap-5"
    >
      <p className="text-foreground-2">
        {t("Pages.GiftRedeem.company.bookDescription")}
      </p>
      {routes.length > 1 && (
        <SectionCard
          id="voucher-route"
          title={t("Pages.GiftRedeem.company.route")}
        >
          <div
            role="radiogroup"
            aria-labelledby="voucher-route"
            className="grid grid-cols-1 gap-3 sm:grid-cols-2"
          >
            {routes.map((item) => {
              const active = item.id === route.id;

              return (
                <button
                  key={item.id}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => pickRoute(item)}
                  className={cn(
                    "flex cursor-pointer flex-col gap-1 rounded-[18px] border p-4 text-start outline-none transition-colors focus-visible:ring-2 focus-visible:ring-primary/55",
                    active
                      ? "border-primary bg-foreground/5"
                      : "border-border hover:border-foreground/30",
                  )}
                >
                  <span className="text-[15px] font-bold">
                    {item.name[locale]}
                  </span>
                  <span className="text-[14px] text-foreground-2">
                    {t("Pages.MyBookings.minutes", {
                      count: item.duration_minutes,
                    })}
                  </span>
                </button>
              );
            })}
          </div>
        </SectionCard>
      )}

      <SectionCard
        id="voucher-date"
        title={t("Pages.Booking.form.dateTime")}
        description={t("Pages.GiftRedeem.company.flyBy", {
          date: formatDate(format, voucher.expires_on, { dateStyle: "medium" }),
        })}
      >
        <Controller
          control={control}
          name="date"
          render={({ field, fieldState }) => (
            <div className="flex flex-col gap-2">
              <BookingCalendar
                value={field.value}
                today={today}
                maxDate={voucher.expires_on}
                invalid={!!fieldState.error}
                describedBy={
                  fieldState.error ? "voucher-date-error" : undefined
                }
                onChange={(value) => {
                  field.onChange(value);
                  setValue("time", "");
                }}
              />
              <FieldError
                id="voucher-date-error"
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
                key={timesKey}
                slug={route.slug}
                trialRoute={route.slug}
                date={date}
                hours={1}
                value={field.value}
                invalid={!!fieldState.error}
                describedBy={
                  fieldState.error ? "voucher-time-error" : undefined
                }
                onChange={field.onChange}
              />
              <FieldError
                id="voucher-time-error"
                className="text-[13px] text-destructive"
                errors={[fieldState.error]}
              />
            </div>
          )}
        />
      </SectionCard>

      <SectionCard
        id="voucher-passenger"
        title={t("Pages.Booking.form.passengerDetails")}
      >
        {limits && <PassengerLimitsLine limits={limits} />}
        <PassengerFields form={form} index={0} />

        <LabeledField
          id="voucher-notes"
          label={t("Pages.Booking.form.notes")}
          error={errors.notes}
        >
          <textarea
            id="voucher-notes"
            rows={3}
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

        <Controller
          control={control}
          name="waiver"
          render={({ field, fieldState }) => (
            <div className="flex flex-col gap-2">
              <div className="flex items-start gap-3 text-[14px] leading-relaxed">
                <Checkbox
                  id="voucher-waiver"
                  ref={field.ref}
                  checked={field.value}
                  onCheckedChange={(checked) =>
                    field.onChange(checked === true)
                  }
                  aria-invalid={!!fieldState.error}
                  className="mt-0.5 size-5"
                />
                <label htmlFor="voucher-waiver" className="cursor-pointer">
                  {t.rich("Pages.Booking.form.waiver", {
                    link: (chunks) => (
                      <Link
                        href="/legal/waiver"
                        target="_blank"
                        className="font-semibold text-primary underline underline-offset-4 hover:no-underline"
                      >
                        {chunks}
                      </Link>
                    ),
                  })}
                </label>
              </div>
              <FieldError
                className="text-[13px] text-destructive"
                errors={[fieldState.error]}
              />
            </div>
          )}
        />
      </SectionCard>

      <section className="flex flex-col gap-4 rounded-[28px] border border-primary/60 bg-primary/10 p-6 md:p-8">
        <div className="flex items-baseline justify-between gap-4">
          <span className="text-[18px] font-bold">
            {t("Pages.Booking.done.total")}
          </span>
          <span className="font-big-shoulders text-[28px] font-extrabold text-primary">
            {money(0, "AED")}
          </span>
        </div>
        <p className="text-[14px] text-foreground-2">
          {voucher.company
            ? t("Pages.GiftRedeem.company.coveredBy", {
                company: voucher.company.name,
                code: voucher.code,
              })
            : t("Pages.GiftRedeem.company.covered", { code: voucher.code })}
        </p>
        {error && (
          <p role="alert" className="text-[14px] text-destructive">
            {error}
          </p>
        )}
        <SubmitBtn
          loading={isSubmitting}
          label={t("Pages.GiftRedeem.company.confirm")}
        />
      </section>
    </form>
  );
}
