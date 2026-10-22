"use client";

import { useMemo } from "react";
import { useForm } from "react-hook-form";
import { useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { zodResolver } from "@hookform/resolvers/zod";
import { resetPassword } from "@/lib/api/auth";
import { getErrorMessage } from "@/lib/utils";
import { useRouter } from "@/i18n/navigation";
import { FieldError } from "@/components/ui/field";
import FormInput from "@/components/reusable/form-input";
import SubmitBtn from "@/components/reusable/submit-btn";
import {
  resetPasswordSchema,
  type ResetPasswordValues,
} from "@/lib/validations/auth";

// Reads `?token=` from the reset link, so render it inside <Suspense>.
export default function ResetPasswordForm() {
  const t = useTranslations();
  const router = useRouter();
  const token = useSearchParams().get("token") ?? "";
  const schema = useMemo(() => resetPasswordSchema(t), [t]);

  const {
    control,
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
      <FormInput
        control={control}
        name="password"
        type="password"
        autoComplete="new-password"
        label={t("Auth.Fields.password.label")}
        placeholder={t("Auth.Fields.password.placeholder")}
        required
      />

      <FormInput
        control={control}
        name="password_confirmation"
        type="password"
        autoComplete="new-password"
        label={t("Auth.Fields.passwordConfirmation.label")}
        placeholder={t("Auth.Fields.passwordConfirmation.placeholder")}
        required
      />

      <FieldError className="text-center" errors={[errors.root]} />

      <SubmitBtn
        label={t("Auth.ResetPassword.submit")}
        loading={isSubmitting}
      />
    </form>
  );
}
