"use client";

import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { useTranslations } from "next-intl";
import { zodResolver } from "@hookform/resolvers/zod";
import { getErrorMessage } from "@/lib/utils";
import { requestPasswordReset } from "@/lib/api/auth";
import { FieldError } from "@/components/ui/field";
import FormInput from "@/components/reusable/form-input";
import SubmitBtn from "@/components/reusable/submit-btn";
import {
  forgotPasswordSchema,
  type ForgotPasswordValues,
} from "@/lib/validations/auth";

export default function ForgotPasswordForm() {
  const t = useTranslations();
  const schema = useMemo(() => forgotPasswordSchema(t), [t]);
  const [isSent, setIsSent] = useState(false);

  const {
    control,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ForgotPasswordValues>({
    resolver: zodResolver(schema),
    defaultValues: { email: "" },
  });

  const onSubmit = async (values: ForgotPasswordValues) => {
    try {
      await requestPasswordReset(values);
      setIsSent(true);
    } catch (error) {
      setError("root", {
        message: getErrorMessage(error, t("Auth.Common.genericError")),
      });
    }
  };

  if (isSent) {
    return (
      <p role="status" className="text-[15px] leading-relaxed text-foreground-2">
        {t("Auth.ForgotPassword.success")}
      </p>
    );
  }

  return (
    <form
      noValidate
      className="flex flex-col gap-4.5"
      onSubmit={handleSubmit(onSubmit)}
    >
      <FormInput
        control={control}
        name="email"
        type="email"
        autoComplete="email"
        label={t("Auth.Fields.email.label")}
        placeholder={t("Auth.Fields.email.placeholder")}
        required
      />

      <FieldError className="text-center" errors={[errors.root]} />

      <SubmitBtn
        label={t("Auth.ForgotPassword.submit")}
        loading={isSubmitting}
      />
    </form>
  );
}
