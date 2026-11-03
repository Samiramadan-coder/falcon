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
import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { useTranslations } from "next-intl";
import { Input } from "@/components/ui/input";
import { cn, getErrorMessage } from "@/lib/utils";
import VerificationForm from "./verification-form";
import { FieldError } from "@/components/ui/field";
import { zodResolver } from "@hookform/resolvers/zod";
import SubmitBtn from "@/components/reusable/submit-btn";
import { signUp, type Verification } from "@/lib/api/auth";
import LabeledField from "@/components/reusable/labeled-field";

const SIGN_UP_FIELDS = [
  "name",
  "email",
  "mobile",
  "password",
  "password_confirmation",
] as const;

type SignUpField = (typeof SIGN_UP_FIELDS)[number];

export default function SignUpForm() {
  const t = useTranslations();
  const schema = useMemo(() => signUpSchema(t), [t]);
  // Set after sign up; the account stays unverified until the code is entered.
  const [pending, setPending] = useState<{
    token: string;
    verification: Verification;
  } | null>(null);
  const [open, setOpen] = useState(false);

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
    },
  });

  const onSubmit = async (values: SignUpValues) => {
    try {
      const result = await signUp(values);

      if (result.ok) {
        toast.success(result.data.message);
        setPending({
          token: result.data.data.token,
          verification: result.data.data.verification,
        });
        setOpen(true);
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
    <>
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

        <FieldError className="text-center" errors={[errors.root]} />

        <SubmitBtn label={t("Auth.SignUp.submit")} loading={isSubmitting} />
      </form>

      {pending && (
        <VerificationForm
          open={open}
          setOpen={setOpen}
          token={pending.token}
          verification={pending.verification}
        />
      )}
    </>
  );
}
