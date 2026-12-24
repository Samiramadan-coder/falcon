"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import { Minus, Plane, Plus, Wallet } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import {
  useWatch,
  type FieldError as FieldErrorType,
  type UseFormReturn,
} from "react-hook-form";
import { cn, formatAed, formatAmount } from "@/lib/utils";
import { giftConfig } from "@/constants/gift";
import type { Locale } from "@/i18n/routing";
import type { GiftAircraftOption, GiftRouteOption } from "@/types/gift";
import { useToday } from "@/hooks/use-today";
import { todayIso, type GiftValues } from "@/lib/validations/gift";
import { Input } from "@/components/ui/input";
import { FieldError } from "@/components/ui/field";
import SubmitBtn from "@/components/reusable/submit-btn";
import LabeledField, {
  controlClassName,
} from "@/components/reusable/labeled-field";
import { useBusinessSettings } from "@/components/reusable/business-settings-provider";
import { toAed } from "@/lib/business-settings-shared";
import OptionCard from "./option-card";

const legendClassName = "mb-4 text-[15px] font-medium text-primary";
// The gift form uses pill controls: taller, rounder and a size smaller than
// the shared LabeledField default.
const pillControlClassName = cn(
  controlClassName,
  "h-14 rounded-full text-[16px] md:text-[16px]",
);
const fieldLabelClassName = "text-[14px] font-normal";
const counterClassName =
  "inline-flex size-11 cursor-pointer items-center justify-center rounded-full border border-border outline-none hover:bg-foreground/10 focus-visible:ring-2 focus-visible:ring-primary/55 disabled:cursor-not-allowed disabled:opacity-40";

// The most seats one voucher can hold: the route's aircraft, within our cap.
const maxSeatsFor = (route: GiftRouteOption | undefined) =>
  Math.max(1, Math.min(route?.seats ?? 1, giftConfig.maxSeats));

// An hourly voucher: the aircraft, then its hours (within the aircraft's
// range). Always flown by a Falcons pilot, whose fee is in the hourly price.
function HourlyFields({
  aircraft,
  aircraftId,
  hours,
  error,
  price,
  onAircraft,
  onHours,
}: {
  aircraft: GiftAircraftOption[];
  aircraftId: number;
  hours: number;
  error: FieldErrorType | undefined;
  price: (amount: number) => string;
  onAircraft: (option: GiftAircraftOption) => void;
  onHours: (hours: number) => void;
}) {
  const t = useTranslations();
  const locale = useLocale() as Locale;
  const { tax } = useBusinessSettings();
  const selected = aircraft.find((option) => option.id === aircraftId);
  const perHour = (option: GiftAircraftOption) =>
    toAed(option.hourlyPrice) + toAed(option.pilotFeePerHour);
  const minHours = selected?.minHours ?? 1;
  const maxHours = selected?.maxHours ?? 1;

  return (
    <>
      <div
        role="radiogroup"
        aria-label={t("Pages.GiftAFlight.form.aircraftLabel")}
        className="grid grid-cols-1 gap-3 sm:grid-cols-2"
      >
        {aircraft.map((option) => (
          <OptionCard
            key={option.id}
            active={aircraftId === option.id}
            onSelect={() => onAircraft(option)}
            className="flex items-center gap-3 rounded-[20px] p-3 pe-12"
          >
            <span className="relative flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-[14px] border border-border bg-foreground/5">
              {option.cover ? (
                <Image
                  src={option.cover}
                  alt=""
                  fill
                  sizes="64px"
                  className="object-cover"
                />
              ) : (
                <Plane
                  className="size-6 text-foreground-2"
                  aria-hidden="true"
                />
              )}
            </span>
            <span className="flex min-w-0 flex-col gap-0.5">
              <span className="truncate text-[15px] font-bold">
                {option.name[locale]}
              </span>
              <span className="text-[13px] text-foreground-2">
                {t("Pages.GiftAFlight.form.hourMeta", {
                  price: price(perHour(option)),
                })}
              </span>
            </span>
          </OptionCard>
        ))}
      </div>
      {aircraft.length === 0 && (
        <p className="rounded-[20px] border border-dashed border-border p-4 text-[14px] text-foreground-2">
          {t("Pages.GiftAFlight.form.noAircraft")}
        </p>
      )}
      <FieldError className="text-[14px]" errors={[error]} />

      <div className="flex items-center justify-between gap-4 rounded-[20px] border border-border bg-card p-4">
        <div className="flex flex-col">
          <span id="gift-hours-label" className="text-[15px] font-bold">
            {t("Pages.GiftAFlight.form.hoursLabel")}
          </span>
          <span className="text-[13px] text-foreground-2">
            {t(
              tax.prices_include_vat
                ? "Pages.GiftAFlight.form.includingVat"
                : "Pages.GiftAFlight.form.beforeVat",
              { price: price(selected ? perHour(selected) * hours : 0) },
            )}
          </span>
        </div>
        <div
          role="group"
          aria-labelledby="gift-hours-label"
          className="flex items-center gap-3"
        >
          <button
            type="button"
            aria-label={t("Pages.GiftAFlight.form.fewerHours")}
            disabled={!selected || hours <= minHours}
            onClick={() => onHours(Math.max(minHours, hours - 1))}
            className={counterClassName}
          >
            <Minus className="size-4.5" aria-hidden="true" />
          </button>
          <span
            aria-live="polite"
            className="min-w-14 text-center text-[17px] font-bold"
          >
            {t("Pages.Booking.form.hours", { count: hours })}
          </span>
          <button
            type="button"
            aria-label={t("Pages.GiftAFlight.form.moreHours")}
            disabled={!selected || hours >= maxHours}
            onClick={() => onHours(Math.min(maxHours, hours + 1))}
            className={counterClassName}
          >
            <Plus className="size-4.5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </>
  );
}

