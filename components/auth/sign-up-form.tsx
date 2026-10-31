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

import { useMemo } from "react";
import { signUp } from "@/lib/api/auth";
import { useForm } from "react-hook-form";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { Input } from "@/components/ui/input";
import { cn, getErrorMessage } from "@/lib/utils";
import { FieldError } from "@/components/ui/field";
import { zodResolver } from "@hookform/resolvers/zod";
import SubmitBtn from "@/components/reusable/submit-btn";
import LabeledField from "@/components/reusable/labeled-field";

export default function SignUpForm() {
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
      phone: "",
      password: "",
      password_confirmation: "",
    },
  });

  const onSubmit = async (values: SignUpValues) => {
    try {
      await signUp(values);
      router.replace("/");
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
        error={errors.phone}
        {...authFieldProps}
      >
        <Input
          id="phone"
          type="tel"
          dir="ltr"
          autoComplete="tel"
          placeholder={t("Auth.Fields.phone.placeholder")}
          aria-invalid={!!errors.phone}
          aria-required
          className={cn(authInputClassName, "rtl:text-end")}
          {...register("phone")}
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

      <FieldError className="text-center" errors={[errors.root]} />

      <SubmitBtn label={t("Auth.SignUp.submit")} loading={isSubmitting} />
    </form>
  );
}
