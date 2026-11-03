"use client";

import {
  forgotPasswordSchema,
  type ForgotPasswordValues,
} from "@/lib/validations/auth";

import {
  authFieldProps,
  authInputClassName,
} from "../../constants/auth-field-styles";

import { toast } from "sonner";
import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { useTranslations } from "next-intl";
import { getErrorMessage } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import { FieldError } from "@/components/ui/field";
import { requestPasswordReset } from "@/lib/api/auth";
import { zodResolver } from "@hookform/resolvers/zod";
import SubmitBtn from "@/components/reusable/submit-btn";
import LabeledField from "@/components/reusable/labeled-field";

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
    defaultValues: { login: "" },
  });

  const onSubmit = async (values: ForgotPasswordValues) => {
    try {
      const result = await requestPasswordReset(values);

      if (!result.ok) {
        const message = result.fieldErrors?.login;
        if (message) {
          setError("login", { message }, { shouldFocus: true });
        } else {
          setError("root", { message: result.message });
        }
        return;
      }

      toast.success(result.data.message);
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
        className="rounded-2xl border border-success/35 bg-success/8 p-5 text-center text-[14px] leading-relaxed"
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
        error={errors.login}
        {...authFieldProps}
      >
        <Input
          id="email"
          type="email"
          autoComplete="email"
          placeholder={t("Auth.Fields.email.placeholder")}
          aria-invalid={!!errors.login}
          aria-required
          className={authInputClassName}
          {...register("login")}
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
