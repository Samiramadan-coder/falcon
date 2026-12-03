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
  cardClassName,
  cardTitleClassName,
  fieldLabelClassName,
  type Values,
} from "./shared";

import { useTranslations } from "next-intl";
import { Input } from "@/components/ui/input";
import { useApplicationOptions } from "./use-application-options";
import { ChipsQuestion, ChoiceChips, FileField } from "./fields";

// Step 2: the ID for everyone, and the licence for licence holders.
export default function DocumentsStep() {
  const t = useTranslations("Pages.Membership.application.documents");
  const { control, register } = useFormContext<Values>();
  const { errors } = useFormState({ control });
  const hasLicence = useWatch({ control, name: "hasLicence" });
  const types = useWatch({ control, name: "licenceTypes" });
  const options = useApplicationOptions();

  return (
    <div className="flex flex-col gap-4">
      <section className={cardClassName}>
        <h2 className={cardTitleClassName}>{t("identity")}</h2>
        <Controller
          control={control}
          name="idType"
          render={({ field }) => (
            <ChipsQuestion label={t("documentType")}>
              {(labelId) => (
                <ChoiceChips
                  labelledBy={labelId}
                  buttonRef={field.ref}
                  onTouch={field.onBlur}
                  options={options.idType}
                  selected={[field.value]}
                  onChange={([value]) => field.onChange(value)}
                />
              )}
            </ChipsQuestion>
          )}
        />
        <LabeledField
          id="membership-id-number"
          label={t("documentNumber")}
          error={errors.idNumber}
          labelClassName={fieldLabelClassName}
        >
          <Input
            id="membership-id-number"
            className={controlClassName}
            aria-invalid={!!errors.idNumber}
            {...register("idNumber")}
          />
        </LabeledField>
        <LabeledField
          id="membership-id-expiry"
          label={t("expiry")}
          error={errors.idExpiry}
          labelClassName={fieldLabelClassName}
        >
          <Input
            id="membership-id-expiry"
            type="date"
            className={controlClassName}
            aria-invalid={!!errors.idExpiry}
            {...register("idExpiry")}
          />
        </LabeledField>
        <FileField name="idFile" />
      </section>

      {hasLicence && (
        <section className={cardClassName}>
          <h2 className={cardTitleClassName}>{t("licence")}</h2>
          <LabeledField
            id="membership-licence-number"
            label={t("licenceNumber")}
            error={errors.licenceNumber}
            labelClassName={fieldLabelClassName}
          >
            <Input
              id="membership-licence-number"
              className={controlClassName}
              aria-invalid={!!errors.licenceNumber}
              {...register("licenceNumber")}
            />
          </LabeledField>
          <Controller
            control={control}
            name="licenceDocumentType"
            render={({ field, fieldState }) => (
              <ChipsQuestion label={t("licenceType")} error={fieldState.error}>
                {(labelId) => (
                  <ChoiceChips
                    labelledBy={labelId}
                    buttonRef={field.ref}
                    onTouch={field.onBlur}
                    invalid={!!fieldState.error}
                    // Only the types ticked in the first step.
                    options={options.licenceType.filter(({ value }) =>
                      types.includes(value),
                    )}
                    selected={field.value ? [field.value] : []}
                    onChange={([value]) => field.onChange(value)}
                  />
                )}
              </ChipsQuestion>
            )}
          />
          <LabeledField
            id="membership-licence-expiry"
            label={t("licenceExpiry")}
            error={errors.licenceExpiry}
            labelClassName={fieldLabelClassName}
          >
            <Input
              id="membership-licence-expiry"
              type="date"
              className={controlClassName}
              aria-invalid={!!errors.licenceExpiry}
              {...register("licenceExpiry")}
            />
          </LabeledField>
          <FileField name="licenceFile" />
        </section>
      )}

      <p className="text-[13px] text-foreground-2">{t("savedNote")}</p>
    </div>
  );
}
