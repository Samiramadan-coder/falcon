"use client";

import {
  VERIFICATION_CODE_LENGTH,
  verificationSchema,
  type VerificationValues,
} from "@/lib/validations/auth";

import { toast } from "sonner";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { getErrorMessage } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { FieldError } from "@/components/ui/field";
import { Controller, useForm } from "react-hook-form";
import { useEffect, useMemo, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import OtpInput from "@/components/reusable/otp-input";
import SubmitBtn from "@/components/reusable/submit-btn";
import { savedLocale } from "@/i18n/routing";
import { callbackLocale, callbackTarget } from "@/lib/auth-routes";
import { sendOtp, verify, type Verification } from "@/lib/api/auth";

type Props = {
  channel: Verification["channel"];
  // Seconds left before another code can be requested, worked out on the
  // server so a reload doesn't restart the countdown.
  resendIn: number;
  callbackUrl?: string;
};

// The token lives in an httpOnly cookie set by sign up / sign in; the
// actions read it there, so this form never sees it.
export default function VerificationForm({
  channel,
  resendIn: initial,
  callbackUrl,
}: Props) {
  const t = useTranslations();
  const router = useRouter();
  const schema = useMemo(() => verificationSchema(t), [t]);
  const [resendIn, setResendIn] = useState(initial);
  const [isResending, setIsResending] = useState(false);

  useEffect(() => {
    if (resendIn <= 0) return;
    const timer = setTimeout(() => setResendIn((value) => value - 1), 1000);
    return () => clearTimeout(timer);
  }, [resendIn]);

  const {
    control,
    handleSubmit,
    setError,
    clearErrors,
    formState: { errors, isSubmitting },
  } = useForm<VerificationValues>({
    resolver: zodResolver(schema),
    defaultValues: { channel, code: "" },
  });

  const onSubmit = async (values: VerificationValues) => {
    try {
      const result = await verify(values);

      if (!result.ok) {
        setError(
          result.fieldErrors?.code ? "code" : "root",
          { message: result.fieldErrors?.code ?? result.message },
          { shouldFocus: true },
        );
        return;
      }

      toast.success(result.data.message);
      router.replace(callbackTarget(callbackUrl), {
        locale: callbackLocale(
          callbackUrl,
          savedLocale(result.data.data?.user.language),
        ),
      });
    } catch (error) {
      setError("root", {
        message: getErrorMessage(error, t("Auth.Common.genericError")),
      });
    }
  };

  const onResend = async () => {
    setIsResending(true);
    clearErrors();
    try {
      const result = await sendOtp({ channel });

      if (!result.ok) {
        setError("root", { message: result.message });
        return;
      }

      toast.success(result.data.message);
      setResendIn(Number(result.data.data?.resend_in) || 0);
    } catch (error) {
      setError("root", {
        message: getErrorMessage(error, t("Auth.Common.genericError")),
      });
    } finally {
      setIsResending(false);
    }
  };

  return (
    <form
      noValidate
      className="flex flex-col gap-6"
      onSubmit={handleSubmit(onSubmit)}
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

      <SubmitBtn label={t("Auth.Verification.submit")} loading={isSubmitting} />

      <p className="text-center text-[14px] text-foreground-2">
        {t("Auth.Verification.noCode")}{" "}
        {resendIn > 0 ? (
          <span aria-live="polite">
            {t("Auth.Verification.resendIn", { seconds: resendIn })}
          </span>
        ) : (
          <Button
            type="button"
            variant="link"
            className="h-auto cursor-pointer p-0 text-[14px]"
            disabled={isResending || isSubmitting}
            onClick={onResend}
          >
            {t("Auth.Verification.resend")}
          </Button>
        )}
      </p>
    </form>
  );
}
