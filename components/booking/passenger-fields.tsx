"use client";

import { ShieldCheck } from "lucide-react";
import { useTranslations } from "next-intl";
import { DATE_PATTERN } from "@/lib/time";
import { useWatch, type UseFormReturn } from "react-hook-form";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import { useToday } from "@/hooks/use-today";
import { ageOn, passengerAgeRules } from "@/lib/passenger-age";
import {
  WEIGHT_MAX_KG,
  WEIGHT_MIN_KG,
  type BookingValues,
} from "@/lib/validations/booking";
import { useBusinessSettings } from "@/components/reusable/business-settings-provider";
import { Input } from "@/components/ui/input";
import LabeledField, {
  controlClassName,
} from "@/components/reusable/labeled-field";

const inputClassName = cn(
  controlClassName,
  "h-12 bg-foreground/5 text-[15px] md:text-[15px]",
);
const linkClassName =
  "font-semibold text-primary underline underline-offset-4 hover:no-underline";

// One passenger's box. The lead (index 0) is the signed-in user: their
// details come from the profile, and the contact phone sits with them.
export default function PassengerFields({
  form,
  index,
}: {
  form: UseFormReturn<BookingValues>;
  index: number;
}) {
  const t = useTranslations("Pages.Booking");
  const today = useToday();
  const { minAge, guardianUnder } = passengerAgeRules(
    useBusinessSettings().booking,
  );
  const {
    control,
    register,
    formState: { errors },
  } = form;
  const [flightDate, dateOfBirth] = useWatch({
    control,
    name: ["date", `travellers.${index}.dateOfBirth`],
  });
  const lead = index === 0;
  const fieldErrors = errors.travellers?.[index];
  const id = (name: string) => `booking-passenger-${index}-${name}`;

  // Counted on the flight date, or today until one is picked. Too young
  // shows as the date of birth's error instead (the form's schema).
  const onDate = flightDate || today;
  const age =
    onDate && DATE_PATTERN.test(dateOfBirth)
      ? ageOn(dateOfBirth, onDate)
      : null;
  const needsGuardian =
    age !== null && age >= Math.max(minAge, 0) && age < guardianUnder;
  // The minimum doubles as the error's text, so it steps aside for errors.
  const showMinAge = minAge > 0 && !fieldErrors?.dateOfBirth;
  const dobHints = [
    showMinAge && id("dob-hint"),
    needsGuardian && id("guardian"),
  ].filter(Boolean);

  return (
    <fieldset className="flex flex-col gap-4 rounded-[18px] border border-border p-4 sm:p-5">
      <legend className="sr-only">
        {lead ? t("form.leadPassenger") : t("form.passenger", { number: index + 1 })}
      </legend>
      <h3
        aria-hidden="true"
        className="font-big-shoulders text-[20px] font-extrabold"
      >
        {lead ? t("form.leadPassenger") : t("form.passenger", { number: index + 1 })}
      </h3>
      {lead && (
        <p className="text-[14px]">
          {t("form.fromProfile")}{" "}
          <Link href="/profile" className={linkClassName}>
            {t("form.editProfile")}
          </Link>
        </p>
      )}

      <div className="grid grid-cols-1 items-start gap-3 md:grid-cols-2">
        <LabeledField
          id={id("name")}
          label={t("form.fullName")}
          error={fieldErrors?.name}
        >
          <Input
            id={id("name")}
            autoComplete={lead ? "name" : "off"}
            aria-invalid={!!fieldErrors?.name}
            {...register(`travellers.${index}.name`)}
            className={inputClassName}
          />
        </LabeledField>
        <LabeledField
          id={id("id-number")}
          label={t("form.idNumber")}
          error={fieldErrors?.idNumber}
        >
          <Input
            id={id("id-number")}
            autoComplete="off"
            placeholder={t("form.idPlaceholder")}
            aria-invalid={!!fieldErrors?.idNumber}
            aria-describedby={lead ? id("id-hint") : undefined}
            {...register(`travellers.${index}.idNumber`)}
            className={inputClassName}
          />
          {lead && (
            <p
              id={id("id-hint")}
              className="text-[12px] leading-relaxed text-foreground-2"
            >
              {t("form.idHint")}
            </p>
          )}
        </LabeledField>
        <LabeledField
          id={id("dob")}
          label={t("form.dateOfBirth")}
          error={fieldErrors?.dateOfBirth}
        >
          <Input
            id={id("dob")}
            type="date"
            max={today || undefined}
            autoComplete={lead ? "bday" : "off"}
            aria-invalid={!!fieldErrors?.dateOfBirth}
            aria-describedby={dobHints.join(" ") || undefined}
            {...register(`travellers.${index}.dateOfBirth`)}
            className={cn(inputClassName, "scheme-dark")}
          />
          {showMinAge && (
            <p
              id={id("dob-hint")}
              className="text-[12px] leading-relaxed text-foreground-2"
            >
              {t("validation.minAge", { age: minAge })}
            </p>
          )}
          {needsGuardian && (
            <p
              id={id("guardian")}
              className="flex items-start gap-1.5 text-[12px] leading-relaxed text-foreground"
            >
              <ShieldCheck
                className="mt-0.5 size-3.5 shrink-0 text-primary"
                aria-hidden="true"
              />
              {t("form.guardianWaiver")}
            </p>
          )}
        </LabeledField>
        <LabeledField
          id={id("weight")}
          label={t("form.weight")}
          error={fieldErrors?.weightKg}
        >
          <Input
            id={id("weight")}
            type="number"
            inputMode="decimal"
            min={WEIGHT_MIN_KG}
            max={WEIGHT_MAX_KG}
            placeholder={t("form.weightPlaceholder")}
            aria-invalid={!!fieldErrors?.weightKg}
            aria-describedby={id("weight-hint")}
            {...register(`travellers.${index}.weightKg`)}
            className={inputClassName}
          />
          <p
            id={id("weight-hint")}
            className="text-[12px] leading-relaxed text-foreground-2"
          >
            {t("form.weightHint")}
          </p>
        </LabeledField>
        {lead && (
          <LabeledField
            id="booking-phone"
            label={t("form.phone")}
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
              className={cn(inputClassName, "rtl:text-end")}
            />
          </LabeledField>
        )}
      </div>
    </fieldset>
  );
}
