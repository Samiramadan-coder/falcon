"use client";

import { useMemo } from "react";
import { useForm } from "react-hook-form";
import { useTranslations } from "next-intl";
import { zodResolver } from "@hookform/resolvers/zod";
import { signIn } from "@/lib/api/auth";
import { getErrorMessage } from "@/lib/utils";
import { Link, useRouter } from "@/i18n/navigation";
import { Input } from "@/components/ui/input";
import { FieldError } from "@/components/ui/field";
import SubmitBtn from "@/components/reusable/submit-btn";
import LabeledField from "@/components/reusable/labeled-field";
import { signInSchema, type SignInValues } from "@/lib/validations/auth";
import {
  authFieldProps,
  authInputClassName,
} from "../../constants/auth-field-styles";

export default function SignInForm() {
  const t = useTranslations();
  const router = useRouter();
  const schema = useMemo(() => signInSchema(t), [t]);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<SignInValues>({
    resolver: zodResolver(schema),
    defaultValues: { email: "", password: "" },
  });

  const onSubmit = async (values: SignInValues) => {
    try {
      await signIn(values);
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
            autoComplete="current-password"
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
  );
}
