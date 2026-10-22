import { z } from "zod";
import type { T } from "@/types/common";
import { uaePhoneRegex } from "@/constants/common";

// Schemas are factories that take the translator so validation messages
// follow the active locale. Build them once per render with `useMemo`.

const NAME_MIN = 2;
const PASSWORD_MIN = 8;

const emailField = (t: T) => z.email(t("Auth.Validation.emailInvalid"));

const passwordField = (t: T) =>
  z
    .string()
    .min(PASSWORD_MIN, t("Auth.Validation.passwordMin", { min: PASSWORD_MIN }));

// Accepts "+971 54 326 2721", "054-326-2721", etc. and submits it without
// spaces or dashes.
const uaePhoneField = (t: T) =>
  z
    .string()
    .transform((value) => value.replace(/[\s-]/g, ""))
    .pipe(z.string().regex(uaePhoneRegex, t("Auth.Validation.phoneInvalid")));

const passwordsMatch = (t: T) => ({
  message: t("Auth.Validation.passwordsMismatch"),
  path: ["password_confirmation"],
});

const isPasswordConfirmed = (data: {
  password: string;
  password_confirmation: string;
}) => data.password === data.password_confirmation;

export const signInSchema = (t: T) =>
  z.object({
    email: emailField(t),
    password: passwordField(t),
  });

export const signUpSchema = (t: T) =>
  z
    .object({
      name: z
        .string()
        .trim()
        .min(NAME_MIN, t("Auth.Validation.nameMin", { min: NAME_MIN })),
      email: emailField(t),
      phone: uaePhoneField(t),
      password: passwordField(t),
      password_confirmation: z.string(),
    })
    .refine(isPasswordConfirmed, passwordsMatch(t));

export const forgotPasswordSchema = (t: T) =>
  z.object({
    email: emailField(t),
  });

export const resetPasswordSchema = (t: T) =>
  z
    .object({
      password: passwordField(t),
      password_confirmation: z.string(),
    })
    .refine(isPasswordConfirmed, passwordsMatch(t));

// `Input` is what the form holds, `Values` is what reaches onSubmit after
// zod's transforms (e.g. the normalized phone number).
export type SignInValues = z.output<ReturnType<typeof signInSchema>>;
export type SignUpInput = z.input<ReturnType<typeof signUpSchema>>;
export type SignUpValues = z.output<ReturnType<typeof signUpSchema>>;
export type ForgotPasswordValues = z.output<
  ReturnType<typeof forgotPasswordSchema>
>;
export type ResetPasswordValues = z.output<
  ReturnType<typeof resetPasswordSchema>
>;
