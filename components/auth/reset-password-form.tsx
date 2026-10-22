"use client";

import z from "zod";
import { T } from "@/types/common";
import { useTranslations } from "next-intl";
import FormInput from "../reusable/form-input";
import SubmitBtn from "../reusable/submit-btn";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, SubmitHandler } from "react-hook-form";

const resetPasswordSchema = (t: T) =>
  z
    .object({
      password: z.string().min(8, "Password must be at least 8 characters"),
      password_confirmation: z.string(),
    })
    .refine((d) => d.password === d.password_confirmation, {
      message: "Passwords do not match",
      path: ["password_confirmation"],
    });

export type ResetPasswordFormValues = z.infer<
  ReturnType<typeof resetPasswordSchema>
>;

export default function ResetPasswordForm() {
  const t = useTranslations();

  const {
    control,
    handleSubmit,
    formState: { isSubmitting },
  } = useForm<ResetPasswordFormValues>({
    defaultValues: { password: "", password_confirmation: "" },
    resolver: zodResolver(resetPasswordSchema(t)),
  });

  const onSubmit: SubmitHandler<ResetPasswordFormValues> = async (data) => {
    console.log(data);
  };

  return (
    <form className="flex flex-col gap-4.5" onSubmit={handleSubmit(onSubmit)}>
      <FormInput
        control={control}
        name="password"
        label="Password"
        placeholder="********"
        type="password"
        required
      />

      <FormInput
        control={control}
        name="password_confirmation"
        label="Confirm Password"
        placeholder="********"
        type="password"
        required
      />

      <SubmitBtn label="Reset Password" loading={isSubmitting} />
    </form>
  );
}
