import { labelsOf, useApplicationOptions } from "./use-application-options";

import { Controller, useFormContext, useWatch } from "react-hook-form";
import { EditButton } from "./fields";
import { errorClassName, type Values } from "./shared";
import { FieldError } from "@/components/ui/field";
import { Checkbox } from "@/components/ui/checkbox";
import { useFormatter, useTranslations } from "next-intl";
import { PathwayCard, ReviewCard, ReviewRows } from "./cards";

// Step 3: everything entered so far, each part with a way back to edit it,
// and the applicant's confirmation.
export default function ReviewStep({
  feeLabel,
  goTo,
}: {
  feeLabel: string;
  goTo: (step: "qualifications" | "documents") => void;
}) {
  const t = useTranslations("Pages.Membership.application");
  const format = useFormatter();
  const { control } = useFormContext<Values>();
  const values = useWatch({ control });
  const options = useApplicationOptions();
  const hasLicence = !!values.hasLicence;

  const date = (value: string | undefined) =>
    value ? format.dateTime(new Date(value), { dateStyle: "long" }) : "";
  const fileRow = (file: File | null | undefined, expiry?: string) =>
    [file?.name ?? "", expiry && t("review.expires", { date: date(expiry) })]
      .filter(Boolean)
      .join(" · ");

  return (
    <div className="flex flex-col gap-4">
      <ReviewCard
        title={t("steps.qualifications")}
        onEdit={() => goTo("qualifications")}
      >
        <ReviewRows
          rows={[
            {
              label: t("review.licence"),
              value: t(hasLicence ? "qualifications.yes" : "qualifications.no"),
            },
            ...(hasLicence
              ? [
                  {
                    label: t("qualifications.authority"),
                    value: labelsOf(options.authority, values.authorities),
                  },
                  {
                    label: t("qualifications.licenceType"),
                    value: labelsOf(options.licenceType, values.licenceTypes),
                  },
                  {
                    label: t("qualifications.category"),
                    value: labelsOf(options.category, values.categories),
                  },
                  {
                    label: t("qualifications.flightHours"),
                    value: values.flightHours ?? "",
                  },
                ]
              : []),
          ]}
        />
      </ReviewCard>

      <PathwayCard
        hasLicence={hasLicence}
        types={values.licenceTypes ?? []}
        fee={feeLabel}
        className="border-border"
        action={
          <EditButton
            onClick={() => goTo("qualifications")}
            label={t("review.edit")}
          />
        }
      />

      <ReviewCard title={t("steps.documents")} onEdit={() => goTo("documents")}>
        <ReviewRows
          rows={[
            {
              label: labelsOf(options.idType, [values.idType]),
              value: fileRow(values.idFile, values.idExpiry),
            },
            ...(hasLicence
              ? [
                  {
                    label: `${t("documents.licence")} (${labelsOf(options.licenceType, [values.licenceDocumentType ?? undefined])})`,
                    value: fileRow(values.licenceFile, values.licenceExpiry),
                  },
                ]
              : []),
          ]}
        />
      </ReviewCard>

      <Controller
        control={control}
        name="confirmed"
        render={({ field, fieldState }) => (
          <div className="flex flex-col gap-2">
            <div className="flex items-start gap-3 text-[14px] leading-relaxed">
              <Checkbox
                id="membership-confirm"
                ref={field.ref}
                checked={field.value}
                onCheckedChange={(checked) => {
                  field.onChange(checked === true);
                  field.onBlur();
                }}
                aria-invalid={!!fieldState.error}
                className="mt-0.5 size-5"
              />
              <label htmlFor="membership-confirm" className="cursor-pointer">
                {t("review.confirm")}
              </label>
            </div>
            <FieldError
              className={errorClassName}
              errors={[fieldState.error]}
            />
          </div>
        )}
      />
    </div>
  );
}
