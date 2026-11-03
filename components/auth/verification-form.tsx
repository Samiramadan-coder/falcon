"use client";

import {
  VERIFICATION_CODE_LENGTH,
  verificationSchema,
  type VerificationValues,
} from "@/lib/validations/auth";

import {
  authFieldProps,
  authInputClassName,
} from "../../constants/auth-field-styles";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "../ui/dialog";

import { toast } from "sonner";
import { useForm } from "react-hook-form";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { cn, getErrorMessage } from "@/lib/utils";
import { FieldError } from "@/components/ui/field";
import { useEffect, useMemo, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import SubmitBtn from "@/components/reusable/submit-btn";
import LabeledField from "@/components/reusable/labeled-field";
import { sendOtp, verify, type Verification } from "@/lib/api/auth";

type Props = {
  open: boolean;
  setOpen: (value: boolean) => void;
  token: string;
  verification: Verification;
};

export default function VerificationForm({
  open,
  setOpen,
  token,
  verification,
}: Props) {
  const t = useTranslations();
  const router = useRouter();
  const schema = useMemo(() => verificationSchema(t), [t]);
  // Seconds left before another code can be requested.
  const [resendIn, setResendIn] = useState(Number(verification.resend_in) || 0);
  const [isResending, setIsResending] = useState(false);

  // useState only reads its initial value on mount, and this component stays
  // mounted while the dialog is closed. Restart the countdown for every new
  // code the parent passes in.
  const [prevVerification, setPrevVerification] = useState(verification);
  if (verification !== prevVerification) {
    setPrevVerification(verification);
    setResendIn(Number(verification.resend_in) || 0);
  }

  useEffect(() => {
    if (resendIn <= 0) return;
    const timer = setTimeout(() => setResendIn((value) => value - 1), 1000);
    return () => clearTimeout(timer);
  }, [resendIn]);

  const {
    register,
    handleSubmit,
    setError,
    clearErrors,
    formState: { errors, isSubmitting },
  } = useForm<VerificationValues>({
    resolver: zodResolver(schema),
    defaultValues: { channel: verification.channel, code: "" },
  });

  const onSubmit = async (values: VerificationValues) => {
    try {
      const result = await verify({ ...values, token });

      if (!result.ok) {
        setError(
          result.fieldErrors?.code ? "code" : "root",
          { message: result.fieldErrors?.code ?? result.message },
          { shouldFocus: true },
        );
        return;
      }

      toast.success(result.data.message);
      setOpen(false);
      router.replace("/");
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
      const result = await sendOtp({ channel: verification.channel, token });

      if (!result.ok) {
        setError("root", { message: result.message });
        return;
      }

      toast.success(result.data.message);

      setResendIn(
        Number(result.data.data?.resend_in ?? verification.resend_in) || 0,
      );
    } catch (error) {
      setError("root", {
        message: getErrorMessage(error, t("Auth.Common.genericError")),
      });
    } finally {
      setIsResending(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{t("Auth.Verification.title")}</DialogTitle>
          <DialogDescription>
            {t("Auth.Verification.description", {
              destination: verification.destination,
            })}
          </DialogDescription>
        </DialogHeader>

        <form
          noValidate
          className="flex flex-col gap-4.5"
          onSubmit={handleSubmit(onSubmit)}
        >
          <input type="hidden" {...register("channel")} />

          <LabeledField
            id="code"
            label={t("Auth.Verification.label")}
            error={errors.code}
            {...authFieldProps}
            labelClassName="text-primary"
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
              className={cn(
                authInputClassName,
                "text-center text-white tracking-[0.5em]",
              )}
              {...register("code")}
            />
          </LabeledField>

          <FieldError className="text-center" errors={[errors.root]} />

          <SubmitBtn
            label={t("Auth.Verification.submit")}
            loading={isSubmitting}
          />

          <p className="text-center text-[14px] text-muted-foreground">
            {t("Auth.Verification.noCode")}{" "}
            {resendIn > 0 ? (
              <span aria-live="polite">
                {t("Auth.Verification.resendIn", { seconds: resendIn })}
              </span>
            ) : (
              <Button
                type="button"
                variant="link"
                className="h-auto cursor-pointer p-0"
                disabled={isResending || isSubmitting}
                onClick={onResend}
              >
                {t("Auth.Verification.resend")}
              </Button>
            )}
          </p>
        </form>
      </DialogContent>
    </Dialog>
  );
}
