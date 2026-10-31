"use client";

import {
  resetPasswordSchema,
  type ResetPasswordValues,
} from "@/lib/validations/auth";

import {
  authFieldProps,
  authInputClassName,
} from "../../constants/auth-field-styles";

import { useMemo } from "react";
import { useForm } from "react-hook-form";
import { useTranslations } from "next-intl";
import { getErrorMessage } from "@/lib/utils";
import { useRouter } from "@/i18n/navigation";
import { Input } from "@/components/ui/input";
import { resetPassword } from "@/lib/api/auth";
import { useSearchParams } from "next/navigation";
import { FieldError } from "@/components/ui/field";
import { zodResolver } from "@hookform/resolvers/zod";
import SubmitBtn from "@/components/reusable/submit-btn";
import LabeledField from "@/components/reusable/labeled-field";

// Reads `?token=` from the reset link, so render it inside <Suspense>.
export default function ResetPasswordForm() {
  const t = useTranslations();
  const router = useRouter();
  const token = useSearchParams().get("token") ?? "";
  const schema = useMemo(() => resetPasswordSchema(t), [t]);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ResetPasswordValues>({
    resolver: zodResolver(schema),
    defaultValues: { password: "", password_confirmation: "" },
  });

  const onSubmit = async (values: ResetPasswordValues) => {
    try {
      await resetPassword({ ...values, token });
      router.replace("/sign-in");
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