export default function GiftForm({
  form,
  routes,
  aircraft,
  onSubmit,
}: {
  form: UseFormReturn<GiftValues>;
  routes: GiftRouteOption[];
  aircraft: GiftAircraftOption[];
  onSubmit: (values: GiftValues) => void;
}) {
  const t = useTranslations();
  const locale = useLocale() as Locale;
  const today = useToday();
  const { gifts, tax } = useBusinessSettings();
  const presets = useMemo(() => gifts.value_presets.map(toAed), [gifts]);
  const minAmountAed = toAed(gifts.value_min);
  const maxAmountAed = toAed(gifts.value_max);
  const messageMax = gifts.message_max_chars;
  const {
    control,
    register,
    setValue,
    handleSubmit,
    formState: { errors, isSubmitted },
  } = form;
  const [
    type,
    amountAed,
    product,
    trialRouteId,
    seats,
    aircraftId,
    hours,
    message,
    deliveryMode,
    deliverOn,
  ] = useWatch({
    control,
    name: [
      "type",
      "amountAed",
      "product",
      "trialRouteId",
      "seats",
      "aircraftId",
      "hours",
      "message",
      "deliveryMode",
      "deliverOn",
    ],
  });
  // The free-text amount, kept apart from the presets so picking a preset
  // clears it.
  const [otherAmount, setOtherAmount] = useState(() =>
    presets.includes(amountAed) ? "" : String(amountAed),
  );

  // Re-check once the form has been submitted so errors clear as you fix them.
  const set = <K extends keyof GiftValues>(name: K, value: GiftValues[K]) =>
    setValue(name, value as never, { shouldValidate: isSubmitted });

  const price = (amount: number) =>
    t("Pages.GiftAFlight.formPrice", { amount: formatAed(amount) });
  const route = routes.find((option) => option.id === trialRouteId);
  const maxSeats = maxSeatsFor(route);

  return (
    <form
      noValidate
      className="flex min-w-0 flex-col gap-8"
      onSubmit={handleSubmit(onSubmit, (invalid) => {
        // The amount isn't a registered input, so focus it by hand.
        if (invalid.amountAed) document.getElementById("gift-amount")?.focus();
      })}
    >
      <fieldset className="flex flex-col gap-4">
        <legend className={legendClassName}>
          {t("Pages.GiftAFlight.form.typeLegend")}
        </legend>
        <div
          role="radiogroup"
          aria-label={t("Pages.GiftAFlight.form.typeLabel")}
          className="grid grid-cols-1 gap-4 md:grid-cols-2"
        >
          {(["value", "experience"] as const).map((option) => {
            const Icon = option === "value" ? Wallet : Plane;

            return (
              <OptionCard
                key={option}
                active={type === option}
                onSelect={() => set("type", option)}
                className="flex min-h-45 flex-col gap-3 rounded-[28px] p-6"
              >
                <Icon className="size-7 text-primary" aria-hidden="true" />
                <span className="font-big-shoulders text-[24px] font-extrabold leading-tight rtl:leading-[1.3]">
                  {t(`Pages.GiftAFlight.form.types.${option}.title`)}
                </span>
                <span className="text-pretty text-[15px] leading-relaxed text-foreground-2">
                  {t(`Pages.GiftAFlight.form.types.${option}.description`)}
                </span>
              </OptionCard>
            );
          })}
        </div>
      </fieldset>

      {type === "value" ? (
        <fieldset className="flex flex-col gap-4">
          <legend className={legendClassName}>
            {t("Pages.GiftAFlight.form.amountLegend")}
          </legend>
          <div
            role="radiogroup"
            aria-label={t("Pages.GiftAFlight.form.amountLegend")}
            className="grid grid-cols-2 gap-3 sm:grid-cols-4"
          >
            {presets.map((preset) => (
              <OptionCard
                key={preset}
                active={amountAed === preset && otherAmount === ""}
                onSelect={() => {
                  setOtherAmount("");
                  set("amountAed", preset);
                }}
                className="flex h-14 items-center justify-center rounded-full px-3"
              >
                <span className="text-[16px] font-bold">{price(preset)}</span>
              </OptionCard>
            ))}

            <div className="flex flex-col">
              <label htmlFor="gift-amount" className="sr-only">
                {t("Pages.GiftAFlight.form.otherAmount")}
              </label>
              <Input
                id="gift-amount"
                type="number"
                inputMode="decimal"
                step={0.01}
                min={minAmountAed}
                max={maxAmountAed}
                value={otherAmount}
                placeholder={t("Pages.GiftAFlight.form.otherAmount")}
                aria-invalid={!!errors.amountAed}
                aria-describedby={
                  errors.amountAed ? "gift-amount-error" : undefined
                }
                onChange={(event) => {
                  setOtherAmount(event.target.value);
                  // The API takes fils, so keep them: 150.50 is AED 150.50.
                  set(
                    "amountAed",
                    Math.round(Number(event.target.value) * 100) / 100 || 0,
                  );
                }}
                className={pillControlClassName}
              />
            </div>
          </div>
          <p className="text-[14px] text-foreground-2/80">
            {t("Pages.GiftAFlight.form.amountNote", {
              min: formatAmount(minAmountAed),
            })}
          </p>
          <FieldError
            id="gift-amount-error"
            className="text-[14px]"
            errors={[errors.amountAed]}
          />
        </fieldset>
      ) : (
        <fieldset className="flex flex-col gap-4">
          <legend className={legendClassName}>
            {t(
              product === "hourly"
                ? "Pages.GiftAFlight.form.hourlyLegend"
                : "Pages.GiftAFlight.form.routeLegend",
            )}
          </legend>
          <div
            role="radiogroup"
            aria-label={t("Pages.GiftAFlight.form.productLabel")}
            className="grid grid-cols-1 gap-3 sm:grid-cols-2"
          >
            {(["trial", "hourly"] as const).map((option) => (
              <OptionCard
                key={option}
                active={product === option}
                onSelect={() => set("product", option)}
                className="flex min-h-18 flex-col justify-center gap-0.5 rounded-[20px] px-4 py-3"
              >
                <span className="text-[15px] font-bold">
                  {t(`Pages.GiftAFlight.form.products.${option}.title`)}
                </span>
                <span className="text-[13px] text-foreground-2">
                  {t(`Pages.GiftAFlight.form.products.${option}.description`)}
                </span>
              </OptionCard>
            ))}
          </div>

          {product === "hourly" ? (
            <HourlyFields
              aircraft={aircraft}
              aircraftId={aircraftId}
              hours={hours}
              error={errors.aircraftId}
              price={price}
              onAircraft={(option) => {
                set("aircraftId", option.id);
                // Keep the hours within the new aircraft's range.
                set(
                  "hours",
                  Math.min(Math.max(hours, option.minHours), option.maxHours),
                );
              }}
              onHours={(value) => set("hours", value)}
            />
          ) : (
            <>
              <div
                role="radiogroup"
                aria-label={t("Pages.GiftAFlight.form.routeLabel")}
                className="grid grid-cols-1 gap-3 sm:grid-cols-2"
              >
                {routes.map((option) => (
                  <OptionCard
                    key={option.id}
                    active={trialRouteId === option.id}
                    onSelect={() => {
                      set("trialRouteId", option.id);
                      // A smaller aircraft can't hold the seats picked before.
                      set("seats", Math.min(seats, maxSeatsFor(option)));
                    }}
                    className="flex items-center gap-3 rounded-[20px] p-3 pe-12"
                  >
                    <span className="relative flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-[14px] border border-border bg-foreground/5">
                      {option.cover ? (
                        <Image
                          src={option.cover}
                          alt=""
                          fill
                          sizes="64px"
                          className="object-cover"
                        />
                      ) : (
                        <Plane
                          className="size-6 text-foreground-2"
                          aria-hidden="true"
                        />
                      )}
                    </span>
                    <span className="flex min-w-0 flex-col gap-0.5">
                      <span className="truncate text-[15px] font-bold">
                        {option.name[locale]}
                      </span>
                      <span className="text-[13px] text-foreground-2">
                        {t("Pages.GiftAFlight.form.flightMeta", {
                          minutes: option.durationMinutes,
                          price: price(toAed(option.seatPrice)),
                        })}
                      </span>
                    </span>
                  </OptionCard>
                ))}
              </div>
              {routes.length === 0 && (
                <p className="rounded-[20px] border border-dashed border-border p-4 text-[14px] text-foreground-2">
                  {t("Pages.GiftAFlight.form.noRoutes")}
                </p>
              )}
              <FieldError
                className="text-[14px]"
                errors={[errors.trialRouteId]}
              />

              <div className="flex items-center justify-between gap-4 rounded-[20px] border border-border bg-card p-4">
                <div className="flex flex-col">
                  <span id="gift-seats-label" className="text-[15px] font-bold">
                    {t("Pages.GiftAFlight.form.seatsLabel")}
                  </span>
                  <span className="text-[13px] text-foreground-2">
                    {t(
                      tax.prices_include_vat
                        ? "Pages.GiftAFlight.form.includingVat"
                        : "Pages.GiftAFlight.form.beforeVat",
                      {
                        price: price(
                          route ? toAed(route.seatPrice) * seats : 0,
                        ),
                      },
                    )}
                  </span>
                </div>
                <div
                  role="group"
                  aria-labelledby="gift-seats-label"
                  className="flex items-center gap-3"
                >
                  <button
                    type="button"
                    aria-label={t("Pages.GiftAFlight.form.fewerSeats")}
                    disabled={seats <= 1}
                    onClick={() => set("seats", Math.max(1, seats - 1))}
                    className={counterClassName}
                  >
                    <Minus className="size-4.5" aria-hidden="true" />
                  </button>
                  <span
                    aria-live="polite"
                    className="min-w-8 text-center text-[20px] font-bold"
                  >
                    {seats}
                  </span>
                  <button
                    type="button"
                    aria-label={t("Pages.GiftAFlight.form.moreSeats")}
                    disabled={seats >= maxSeats}
                    onClick={() => set("seats", Math.min(maxSeats, seats + 1))}
                    className={counterClassName}
                  >
                    <Plus className="size-4.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </>
          )}
        </fieldset>
      )}

      <fieldset className="flex flex-col gap-4">
        <legend className={legendClassName}>
          {t("Pages.GiftAFlight.form.detailsLegend")}
        </legend>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <LabeledField
            id="gift-recipient-name"
            labelClassName={fieldLabelClassName}
            label={t("Pages.GiftAFlight.form.recipientName")}
            error={errors.recipientName}
          >
            <Input
              id="gift-recipient-name"
              autoComplete="off"
              aria-invalid={!!errors.recipientName}
              className={pillControlClassName}
              {...register("recipientName")}
            />
          </LabeledField>

          <LabeledField
            id="gift-recipient-email"
            labelClassName={fieldLabelClassName}
            label={t("Pages.GiftAFlight.form.recipientEmail")}
            error={errors.recipientEmail}
          >
            <Input
              id="gift-recipient-email"
              type="email"
              dir="ltr"
              autoComplete="off"
              aria-invalid={!!errors.recipientEmail}
              className={cn(pillControlClassName, "text-start")}
              {...register("recipientEmail")}
            />
          </LabeledField>

          <LabeledField
            id="gift-recipient-phone"
            labelClassName={fieldLabelClassName}
            label={t("Pages.GiftAFlight.form.recipientPhone")}
          >
            <Input
              id="gift-recipient-phone"
              type="tel"
              dir="ltr"
              autoComplete="off"
              className={cn(pillControlClassName, "text-start")}
              {...register("recipientPhone")}
            />
          </LabeledField>

          <LabeledField
            id="gift-sender-name"
            labelClassName={fieldLabelClassName}
            label={t("Pages.GiftAFlight.form.senderName")}
            error={errors.senderName}
          >
            <Input
              id="gift-sender-name"
              autoComplete="name"
              aria-invalid={!!errors.senderName}
              className={pillControlClassName}
              {...register("senderName")}
            />
          </LabeledField>
        </div>

        <LabeledField
          id="gift-message"
          labelClassName={fieldLabelClassName}
          label={t("Pages.GiftAFlight.form.message")}
        >
          <textarea
            id="gift-message"
            rows={3}
            maxLength={messageMax}
            className={cn(
              pillControlClassName,
              "h-auto resize-none rounded-[28px] px-5 py-4 leading-relaxed",
            )}
            {...register("message")}
          />
          <span
            aria-live="polite"
            className="text-end text-[13px] text-foreground-2/80"
          >
            {message.length}/{messageMax}
          </span>
        </LabeledField>
      </fieldset>

      <fieldset className="flex flex-col gap-4">
        <legend className={legendClassName}>
          {t("Pages.GiftAFlight.form.deliveryLegend")}
        </legend>
        <div
          role="radiogroup"
          aria-label={t("Pages.GiftAFlight.form.deliveryLegend")}
          className="grid grid-cols-1 gap-3 sm:grid-cols-2"
        >
          {(["now", "date"] as const).map((mode) => (
            <OptionCard
              key={mode}
              active={deliveryMode === mode}
              onSelect={() => {
                set("deliveryMode", mode);
                set("deliverOn", mode === "now" ? "" : deliverOn || todayIso());
              }}
              className="flex min-h-18 flex-col justify-center gap-0.5 rounded-[20px] px-4 py-3"
            >
              <span className="text-[15px] font-bold">
                {t(`Pages.GiftAFlight.form.delivery.${mode}.title`)}
              </span>
              <span className="text-[13px] text-foreground-2">
                {t(`Pages.GiftAFlight.form.delivery.${mode}.description`)}
              </span>
            </OptionCard>
          ))}
        </div>

        {deliveryMode === "date" && (
          <LabeledField
            id="gift-deliver-on"
            labelClassName={fieldLabelClassName}
            label={t("Pages.GiftAFlight.form.deliverOn")}
            error={errors.deliverOn}
          >
            <Input
              id="gift-deliver-on"
              type="date"
              min={today || undefined}
              aria-invalid={!!errors.deliverOn}
              className={cn(pillControlClassName, "sm:max-w-70")}
              {...register("deliverOn")}
            />
          </LabeledField>
        )}
      </fieldset>

      <SubmitBtn
        label={t("Pages.GiftAFlight.form.submit")}
        className="h-14 px-8 text-[16px] hover:brightness-110 sm:w-fit"
      />
    </form>
  );
}
