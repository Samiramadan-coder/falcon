"use client";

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
import VerificationForm from "./verification-form";
import { FieldError } from "@/components/ui/field";
import { Link, useRouter } from "@/i18n/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import SubmitBtn from "@/components/reusable/submit-btn";
import { sendOtp, signIn, Verification } from "@/lib/api/auth";
import LabeledField from "@/components/reusable/labeled-field";
import { signInSchema, type SignInValues } from "@/lib/validations/auth";

const SIGN_IN_FIELDS = ["login", "password"] as const;

type SignInField = (typeof SIGN_IN_FIELDS)[number];

export default function SignInForm() {
  const router = useRouter();
  const t = useTranslations();
  const [open, setOpen] = useState(false);
  const schema = useMemo(() => signInSchema(t), [t]);

  const [pending, setPending] = useState<null | {
    token: string;
    verification: Verification;
  }>(null);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<SignInValues>({
    resolver: zodResolver(schema),
    defaultValues: { login: "", password: "" },
  });

  const onSubmit = async (values: SignInValues) => {
    try {
      const result = await signIn(values);

      if (result.ok) {
        const { user, token } = result.data.data;

        // In Case of user not verified
        // Send Verification Code to user to complete register cycle
        if (!user.email_verified && !user.mobile_verified) {
          const sendOtpResult = await sendOtp({ channel: "sms", token: token });

          if (sendOtpResult.ok) {
            const { data, message } = sendOtpResult.data;
            setPending({ token, verification: data });
            setOpen(true);
            toast.success(message);
          }

          return;
        }

        toast.success(result.data.message);
        router.replace("/");
        return;
      }

      if (!result.ok) {
        const fieldErrors = Object.entries(result.fieldErrors ?? {}).filter(
          (entry): entry is [SignInField, string] =>
            SIGN_IN_FIELDS.includes(entry[0] as SignInField),
        );

        fieldErrors.forEach(([field, message], index) =>
          setError(field, { message }, { shouldFocus: index === 0 }),
        );

        if (fieldErrors.length === 0) {
          setError("root", { message: result.message });
        }

        return;
      }
    } catch (error) {
      setError("root", {
        message: getErrorMessage(error, t("Auth.Common.genericError")),
      });
    }
  };

  return (
    <>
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

        <div className="flex flex-col gap-2">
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
              className={authInputClassName}
              {...register("password")}
            />
          </LabeledField>

          <Link
            href="/forgot-password"
            className="self-end text-[15px] text-primary hover:underline"
          >
            {t("Auth.SignIn.forgotPassword")}
          </Link>
        </div>

        <FieldError className="text-center" errors={[errors.root]} />

        <SubmitBtn label={t("Auth.SignIn.submit")} loading={isSubmitting} />
      </form>

      {pending && (
        <VerificationForm
          open={open}
          setOpen={setOpen}
          token={pending.token}
          verification={pending.verification}
        />
      )}
    </>
  );
}
