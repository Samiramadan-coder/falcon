"use client";

import { useTranslations } from "next-intl";
import type { UseFormReturn } from "react-hook-form";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import { useToday } from "@/hooks/use-today";
import {
  WEIGHT_MAX_KG,
  WEIGHT_MIN_KG,
  type BookingValues,
} from "@/lib/validations/booking";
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
  const t = useTranslations("Pages.Booking.form");
  const today = useToday();
  const {
    register,
    formState: { errors },
  } = form;
  const lead = index === 0;
  const fieldErrors = errors.travellers?.[index];
  const id = (name: string) => `booking-passenger-${index}-${name}`;

  return (
    <fieldset className="flex flex-col gap-4 rounded-[18px] border border-border p-4 sm:p-5">
      <legend className="sr-only">
        {lead ? t("leadPassenger") : t("passenger", { number: index + 1 })}
      </legend>
      <h3
        aria-hidden="true"
        className="font-big-shoulders text-[20px] font-extrabold"
      >
        {lead ? t("leadPassenger") : t("passenger", { number: index + 1 })}
      </h3>
      {lead && (
        <p className="text-[14px]">
          {t("fromProfile")}{" "}
          <Link href="/profile" className={linkClassName}>
            {t("editProfile")}
          </Link>
        </p>
      )}

      <div className="grid grid-cols-1 items-start gap-3 md:grid-cols-2">
        <LabeledField
          id={id("name")}
          label={t("fullName")}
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
          label={t("idNumber")}
          error={fieldErrors?.idNumber}
        >
          <Input
            id={id("id-number")}
            autoComplete="off"
            placeholder={t("idPlaceholder")}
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
              {t("idHint")}
            </p>
          )}
        </LabeledField>
        <LabeledField
          id={id("dob")}
          label={t("dateOfBirth")}
          error={fieldErrors?.dateOfBirth}
        >
          <Input
            id={id("dob")}
            type="date"
            max={today || undefined}
            autoComplete={lead ? "bday" : "off"}
            aria-invalid={!!fieldErrors?.dateOfBirth}
            {...register(`travellers.${index}.dateOfBirth`)}
            className={cn(inputClassName, "scheme-dark")}
          />
        </LabeledField>
        <LabeledField
          id={id("weight")}
          label={t("weight")}
          error={fieldErrors?.weightKg}
        >
          <Input
            id={id("weight")}
            type="number"
            inputMode="decimal"
            min={WEIGHT_MIN_KG}
            max={WEIGHT_MAX_KG}
            placeholder={t("weightPlaceholder")}
            aria-invalid={!!fieldErrors?.weightKg}
            aria-describedby={id("weight-hint")}
            {...register(`travellers.${index}.weightKg`)}
            className={inputClassName}
          />
          <p
            id={id("weight-hint")}
            className="text-[12px] leading-relaxed text-foreground-2"
          >
            {t("weightHint")}
          </p>
        </LabeledField>
        {lead && (
          <LabeledField
            id="booking-phone"
            label={t("phone")}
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
