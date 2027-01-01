"use client";

import {
  verificationSchema,
  type VerificationValues,
} from "@/lib/validations/auth";

import { toast } from "sonner";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { getErrorMessage } from "@/lib/utils";
import { FieldError } from "@/components/ui/field";
import { Controller, useForm } from "react-hook-form";
import { useMemo, useState } from "react";
import { useCountdown } from "@/hooks/use-countdown";
import ResendCode from "./resend-code";
import { zodResolver } from "@hookform/resolvers/zod";
import CodeField from "./code-field";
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
  const [resendIn, setResendIn] = useCountdown(initial);
  const [isResending, setIsResending] = useState(false);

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
      method="post"
      noValidate
      className="flex flex-col gap-6"
      onSubmit={handleSubmit(onSubmit)}
    >
      <Controller
        control={control}
        name="code"
        render={({ field }) => <CodeField field={field} error={errors.code} />}
      />

      <FieldError className="text-center" errors={[errors.root]} />

      <SubmitBtn label={t("Auth.Verification.submit")} loading={isSubmitting} />

      <ResendCode
        seconds={resendIn}
        disabled={isResending || isSubmitting}
        onResend={onResend}
        className="text-center text-[14px] text-foreground-2"
      />
    </form>
  );
}
