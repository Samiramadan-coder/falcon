"use client";

import z from "zod";
import { T } from "@/types/common";
import { useTranslations } from "next-intl";
import FormInput from "../reusable/form-input";
import SubmitBtn from "../reusable/submit-btn";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, SubmitHandler } from "react-hook-form";

const forgotPasswordSchema = (t: T) =>
  z.object({
    email: z.email("Invalid Email"),
  });

export type ForgotPasswordFormValues = z.infer<
  ReturnType<typeof forgotPasswordSchema>
>;

export default function ForgotPasswordForm() {
  const t = useTranslations();

  const {
    control,
    handleSubmit,
    formState: { isSubmitting },
  } = useForm<ForgotPasswordFormValues>({
    defaultValues: { email: "" },
    resolver: zodResolver(forgotPasswordSchema(t)),
  });

  const onSubmit: SubmitHandler<ForgotPasswordFormValues> = async (data) => {
    console.log(data);
  };

  return (
    <form className="flex flex-col gap-4.5" onSubmit={handleSubmit(onSubmit)}>
      <FormInput
        control={control}
        name="email"
        label="Email Address"
        placeholder="you@example.com"
        type="email"
        required
      />

      <SubmitBtn label="Send Reset Link" loading={isSubmitting} />
    </form>
  );
}
