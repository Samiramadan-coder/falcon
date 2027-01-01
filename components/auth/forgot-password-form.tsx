"use client";

import {
  forgotPasswordSchema,
  type ForgotPasswordInput,
  type ForgotPasswordValues,
} from "@/lib/validations/auth";

import {
  authFieldProps,
  authInputClassName,
} from "../../constants/auth-field-styles";

import { toast } from "sonner";
import { useMemo } from "react";
import { useForm } from "react-hook-form";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { cn, getErrorMessage } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import { FieldError } from "@/components/ui/field";
import { requestPasswordReset } from "@/lib/api/auth";
import { zodResolver } from "@hookform/resolvers/zod";
import SubmitBtn from "@/components/reusable/submit-btn";
import LabeledField from "@/components/reusable/labeled-field";
import { callbackQuery } from "@/lib/auth-routes";

const REDIRECT_DELAY_MS = 1000;

export default function ForgotPasswordForm({
  callbackUrl,
}: {
  callbackUrl?: string;
}) {
  const t = useTranslations();
  const router = useRouter();
  const schema = useMemo(() => forgotPasswordSchema(t), [t]);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ForgotPasswordInput, unknown, ForgotPasswordValues>({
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
      // Give the toast a moment, keeping the button in its loading state so
      // the form can't be sent twice.
      await new Promise((resolve) => setTimeout(resolve, REDIRECT_DELAY_MS));
      // The address waits in an httpOnly cookie, not the URL.
      router.push({
        pathname: "/reset-password",
        query: callbackQuery(callbackUrl),
      });
    } catch (error) {
      setError("root", {
        message: getErrorMessage(error, t("Auth.Common.genericError")),
      });
    }
  };

  return (
    <form
      method="post"
      noValidate
      className="flex flex-col gap-4.5"
      onSubmit={handleSubmit(onSubmit)}
    >
      <LabeledField
        id="login"
        label={t("Auth.Fields.login.label")}
        error={errors.login}
        {...authFieldProps}
      >
        {/* Email or mobile. Kept LTR so "+971..." reads right in Arabic. */}
        <Input
          id="login"
          type="text"
          dir="ltr"
          autoComplete="username"
          autoCapitalize="none"
          spellCheck={false}
          placeholder={t("Auth.Fields.login.placeholder")}
          aria-invalid={!!errors.login}
          aria-required
          className={cn(authInputClassName, "rtl:text-end")}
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
