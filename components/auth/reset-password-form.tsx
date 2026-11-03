"use client";

import {
  VERIFICATION_CODE_LENGTH,
  resetPasswordSchema,
  type ResetPasswordValues,
} from "@/lib/validations/auth";

import {
  authFieldProps,
  authInputClassName,
} from "../../constants/auth-field-styles";

import { toast } from "sonner";
import { useEffect, useMemo } from "react";
import { useForm } from "react-hook-form";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { Input } from "@/components/ui/input";
import { resetPassword } from "@/lib/api/auth";
import { useSearchParams } from "next/navigation";
import { cn, getErrorMessage } from "@/lib/utils";
import { FieldError } from "@/components/ui/field";
import { zodResolver } from "@hookform/resolvers/zod";
import SubmitBtn from "@/components/reusable/submit-btn";
import LabeledField from "@/components/reusable/labeled-field";

const RESET_PASSWORD_FIELDS = [
  "code",
  "password",
  "password_confirmation",
] as const;

type ResetPasswordField = (typeof RESET_PASSWORD_FIELDS)[number];

// Reads `?login=` set by the forgot-password form, so render it inside
// <Suspense>.
export default function ResetPasswordForm() {
  const t = useTranslations();
  const router = useRouter();
  const login = useSearchParams().get("login") ?? "";
  const schema = useMemo(() => resetPasswordSchema(t), [t]);

  // Without the email there is nothing to reset; start over.
  useEffect(() => {
    if (!login) router.replace("/forgot-password");
  }, [login, router]);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ResetPasswordValues>({
    resolver: zodResolver(schema),
    defaultValues: { code: "", password: "", password_confirmation: "" },
  });

  const onSubmit = async (values: ResetPasswordValues) => {
    try {
      const result = await resetPassword({ ...values, login });

      if (!result.ok) {
        const fieldErrors = Object.entries(result.fieldErrors ?? {}).filter(
          (entry): entry is [ResetPasswordField, string] =>
            RESET_PASSWORD_FIELDS.includes(entry[0] as ResetPasswordField),
        );

        fieldErrors.forEach(([field, message], index) =>
          setError(field, { message }, { shouldFocus: index === 0 }),
        );

        // Errors on `login` have no field here, so they show as the form's.
        if (fieldErrors.length === 0) {
          setError("root", {
            message: result.fieldErrors?.login ?? result.message,
          });
        }

        return;
      }

      toast.success(result.data.message);
      router.replace("/");
    } catch (error) {
      setError("root", {
        message: getErrorMessage(error, t("Auth.Common.genericError")),
      });
    }
  };

  return (
    <form
      noValidate
      className="flex flex-col gap-4.5"
      onSubmit={handleSubmit(onSubmit)}
    >
      <LabeledField
        id="code"
        label={t("Auth.Verification.label")}
        error={errors.code}
        {...authFieldProps}
      >
        <Input
          id="code"
          dir="ltr"
          inputMode="numeric"
          autoComplete="one-time-code"
          maxLength={VERIFICATION_CODE_LENGTH}
          placeholder={t("Auth.Verification.placeholder")}
          aria-invalid={!!errors.code}
          aria-required
          autoFocus
          className={cn(authInputClassName, "text-center tracking-[0.5em]")}
          {...register("code")}
        />
      </LabeledField>

      <LabeledField
        id="password"
        label={t("Auth.Fields.password.label")}
        error={errors.password}
        {...authFieldProps}
      >
        <Input
          id="password"
          type="password"
          autoComplete="new-password"
          placeholder={t("Auth.Fields.password.placeholder")}
          aria-invalid={!!errors.password}
          aria-required
          className={authInputClassName}
          {...register("password")}
        />
      </LabeledField>

      <LabeledField
        id="password_confirmation"
        label={t("Auth.Fields.passwordConfirmation.label")}
        error={errors.password_confirmation}
        {...authFieldProps}
      >
        <Input
          id="password_confirmation"
          type="password"
          autoComplete="new-password"
          placeholder={t("Auth.Fields.passwordConfirmation.placeholder")}
          aria-invalid={!!errors.password_confirmation}
          aria-required
          className={authInputClassName}
          {...register("password_confirmation")}
        />
      </LabeledField>

      <FieldError className="text-center" errors={[errors.root]} />

      <SubmitBtn
        label={t("Auth.ResetPassword.submit")}
        loading={isSubmitting}
      />
    </form>
  );
}
