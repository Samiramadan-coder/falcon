import {
  Controller,
  useFormContext,
  useFormState,
  useWatch,
} from "react-hook-form";

import LabeledField, {
  controlClassName,
} from "@/components/reusable/labeled-field";

import {
  useApplicationOptions,
  type ApplicationOptions,
} from "./use-application-options";

import { PathwayCard } from "./cards";
import { useTranslations } from "next-intl";
import { Input } from "@/components/ui/input";
import { ChipsQuestion, ChoiceChips } from "./fields";
import {
  fieldLabelClassName,
  type PathwayPricing,
  type Values,
} from "./shared";

// Step 1: whether the applicant holds a licence, and which. The answers
// suggest a pathway, shown at the bottom.
export default function QualificationsStep({
  pricing,
}: {
  pricing: PathwayPricing;
}) {
  const t = useTranslations("Pages.Membership.application.qualifications");
  const { control, register } = useFormContext<Values>();
  const { errors } = useFormState({ control, name: "flightHours" });
  const hasLicence = useWatch({ control, name: "hasLicence" });
  const types = useWatch({ control, name: "licenceTypes" });
  const options = useApplicationOptions();

  return (
    <div className="flex flex-col gap-6">
      <Controller
        control={control}
        name="hasLicence"
        render={({ field, fieldState }) => (
          <ChipsQuestion label={t("hasLicence")} error={fieldState.error}>
            {(labelId) => (
              <ChoiceChips
                labelledBy={labelId}
                buttonRef={field.ref}
                onTouch={field.onBlur}
                invalid={!!fieldState.error}
                options={[
                  { value: "yes", label: t("yes") },
                  { value: "no", label: t("no") },
                ]}
                selected={
                  field.value === null ? [] : [field.value ? "yes" : "no"]
                }
                onChange={([value]) => field.onChange(value === "yes")}
              />
            )}
          </ChipsQuestion>
        )}
      />

      {hasLicence && (
        <>
          <LicenceQuestions options={options} />
          <LabeledField
            id="membership-flight-hours"
            label={t("flightHours")}
            error={errors.flightHours}
            labelClassName={fieldLabelClassName}
          >
            <Input
              id="membership-flight-hours"
              type="number"
              inputMode="numeric"
              min={0}
              className={controlClassName}
              aria-invalid={!!errors.flightHours}
              {...register("flightHours")}
            />
          </LabeledField>
        </>
      )}

      {hasLicence !== null && (
        <PathwayCard hasLicence={hasLicence} types={types} pricing={pricing} />
      )}
    </div>
  );
}

// Issuing authority, licence types and aircraft categories, all multiple
// choice. Summed up for the staff in the application's notes.
function LicenceQuestions({ options }: { options: ApplicationOptions }) {
  const t = useTranslations("Pages.Membership.application.qualifications");
  const { control } = useFormContext<Values>();
  const fields = [
    {
      name: "authorities",
      label: t("authority"),
      list: options.authority,
    },
    {
      name: "licenceTypes",
      label: t("licenceType"),
      list: options.licenceType,
    },
    {
      name: "categories",
      label: t("category"),
      list: options.category,
    },
  ] as const;

  return fields.map(({ name, label, list }) => (
    <Controller
      key={name}
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <ChipsQuestion
          label={label}
          hint={t("selectAll")}
          error={fieldState.error}
        >
          {(labelId) => (
            <ChoiceChips<string>
              multiple
              labelledBy={labelId}
              buttonRef={field.ref}
              onTouch={field.onBlur}
              invalid={!!fieldState.error}
              options={list}
              selected={field.value}
              onChange={field.onChange}
            />
          )}
        </ChipsQuestion>
      )}
    />
  ));
}
