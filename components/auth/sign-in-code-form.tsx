"use client";

import {
  VERIFICATION_CODE_LENGTH,
  signInCodeVerifySchema,
  type SignInCodeVerifyValues,
} from "@/lib/validations/auth";

import {
  authFieldProps,
  authInputClassName,
} from "../../constants/auth-field-styles";

import { toast } from "sonner";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { savedLocale } from "@/i18n/routing";
import { Input } from "@/components/ui/input";
import { cn, getErrorMessage } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { FieldError } from "@/components/ui/field";
import { Controller, useForm } from "react-hook-form";
import { useEffect, useMemo, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import OtpInput from "@/components/reusable/otp-input";
import SubmitBtn from "@/components/reusable/submit-btn";
import LabeledField from "@/components/reusable/labeled-field";
import { callbackLocale, callbackTarget } from "@/lib/auth-routes";
import { requestSignInCode, verifySignInCode } from "@/lib/api/auth";

// Unicode "left-to-right isolate" and "pop directional isolate", so a masked
// phone number isn't reordered inside Arabic text.
const LRI = String.fromCodePoint(0x2066);
const PDI = String.fromCodePoint(0x2069);

// Passwordless sign in: the mobile first (/auth/login/phone/request), then
// the 6-digit code sent to it (/auth/login/phone/verify).
export default function SignInCodeForm({
  callbackUrl,
}: {
  callbackUrl?: string;
}) {
  const t = useTranslations();
  const router = useRouter();
  const schema = useMemo(() => signInCodeVerifySchema(t), [t]);
  // Where the code went (masked), once it was sent.
  const [destination, setDestination] = useState<string | null>(null);
  const [resendIn, setResendIn] = useState(0);
  const [isSending, setIsSending] = useState(false);

  useEffect(() => {
    if (resendIn <= 0) return;
    const timer = setTimeout(() => setResendIn((value) => value - 1), 1000);
    return () => clearTimeout(timer);
  }, [resendIn]);

  const {
    control,
    register,
    handleSubmit,
    getValues,
    setValue,
    trigger,
    setError,
    clearErrors,
    formState: { errors, isSubmitting },
  } = useForm<SignInCodeVerifyValues>({
    resolver: zodResolver(schema),
    defaultValues: { mobile: "", code: "" },
  });

  const sendCode = async () => {
    clearErrors();
    if (!(await trigger("mobile"))) return;

    setIsSending(true);
    try {
      const mobile = getValues("mobile");
      const result = await requestSignInCode({ mobile });

      if (!result.ok) {
        const message = result.fieldErrors?.mobile;
        if (message) setError("mobile", { message }, { shouldFocus: true });
        else setError("root", { message: result.message });
        return;
      }

      toast.success(result.data.message);
      setDestination(result.data.destination);
      setResendIn(result.data.resendIn);
      setValue("code", "");
    } catch (error) {
      setError("root", {
        message: getErrorMessage(error, t("Auth.Common.genericError")),
      });
    } finally {
      setIsSending(false);
    }
  };

  const onSubmit = async (values: SignInCodeVerifyValues) => {
    try {
      const result = await verifySignInCode(values);

      if (!result.ok) {
        setError(
          result.fieldErrors?.mobile ? "root" : "code",
          {
            message:
              result.fieldErrors?.code ??
              result.fieldErrors?.mobile ??
              result.message,
          },
          { shouldFocus: true },
        );
        return;
      }

      toast.success(result.data.message);
      router.replace(callbackTarget(callbackUrl), {
        locale: callbackLocale(callbackUrl, savedLocale(result.data.language)),
      });
    } catch (error) {
      setError("root", {
        message: getErrorMessage(error, t("Auth.Common.genericError")),
      });
    }
  };

  // Step 1: the mobile.
  if (destination === null) {
    return (
      <form
        noValidate
        className="flex flex-col gap-4.5"
        onSubmit={(event) => {
          event.preventDefault();
          void sendCode();
        }}
      >
        <LabeledField
          id="mobile"
          label={t("Auth.Fields.phone.label")}
          error={errors.mobile}
          {...authFieldProps}
        >
          <Input
            id="mobile"
            type="tel"
            dir="ltr"
            autoComplete="tel"
            placeholder={t("Auth.Fields.phone.placeholder")}
            aria-invalid={!!errors.mobile}
            aria-required
            autoFocus
            className={cn(authInputClassName, "rtl:text-end")}
            {...register("mobile")}
          />
        </LabeledField>

        <FieldError className="text-center" errors={[errors.root]} />

        <SubmitBtn
          label={t("Auth.SignInCode.sendCode")}
          loading={isSending}
        />
      </form>
    );
  }

  // Step 2: the code.
  return (
    <form
      noValidate
      className="flex flex-col gap-6"
      onSubmit={handleSubmit(onSubmit)}
    >
      <p className="text-center text-[15px] text-foreground-2">
        {t("Auth.SignInCode.sentTo", {
          length: VERIFICATION_CODE_LENGTH,
          destination: `${LRI}${destination}${PDI}`,
        })}
      </p>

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

      <SubmitBtn label={t("Auth.SignIn.submit")} loading={isSubmitting} />

      <div className="flex flex-col items-center gap-2 text-[14px] text-foreground-2">
        <p>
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
              disabled={isSending || isSubmitting}
              onClick={sendCode}
            >
              {t("Auth.Verification.resend")}
            </Button>
          )}
        </p>
        <Button
          type="button"
          variant="link"
          className="h-auto cursor-pointer p-0 text-[14px]"
          disabled={isSending || isSubmitting}
          onClick={() => {
            clearErrors();
            setDestination(null);
          }}
        >
          {t("Auth.SignInCode.changeNumber")}
        </Button>
      </div>
    </form>
  );
}
