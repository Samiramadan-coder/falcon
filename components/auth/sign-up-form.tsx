"use client";

import z from "zod";
import { T } from "@/types/common";
import { useTranslations } from "next-intl";
import FormInput from "../reusable/form-input";
import SubmitBtn from "../reusable/submit-btn";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, SubmitHandler } from "react-hook-form";
import { uaePhoneRegex } from "@/constants/common";

const signUpSchema = (t: T) =>
  z
    .object({
      name: z.string().min(2, "Name Is Required"),
      email: z.email("Invalid Email"),
      phone: z
        .string()
        .transform((v) => v.replace(/[\s-]/g, ""))
        .pipe(z.string().regex(uaePhoneRegex, "Invalid UAE phone number")),
      password: z.string().min(8, "Password must be at least 8 characters"),
      password_confirmation: z.string(),
    })
    .refine((d) => d.password === d.password_confirmation, {
      message: "Passwords do not match",
      path: ["password_confirmation"],
    });

export type SignUpFormValues = z.infer<ReturnType<typeof signUpSchema>>;

export default function SignUpForm() {
  const t = useTranslations();

  const {
    control,
    handleSubmit,
    formState: { isSubmitting },
  } = useForm<SignUpFormValues>({
    defaultValues: { email: "", password: "" },
    resolver: zodResolver(signUpSchema(t)),
  });

  const onSubmit: SubmitHandler<SignUpFormValues> = async (data) => {
    console.log(data);
  };

  return (
    <form
      className="flex flex-col gap-4.5 mt-4.5"
      onSubmit={handleSubmit(onSubmit)}
    >
      <FormInput
        control={control}
        name="name"
        label="Full Name"
        placeholder="Ahmed Al Mansoori"
        type="text"
        required
      />

      <FormInput
        control={control}
        name="email"
        label="Email Address"
        placeholder="you@example.com"
        type="email"
        required
      />

      <FormInput
        control={control}
        name="phone"
        label="Phone Number"
        placeholder="+971 54 326 2721"
        type="tel"
        required
      />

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

      <SubmitBtn label="Register" loading={isSubmitting} />
    </form>
  );
}
