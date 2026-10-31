"use client";

import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { useTranslations } from "next-intl";
import { zodResolver } from "@hookform/resolvers/zod";
import { getErrorMessage } from "@/lib/utils";
import { requestPasswordReset } from "@/lib/api/auth";
import { Input } from "@/components/ui/input";
import { FieldError } from "@/components/ui/field";
import SubmitBtn from "@/components/reusable/submit-btn";
import LabeledField from "@/components/reusable/labeled-field";
import {
  forgotPasswordSchema,
  type ForgotPasswordValues,
} from "@/lib/validations/auth";
import {
  authFieldProps,
  authInputClassName,
} from "../../constants/auth-field-styles";

export default function ForgotPasswordForm() {
  const t = useTranslations();
  const schema = useMemo(() => forgotPasswordSchema(t), [t]);
  const [isSent, setIsSent] = useState(false);

  const {
    register,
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
      <p
        role="status"
        className="text-[15px] leading-relaxed text-foreground-2"
      >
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
      <LabeledField
        id="email"
        label={t("Auth.Fields.email.label")}
        error={errors.email}
        {...authFieldProps}
      >
        <Input
          id="email"
          type="email"
          autoComplete="email"
          placeholder={t("Auth.Fields.email.placeholder")}
          aria-invalid={!!errors.email}
          aria-required
          className={authInputClassName}
          {...register("email")}
        />
      </LabeledField>

      <FieldError className="text-center" errors={[errors.root]} />

      <SubmitBtn
        label={t("Auth.ForgotPassword.submit")}
        loading={isSubmitting}
      />
    </form>
  );
}
