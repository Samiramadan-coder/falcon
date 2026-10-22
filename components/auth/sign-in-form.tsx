"use client";

import z from "zod";
import { T } from "@/types/common";
import { Link } from "@/i18n/navigation";
import { useTranslations } from "next-intl";
import FormInput from "../reusable/form-input";
import SubmitBtn from "../reusable/submit-btn";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, SubmitHandler } from "react-hook-form";

const signInSchema = (t: T) =>
  z.object({
    email: z.email("Invalid Email"),
    password: z.string().min(8, "Password must be at least 8 characters"),
  });

export type SignInFormValues = z.infer<ReturnType<typeof signInSchema>>;

export default function SignInForm() {
  const t = useTranslations();

  const {
    control,
    handleSubmit,
    formState: { isSubmitting },
  } = useForm<SignInFormValues>({
    defaultValues: { email: "", password: "" },
    resolver: zodResolver(signInSchema(t)),
  });

  const onSubmit: SubmitHandler<SignInFormValues> = async (data) => {
    console.log(data);
  };

  return (
    <form
      className="flex flex-col gap-4.5 mt-4.5"
      onSubmit={handleSubmit(onSubmit)}
    >
      <FormInput
        control={control}
        name="email"
        label="Email Address"
        placeholder="you@example.com"
        type="email"
        required
      />

      <div>
        <FormInput
          control={control}
          name="password"
          label="Password"
          placeholder="********"
          type="password"
          required
        />

        <Link
          href="/forgot-password"
          className="block text-end text-primary mt-2 text-[15px]"
        >
          Forgot Password?
        </Link>
      </div>

      <SubmitBtn label="Sign In" loading={isSubmitting} />
    </form>
  );
}
