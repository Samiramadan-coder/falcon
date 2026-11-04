import { z } from "zod";
import type { T } from "@/types/common";
import { uaePhoneRegex } from "@/constants/common";

// Schemas are factories that take the translator so validation messages
// follow the active locale. Build them once per render with `useMemo`.

const NAME_MIN = 2;
const PASSWORD_MIN = 8;
export const VERIFICATION_CODE_LENGTH = 6;

// Email Validation
const emailField = (t: T) => z.email(t("Auth.Validation.emailInvalid"));

// Password Validation
const passwordField = (t: T) =>
  z
    .string()
    .min(PASSWORD_MIN, t("Auth.Validation.passwordMin", { min: PASSWORD_MIN }))
    // Any script's letters count, so Arabic passwords pass too.
    .regex(/\p{L}/u, t("Auth.Validation.passwordLetter"));

// Accepts "+971 54 326 2721", "054-326-2721", etc. and submits it without
// spaces or dashes.
const uaePhoneField = (t: T) =>
  z
    .string()
    .transform((value) => value.replace(/[\s-]/g, ""))
    .pipe(z.string().regex(uaePhoneRegex, t("Auth.Validation.phoneInvalid")));

// One-time code sent by SMS or email
const codeField = (t: T) =>
  z
    .string()
    .trim()
    .length(
      VERIFICATION_CODE_LENGTH,
      t("Auth.Validation.codeInvalid", { length: VERIFICATION_CODE_LENGTH }),
    )
    .regex(
      /^\d+$/,
      t("Auth.Validation.codeInvalid", { length: VERIFICATION_CODE_LENGTH }),
    );

const passwordsMatch = (t: T) => ({
  message: t("Auth.Validation.passwordsMismatch"),
  path: ["password_confirmation"],
});

const isPasswordConfirmed = (data: {
  password: string;
  password_confirmation: string;
}) => data.password === data.password_confirmation;

// Sign In
export const signInSchema = (t: T) =>
  z.object({
    login: emailField(t),
    password: passwordField(t),
  });

// Sign Up
export const signUpSchema = (t: T) =>
  z
    .object({
      name: z
        .string()
        .trim()
        .min(NAME_MIN, t("Auth.Validation.nameMin", { min: NAME_MIN })),
      email: emailField(t),
      mobile: uaePhoneField(t),
      password: passwordField(t),
      password_confirmation: z.string(),
    })
    .refine(isPasswordConfirmed, passwordsMatch(t));

// Forgot Password
export const forgotPasswordSchema = (t: T) =>
  z.object({
    login: emailField(t),
  });

// Reset Password
export const resetPasswordSchema = (t: T) =>
  z
    .object({
      code: codeField(t),
      password: passwordField(t),
      password_confirmation: z.string(),
    })
    .refine(isPasswordConfirmed, passwordsMatch(t));

// Verification (code sent after sign up)
export const verificationSchema = (t: T) =>
  z.object({
    channel: z.enum(["sms", "email"]),
    code: codeField(t),
  });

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

export type VerificationValues = z.output<
  ReturnType<typeof verificationSchema>
>;

// Change Password (signed in, from the profile page)
export const changePasswordSchema = (t: T) =>
  z
    .object({
      current_password: z
        .string()
        .min(1, t("Pages.Profile.Password.currentRequired")),
      password: passwordField(t),
      password_confirmation: z.string(),
    })
    .refine(isPasswordConfirmed, passwordsMatch(t));

export type ChangePasswordValues = z.output<
  ReturnType<typeof changePasswordSchema>
>;
