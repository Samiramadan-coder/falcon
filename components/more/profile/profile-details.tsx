"use client";

import {
  profileDetailsSchema,
  type ProfileDetailsInput,
  type ProfileDetailsValues,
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
import { setActionErrors } from "@/lib/form-errors";
import { cn, getErrorMessage } from "@/lib/utils";
import { updateProfile } from "@/lib/api/profile";
import { FieldError } from "@/components/ui/field";
import { Controller, useForm } from "react-hook-form";
import { COUNTRY_CODES } from "@/constants/countries";
import { zodResolver } from "@hookform/resolvers/zod";
import { useLocale, useTranslations } from "next-intl";
import SubmitBtn from "@/components/reusable/submit-btn";
import ProfileCard from "./profile-card";

const DETAIL_FIELDS = ["name", "date_of_birth", "nationality"] as const;

// The form's values for a user; dates may arrive as full ISO timestamps.
function toFormValues(user: User): ProfileDetailsInput {
  return {
    name: user.name ?? "",
    date_of_birth: user.date_of_birth?.slice(0, 10) ?? "",
    nationality: user.nationality ?? "",
  };
}

export default function ProfileDetails({ user }: { user: User }) {
  const t = useTranslations();
  const locale = useLocale();
  const schema = useMemo(() => profileDetailsSchema(t), [t]);

  // Country names in the active locale, sorted by name.
  const countries = useMemo(() => {
    const names = new Intl.DisplayNames([locale], { type: "region" });
    return COUNTRY_CODES.map((code) => ({
      code,
      name: names.of(code) ?? code,
    })).sort((a, b) => a.name.localeCompare(b.name, locale));
  }, [locale]);

  const {
    register,
    control,
    handleSubmit,
    setError,
    reset,
    getValues,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<ProfileDetailsInput, unknown, ProfileDetailsValues>({
    resolver: zodResolver(schema),
    defaultValues: toFormValues(user),
  });

  const onSubmit = async (values: ProfileDetailsValues) => {
    try {
      const result = await updateProfile(values);

      if (!result.ok) {
        setActionErrors(setError, result, DETAIL_FIELDS);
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
    <ProfileCard
      eyebrow={t("Pages.Profile.Details.eyebrow")}
      title={t("Pages.Profile.Details.title")}
    >
      <form
        noValidate
        className="flex flex-col gap-4.5"
        onSubmit={handleSubmit(onSubmit)}
      >
        <LabeledField
          id="name"
          label={t("Pages.Profile.Details.name")}
          error={errors.name}
        >
          <Input
            id="name"
            autoComplete="name"
            aria-invalid={!!errors.name}
            aria-required
            className={controlClassName}
            {...register("name")}
          />
        </LabeledField>

        <div className="grid gap-4.5 sm:grid-cols-2">
          {/* Read-only: a sign-in identity, not editable through /me. */}
          <LabeledField id="mobile" label={t("Pages.Profile.Details.mobile")}>
            <Input
              id="mobile"
              type="tel"
              dir="ltr"
              readOnly
              aria-describedby="identity-hint"
              value={user.mobile ?? ""}
              className={cn(controlClassName, "text-start opacity-70")}
            />
          </LabeledField>

          <LabeledField
            id="date_of_birth"
            label={t("Pages.Profile.Details.dateOfBirth")}
            error={errors.date_of_birth}
          >
            <Input
              id="date_of_birth"
              type="date"
              autoComplete="bday"
              max={new Date().toISOString().slice(0, 10)}
              aria-invalid={!!errors.date_of_birth}
              className={cn(controlClassName, "scheme-dark")}
              {...register("date_of_birth")}
            />
          </LabeledField>
        </div>

        {/* Read-only, like the mobile above. */}
        <LabeledField id="email" label={t("Pages.Profile.Details.email")}>
          <Input
            id="email"
            type="email"
            dir="ltr"
            readOnly
            aria-describedby="identity-hint"
            value={user.email ?? ""}
            className={cn(controlClassName, "text-start opacity-70")}
          />
        </LabeledField>

        <p id="identity-hint" className="-mt-2 text-sm text-muted-foreground">
          {t("Pages.Profile.Details.identityHint")}
        </p>

        <LabeledField
          id="nationality"
          label={t("Pages.Profile.Details.nationality")}
          error={errors.nationality}
        >
          <Controller
            control={control}
            name="nationality"
            render={({ field }) => (
              <Select
                // An empty value shows the placeholder.
                value={field.value}
                onValueChange={field.onChange}
                name={field.name}
                dir={getDirection(locale)}
              >
                <SelectTrigger
                  id="nationality"
                  ref={field.ref}
                  onBlur={field.onBlur}
                  aria-invalid={!!errors.nationality}
                  className={cn(
                    controlClassName,
                    "data-[size=default]:h-13 data-placeholder:text-foreground [&_svg:not([class*='size-'])]:size-5",
                  )}
                >
                  <SelectValue
                    placeholder={t(
                      "Pages.Profile.Details.nationalityPlaceholder",
                    )}
                  />
                </SelectTrigger>

                <SelectContent
                  position="popper"
                  className="max-h-72 rounded-[14px] border border-border bg-card"
                >
                  {countries.map(({ code, name }) => (
                    <SelectItem
                      key={code}
                      value={code}
                      className="py-2 text-[15px] text-white"
                    >
                      {name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
        </LabeledField>

        <FieldError errors={[errors.root]} />

        <SubmitBtn
          label={t("Pages.Profile.Details.save")}
          loadingLabel={t("Pages.Profile.Details.saving")}
          loading={isSubmitting}
          disabled={!isDirty}
          className="h-auto w-auto self-start rounded-2xl px-7 py-3.5 text-sm"
        />
      </form>
    </ProfileCard>
  );
}
