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

// A password being chosen (sign up, reset, change). The API also asks for a
// number there; any script's digits count. Sign in leaves it out so an
// older password still reaches the API.
const newPasswordField = (t: T) =>
  passwordField(t).regex(/\p{Nd}/u, t("Auth.Validation.passwordNumber"));

// Accepts "+971 54 326 2721", "054-326-2721", etc. and submits it without
// spaces or dashes.
const uaePhoneField = (t: T) =>
  z
    .string()
    .transform((value) => value.replace(/[\s-]/g, ""))
    .pipe(z.string().regex(uaePhoneRegex, t("Auth.Validation.phoneInvalid")));

// Email or UAE mobile, sent as `login` (sign in, forgot password). A value
// with "@" is checked as an email; anything else as a mobile, normalized the
// same way as the sign-up phone field.
const loginField = (t: T) =>
  z
    .string()
    .trim()
    .transform((value, ctx) => {
      if (value.includes("@")) {
        if (z.email().safeParse(value).success) return value;
        ctx.addIssue({
          code: "custom",
          message: t("Auth.Validation.emailInvalid"),
        });
        return z.NEVER;
      }

      const mobile = uaePhoneField(t).safeParse(value);
      if (mobile.success) return mobile.data;
      ctx.addIssue({
        code: "custom",
        message: t("Auth.Validation.loginInvalid"),
      });
      return z.NEVER;
    });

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
    login: loginField(t),
    password: passwordField(t),
  });

const nameField = (t: T) =>
  z
    .string()
    .trim()
    .min(NAME_MIN, t("Auth.Validation.nameMin", { min: NAME_MIN }));

// Sign Up
export const signUpSchema = (t: T) =>
  z
    .object({
      name: nameField(t),
      email: emailField(t),
      mobile: uaePhoneField(t),
      password: newPasswordField(t),
      password_confirmation: z.string(),
      // Must be ticked; the Terms and Privacy policy checkbox.
      terms: z.boolean().refine(Boolean, t("Auth.Validation.termsRequired")),
    })
    .refine(isPasswordConfirmed, passwordsMatch(t));

// Forgot Password
export const forgotPasswordSchema = (t: T) =>
  z.object({
    login: loginField(t),
  });

// Reset Password
export const resetPasswordSchema = (t: T) =>
  z
    .object({
      code: codeField(t),
      password: newPasswordField(t),
      password_confirmation: z.string(),
    })
    .refine(isPasswordConfirmed, passwordsMatch(t));

// Sign In With Phone Code: the mobile first, then the code sent to it.
export const signInCodeRequestSchema = (t: T) =>
  z.object({
    mobile: uaePhoneField(t),
  });

export const signInCodeVerifySchema = (t: T) =>
  z.object({
    mobile: uaePhoneField(t),
    code: codeField(t),
  });

export type SignInCodeRequestInput = z.input<
  ReturnType<typeof signInCodeRequestSchema>
>;

export type SignInCodeRequestValues = z.output<
  ReturnType<typeof signInCodeRequestSchema>
>;

export type SignInCodeVerifyValues = z.output<
  ReturnType<typeof signInCodeVerifySchema>
>;

// Verification (code sent after sign up)
export const verificationSchema = (t: T) =>
  z.object({
    channel: z.enum(["sms", "email"]),
    code: codeField(t),
  });

// `Input` is what the form holds, `Values` is what reaches onSubmit after
// zod's transforms (e.g. the normalized phone number).
export type SignInInput = z.input<ReturnType<typeof signInSchema>>;

export type SignInValues = z.output<ReturnType<typeof signInSchema>>;

export type SignUpInput = z.input<ReturnType<typeof signUpSchema>>;

export type SignUpValues = z.output<ReturnType<typeof signUpSchema>>;

export type ForgotPasswordInput = z.input<
  ReturnType<typeof forgotPasswordSchema>
>;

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
      password: newPasswordField(t),
      password_confirmation: z.string(),
    })
    .refine(isPasswordConfirmed, passwordsMatch(t));

export type ChangePasswordValues = z.output<
  ReturnType<typeof changePasswordSchema>
>;

// Profile Details. Empty optional fields are sent as null to clear them.
const emptyToNull = (value: string) => value || null;

// Email and mobile aren't here: they are the sign-in identities, which
// PATCH /me doesn't change, so the form shows them read-only.
export const profileDetailsSchema = (t: T) =>
  z.object({
    name: nameField(t),
    date_of_birth: z
      .string()
      .refine(
        // yyyy-mm-dd compares correctly as a string.
        (value) => !value || value <= new Date().toISOString().slice(0, 10),
        t("Pages.Profile.Details.dateOfBirthFuture"),
      )
      .transform(emptyToNull),
    nationality: z.string().transform(emptyToNull),
  });

export type ProfileDetailsInput = z.input<
  ReturnType<typeof profileDetailsSchema>
>;

export type ProfileDetailsValues = z.output<
  ReturnType<typeof profileDetailsSchema>
>;

// Emergency Contact
export const EMERGENCY_RELATIONSHIPS = [
  "spouse",
  "parent",
  "sibling",
  "child",
  "friend",
  "other",
] as const;

export const emergencyContactSchema = (t: T) =>
  z.object({
    name: nameField(t),
    // Starts as "" (nothing picked), so the form holds a plain string.
    relationship: z.string().pipe(
      z.enum(EMERGENCY_RELATIONSHIPS, {
        error: t("Pages.Profile.Emergency.relationshipRequired"),
      }),
    ),
    phone: anyCountryPhoneField(t),
  });

// Emergency contacts can live abroad: any country with its code ("+966 50
// 123 4567", "00966…"), or a UAE number as for the mobile. The API stores
// it in E.164.
const anyCountryPhoneField = (t: T) =>
  z
    .string()
    .transform((value) => value.replace(/[\s()-]/g, "").replace(/^00/, "+"))
    .pipe(
      z
        .string()
        .refine(
          (value) => /^\+[1-9]\d{7,14}$/.test(value) || uaePhoneRegex.test(value),
          t("Pages.Profile.Emergency.phoneInvalid"),
        ),
    );

export type EmergencyContactInput = z.input<
  ReturnType<typeof emergencyContactSchema>
>;

export type EmergencyContactValues = z.output<
  ReturnType<typeof emergencyContactSchema>
>;
