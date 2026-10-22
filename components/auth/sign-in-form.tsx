"use client";

import { useMemo } from "react";
import { useForm } from "react-hook-form";
import { useTranslations } from "next-intl";
import { zodResolver } from "@hookform/resolvers/zod";
import { signIn } from "@/lib/api/auth";
import { getErrorMessage } from "@/lib/utils";
import { Link, useRouter } from "@/i18n/navigation";
import { FieldError } from "@/components/ui/field";
import FormInput from "@/components/reusable/form-input";
import SubmitBtn from "@/components/reusable/submit-btn";
import { signInSchema, type SignInValues } from "@/lib/validations/auth";

export default function SignInForm() {
  const t = useTranslations();
  const router = useRouter();
  const schema = useMemo(() => signInSchema(t), [t]);

  const {
    control,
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
      <FormInput
        control={control}
        name="email"
        type="email"
        autoComplete="email"
        label={t("Auth.Fields.email.label")}
        placeholder={t("Auth.Fields.email.placeholder")}
        required
      />

      <div className="flex flex-col gap-2">
        <FormInput
          control={control}
          name="password"
          type="password"
          autoComplete="current-password"
          label={t("Auth.Fields.password.label")}
          placeholder={t("Auth.Fields.password.placeholder")}
          required
        />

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
