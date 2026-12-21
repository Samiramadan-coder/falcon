"use client";

import {
  authFieldProps,
  authInputClassName,
} from "../../constants/auth-field-styles";

import { toast } from "sonner";
import { useMemo } from "react";
import { useForm } from "react-hook-form";
import { useTranslations } from "next-intl";
import { cn, getErrorMessage } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import { FieldError } from "@/components/ui/field";
import { savedLocale } from "@/i18n/routing";
import { Link, useRouter } from "@/i18n/navigation";
import { signIn } from "@/lib/api/auth";
import { zodResolver } from "@hookform/resolvers/zod";
import SubmitBtn from "@/components/reusable/submit-btn";
import LabeledField from "@/components/reusable/labeled-field";
import {
  callbackLocale,
  callbackQuery,
  callbackTarget,
} from "@/lib/auth-routes";
import {
  signInSchema,
  type SignInInput,
  type SignInValues,
} from "@/lib/validations/auth";

const SIGN_IN_FIELDS = ["login", "password"] as const;

type SignInField = (typeof SIGN_IN_FIELDS)[number];

export default function SignInForm({ callbackUrl }: { callbackUrl?: string }) {
  const router = useRouter();
  const t = useTranslations();
  const schema = useMemo(() => signInSchema(t), [t]);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<SignInInput, unknown, SignInValues>({
    resolver: zodResolver(schema),
    defaultValues: { login: "", password: "" },
  });

  const onSubmit = async (values: SignInValues) => {
    try {
      const result = await signIn(values);

      if (result.ok) {
        toast.success(result.data.message);

        // Not verified yet: the server already sent a code, so finish
        // signing up on /verify-otp.
        if (result.data.verificationRequired) {
          router.push({ pathname: "/verify-otp", query: callbackQuery(callbackUrl) });
          return;
        }

        router.replace(callbackTarget(callbackUrl), {
          locale: callbackLocale(callbackUrl, savedLocale(result.data.language)),
        });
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
    <form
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

        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-[15px]">
          <Link
            href={{ pathname: "/sign-in/code", query: callbackQuery(callbackUrl) }}
            className="text-primary hover:underline"
          >
            {t("Auth.SignIn.withCode")}
          </Link>
          <Link
            href={{ pathname: "/forgot-password", query: callbackQuery(callbackUrl) }}
            className="ms-auto text-primary hover:underline"
          >
            {t("Auth.SignIn.forgotPassword")}
          </Link>
        </div>
      </div>

      <FieldError className="text-center" errors={[errors.root]} />

      <SubmitBtn label={t("Auth.SignIn.submit")} loading={isSubmitting} />
    </form>
  );
}
