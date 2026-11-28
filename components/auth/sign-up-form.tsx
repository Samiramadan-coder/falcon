"use client";

import {
  signUpSchema,
  type SignUpInput,
  type SignUpValues,
} from "@/lib/validations/auth";

import {
  authFieldProps,
  authInputClassName,
} from "../../constants/auth-field-styles";

import { toast } from "sonner";
import { useMemo } from "react";
import { useForm } from "react-hook-form";
import { useTranslations } from "next-intl";
import { signUp } from "@/lib/api/auth";
import { Link, useRouter } from "@/i18n/navigation";
import { Input } from "@/components/ui/input";
import { cn, getErrorMessage } from "@/lib/utils";
import { FieldError } from "@/components/ui/field";
import { zodResolver } from "@hookform/resolvers/zod";
import SubmitBtn from "@/components/reusable/submit-btn";
import LabeledField from "@/components/reusable/labeled-field";
import { callbackQuery } from "@/lib/auth-routes";

const SIGN_UP_FIELDS = [
  "name",
  "email",
  "mobile",
  "password",
  "password_confirmation",
  "terms",
] as const;

type SignUpField = (typeof SIGN_UP_FIELDS)[number];

export default function SignUpForm({ callbackUrl }: { callbackUrl?: string }) {
  const t = useTranslations();
  const router = useRouter();
  const schema = useMemo(() => signUpSchema(t), [t]);

  // Input and output types differ because the phone number is normalized.
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<SignUpInput, unknown, SignUpValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: "",
      email: "",
      mobile: "",
      password: "",
      password_confirmation: "",
      terms: false,
    },
  });

  const onSubmit = async (values: SignUpValues) => {
    try {
      const result = await signUp(values);

      if (result.ok) {
        // The account stays unverified until the code is entered.
        toast.success(result.data.message);
        router.push({ pathname: "/verify-otp", query: callbackQuery(callbackUrl) });
        return;
      }

      if (!result.ok) {
        const fieldErrors = Object.entries(result.fieldErrors ?? {}).filter(
          (entry): entry is [SignUpField, string] =>
            SIGN_UP_FIELDS.includes(entry[0] as SignUpField),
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
        id="name"
        label={t("Auth.Fields.name.label")}
        error={errors.name}
        {...authFieldProps}
      >
        <Input
          id="name"
          autoComplete="name"
          placeholder={t("Auth.Fields.name.placeholder")}
          aria-invalid={!!errors.name}
          aria-required
          className={authInputClassName}
          {...register("name")}
        />
      </LabeledField>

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

      <LabeledField
        id="phone"
        label={t("Auth.Fields.phone.label")}
        error={errors.mobile}
        {...authFieldProps}
      >
        <Input
          id="phone"
          type="tel"
          dir="ltr"
          autoComplete="tel"
          placeholder={t("Auth.Fields.phone.placeholder")}
          aria-invalid={!!errors.mobile}
          aria-required
          className={cn(authInputClassName, "rtl:text-end")}
          {...register("mobile")}
        />
      </LabeledField>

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

      <div className="flex flex-col gap-2">
        <label
          htmlFor="terms"
          className="flex cursor-pointer items-start gap-3 px-2 text-[15px] text-foreground"
        >
          <input
            id="terms"
            type="checkbox"
            aria-invalid={!!errors.terms}
            aria-required
            aria-describedby={errors.terms ? "terms-error" : undefined}
            className="mt-0.5 size-5 shrink-0 cursor-pointer accent-primary"
            {...register("terms")}
          />
          <span>
            {/* New tab, so reading them doesn't lose what's been typed. */}
            {t.rich("Auth.SignUp.terms", {
              terms: (chunks) => (
                <Link
                  href="/legal/terms"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary hover:underline"
                >
                  {chunks}
                </Link>
              ),
              privacy: (chunks) => (
                <Link
                  href="/legal/privacy"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary hover:underline"
                >
                  {chunks}
                </Link>
              ),
            })}
          </span>
        </label>
        <FieldError
          id="terms-error"
          className="px-6 text-sm"
          errors={[errors.terms]}
        />
      </div>

      <FieldError className="text-center" errors={[errors.root]} />

      <SubmitBtn label={t("Auth.SignUp.submit")} loading={isSubmitting} />
    </form>
  );
}
