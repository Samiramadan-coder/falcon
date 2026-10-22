"use client";

import { useMemo } from "react";
import { useForm } from "react-hook-form";
import { useTranslations } from "next-intl";
import { zodResolver } from "@hookform/resolvers/zod";
import { signUp } from "@/lib/api/auth";
import { getErrorMessage } from "@/lib/utils";
import { useRouter } from "@/i18n/navigation";
import { FieldError } from "@/components/ui/field";
import FormInput from "@/components/reusable/form-input";
import SubmitBtn from "@/components/reusable/submit-btn";
import {
  signUpSchema,
  type SignUpInput,
  type SignUpValues,
} from "@/lib/validations/auth";

export default function SignUpForm() {
  const t = useTranslations();
  const router = useRouter();
  const schema = useMemo(() => signUpSchema(t), [t]);

  // Input and output types differ because the phone number is normalized.
  const {
    control,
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
      <FormInput
        control={control}
        name="name"
        autoComplete="name"
        label={t("Auth.Fields.name.label")}
        placeholder={t("Auth.Fields.name.placeholder")}
        required
      />

      <FormInput
        control={control}
        name="email"
        type="email"
        autoComplete="email"
        label={t("Auth.Fields.email.label")}
        placeholder={t("Auth.Fields.email.placeholder")}
        required
      />

      <FormInput
        control={control}
        name="phone"
        type="tel"
        dir="ltr"
        autoComplete="tel"
        label={t("Auth.Fields.phone.label")}
        placeholder={t("Auth.Fields.phone.placeholder")}
        className="rtl:text-end"
        required
      />

      <FormInput
        control={control}
        name="password"
        type="password"
        autoComplete="new-password"
        label={t("Auth.Fields.password.label")}
        placeholder={t("Auth.Fields.password.placeholder")}
        required
      />

      <FormInput
        control={control}
        name="password_confirmation"
        type="password"
        autoComplete="new-password"
        label={t("Auth.Fields.passwordConfirmation.label")}
        placeholder={t("Auth.Fields.passwordConfirmation.placeholder")}
        required
      />

      <FieldError className="text-center" errors={[errors.root]} />

      <SubmitBtn label={t("Auth.SignUp.submit")} loading={isSubmitting} />
    </form>
  );
}
