"use client";

import {
  EMERGENCY_RELATIONSHIPS,
  emergencyContactSchema,
  type EmergencyContactInput,
  type EmergencyContactValues,
} from "@/lib/validations/auth";

import LabeledField, {
  controlClassName,
} from "@/components/reusable/labeled-field";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import { toast } from "sonner";
import { useMemo } from "react";
import type { User } from "@/types/common";
import { getDirection } from "@/i18n/routing";
import { Input } from "@/components/ui/input";
import { cn, getErrorMessage } from "@/lib/utils";
import { FieldError } from "@/components/ui/field";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useLocale, useTranslations } from "next-intl";
import SubmitBtn from "@/components/reusable/submit-btn";
import { updateEmergencyContact } from "@/lib/api/profile";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const CONTACT_FIELDS = ["name", "relationship", "phone"] as const;

type ContactField = (typeof CONTACT_FIELDS)[number];

// The saved relationship, if it's one the picker knows ("Sibling" → "sibling").
function toRelationship(value: string | undefined) {
  const key = value?.toLowerCase();
  return EMERGENCY_RELATIONSHIPS.find((item) => item === key) ?? "";
}

function toFormValues(
  contact: User["emergency_contact"],
): EmergencyContactInput {
  return {
    name: contact?.name ?? "",
    relationship: toRelationship(contact?.relationship),
    phone: contact?.phone ?? "",
  };
}

export default function EmergencyContact({
  emergencyContact,
}: {
  emergencyContact: User["emergency_contact"];
}) {
  const t = useTranslations();
  const locale = useLocale();
  const schema = useMemo(() => emergencyContactSchema(t), [t]);

  const {
    register,
    control,
    handleSubmit,
    setError,
    reset,
    getValues,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<EmergencyContactInput, unknown, EmergencyContactValues>({
    resolver: zodResolver(schema),
    defaultValues: toFormValues(emergencyContact),
  });

  const onSubmit = async (values: EmergencyContactValues) => {
    try {
      const result = await updateEmergencyContact(values);

      if (!result.ok) {
        // Laravel reports nested fields as "emergency_contact.name".
        const fieldErrors = Object.entries(result.fieldErrors ?? {})
          .map(
            ([key, message]) =>
              [key.replace(/^emergency_contact\./, ""), message] as const,
          )
          .filter((entry): entry is readonly [ContactField, string] =>
            CONTACT_FIELDS.includes(entry[0] as ContactField),
          );

        fieldErrors.forEach(([field, message], index) =>
          setError(field, { message }, { shouldFocus: index === 0 }),
        );
        if (fieldErrors.length === 0) {
          setError("root", { message: result.message });
        }
        return;
      }

      toast.success(result.data.message);
      // The saved values become the new baseline, so Save disables again.
      reset(getValues());
    } catch (error) {
      setError("root", {
        message: getErrorMessage(error, t("Auth.Common.genericError")),
      });
    }
  };

  return (
    <Card className="gap-5 rounded-2xl ring-border [--card-spacing:--spacing(6)]">
      <CardHeader className="gap-4">
        <div className="flex items-center gap-3 text-sm text-primary before:block before:h-px before:w-6 before:bg-current">
          {t("Pages.Profile.Emergency.eyebrow")}
        </div>
        <CardTitle className="font-big-shoulders text-xl font-extrabold">
          {t("Pages.Profile.Emergency.title")}
        </CardTitle>
      </CardHeader>

      <CardContent>
        <form
          noValidate
          className="flex flex-col gap-4.5"
          onSubmit={handleSubmit(onSubmit)}
        >
          <LabeledField
            id="emergency_name"
            label={t("Pages.Profile.Emergency.name")}
            error={errors.name}
          >
            <Input
              id="emergency_name"
              autoComplete="off"
              aria-invalid={!!errors.name}
              aria-required
              className={controlClassName}
              {...register("name")}
            />
          </LabeledField>

          <div className="grid gap-4.5 sm:grid-cols-2">
            <LabeledField
              id="emergency_relationship"
              label={t("Pages.Profile.Emergency.relationship")}
              error={errors.relationship}
            >
              <Controller
                control={control}
                name="relationship"
                render={({ field }) => (
                  <Select
                    // An empty value shows the placeholder.
                    value={field.value}
                    onValueChange={field.onChange}
                    name={field.name}
                    dir={getDirection(locale)}
                  >
                    <SelectTrigger
                      id="emergency_relationship"
                      ref={field.ref}
                      onBlur={field.onBlur}
                      aria-invalid={!!errors.relationship}
                      aria-required
                      className={cn(
                        controlClassName,
                        "data-[size=default]:h-13 dark:bg-background dark:hover:bg-background data-placeholder:text-foreground-2/40 [&_svg:not([class*='size-'])]:size-5",
                      )}
                    >
                      <SelectValue
                        placeholder={t(
                          "Pages.Profile.Emergency.relationshipPlaceholder",
                        )}
                      />
                    </SelectTrigger>

                    <SelectContent
                      position="popper"
                      className="rounded-[14px] border border-border bg-card"
                    >
                      {EMERGENCY_RELATIONSHIPS.map((relationship) => (
                        <SelectItem
                          key={relationship}
                          value={relationship}
                          className="py-2 text-[15px] text-white"
                        >
                          {t(
                            `Pages.Profile.Emergency.relationships.${relationship}`,
                          )}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
            </LabeledField>

            <LabeledField
              id="emergency_phone"
              label={t("Pages.Profile.Emergency.phone")}
              error={errors.phone}
            >
              <Input
                id="emergency_phone"
                type="tel"
                dir="ltr"
                autoComplete="off"
                placeholder={t("Pages.Profile.Emergency.phonePlaceholder")}
                aria-invalid={!!errors.phone}
                aria-required
                className={cn(controlClassName, "text-start")}
                {...register("phone")}
              />
            </LabeledField>
          </div>

          <FieldError errors={[errors.root]} />

          <SubmitBtn
            label={t("Pages.Profile.Emergency.save")}
            loadingLabel={t("Pages.Profile.Emergency.saving")}
            loading={isSubmitting}
            disabled={!isDirty}
            className="h-auto w-auto self-start rounded-2xl px-7 py-3.5 text-sm"
          />
        </form>
      </CardContent>
    </Card>
  );
}
