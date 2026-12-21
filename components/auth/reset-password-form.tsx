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
import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { Input } from "@/components/ui/input";
import { getErrorMessage } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { FieldError } from "@/components/ui/field";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import OtpInput from "@/components/reusable/otp-input";
import SubmitBtn from "@/components/reusable/submit-btn";
import LabeledField from "@/components/reusable/labeled-field";
import { callbackTarget } from "@/lib/auth-routes";
import { checkResetCode, resetPassword } from "@/lib/api/auth";

const PASSWORD_FIELDS = ["password", "password_confirmation"] as const;

type PasswordField = (typeof PASSWORD_FIELDS)[number];

// Error codes that mean the code itself is the problem, so the customer is
// sent back to the code step.
const CODE_ERRORS = [
  "otp_invalid",
  "otp_expired",
  "otp_attempts_exceeded",
  "otp_not_found",
];

// Two steps: the code is checked first (/auth/reset/check-code), then the
// new password is asked for and sent with the same code. The email or
// mobile comes from an httpOnly cookie on the server, never this form.
export default function ResetPasswordForm({
  callbackUrl,
}: {
  callbackUrl?: string;
}) {
  const t = useTranslations();
  const router = useRouter();
  const schema = useMemo(() => resetPasswordSchema(t), [t]);
  const [step, setStep] = useState<"code" | "password">("code");
  const [isChecking, setIsChecking] = useState(false);

  const {
    control,
    register,
    handleSubmit,
    getValues,
    trigger,
    setError,
    clearErrors,
    formState: { errors, isSubmitting },
  } = useForm<ResetPasswordValues>({
    resolver: zodResolver(schema),
    defaultValues: { code: "", password: "", password_confirmation: "" },
  });

  const backToCode = (message: string) => {
    setStep("code");
    // After the code step renders again, so the field can take focus.
    setTimeout(() => setError("code", { message }, { shouldFocus: true }));
  };

  const onCheckCode = async () => {
    clearErrors();
    if (!(await trigger("code"))) return;

    setIsChecking(true);
    try {
      const result = await checkResetCode({ code: getValues("code") });

      if (!result.ok) {
        setError(
          result.fieldErrors?.code || CODE_ERRORS.includes(result.code ?? "")
            ? "code"
            : "root",
          { message: result.fieldErrors?.code ?? result.message },
          { shouldFocus: true },
        );
        return;
      }

      setStep("password");
    } catch (error) {
      setError("root", {
        message: getErrorMessage(error, t("Auth.Common.genericError")),
      });
    } finally {
      setIsChecking(false);
    }
  };

  const onSubmit = async (values: ResetPasswordValues) => {
    try {
      const result = await resetPassword(values);

      if (!result.ok) {
        // The code went stale between the two steps.
        if (result.fieldErrors?.code || CODE_ERRORS.includes(result.code ?? "")) {
          backToCode(result.fieldErrors?.code ?? result.message);
          return;
        }

        const fieldErrors = Object.entries(result.fieldErrors ?? {}).filter(
          (entry): entry is [PasswordField, string] =>
            PASSWORD_FIELDS.includes(entry[0] as PasswordField),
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
      router.replace(callbackTarget(callbackUrl));
    } catch (error) {
      setError("root", {
        message: getErrorMessage(error, t("Auth.Common.genericError")),
      });
    }
  };

  if (step === "code") {
    return (
      <form
        noValidate
        className="flex flex-col gap-6"
        onSubmit={(event) => {
          event.preventDefault();
          void onCheckCode();
        }}
      >
        <div className="flex flex-col gap-2.5">
          <Controller
            control={control}
            name="code"
            render={({ field }) => (
              <OtpInput
                {...field}
                id="code"
                length={VERIFICATION_CODE_LENGTH}
                aria-label={t("Auth.Verification.label")}
                aria-invalid={!!errors.code}
                aria-required
                autoFocus
              />
            )}
          />
          <FieldError className="text-center text-sm" errors={[errors.code]} />
        </div>

        <FieldError className="text-center" errors={[errors.root]} />

        <SubmitBtn
          label={t("Auth.ResetPassword.checkCode")}
          loading={isChecking}
        />
      </form>
    );
  }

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
          autoFocus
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

      <Button
        type="button"
        variant="link"
        className="h-auto cursor-pointer self-center p-0 text-[14px]"
        disabled={isSubmitting}
        onClick={() => {
          clearErrors();
          setStep("code");
        }}
      >
        {t("Auth.ResetPassword.changeCode")}
      </Button>
    </form>
  );
}
