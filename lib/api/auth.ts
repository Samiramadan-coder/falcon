"use server";

import type {
  SignInValues,
  SignUpValues,
  VerificationValues,
  ResetPasswordValues,
  ForgotPasswordValues,
  SignInCodeRequestValues,
  SignInCodeVerifyValues,
} from "@/lib/validations/auth";
import {
  clearPendingVerification,
  getPendingVerification,
  setPendingVerification,
} from "./pending-verification";
import {
  clearPasswordReset,
  getPasswordReset,
  setPasswordReset,
} from "./password-reset";
import { api } from "./client";
import { resolveLocale } from "./locale";
import { clearAuthToken, setAuthToken } from "./auth-token";
import { redirect } from "@/i18n/navigation";
import { HOME_PATH, SIGN_IN_PATH } from "@/lib/auth-routes";
import { getTranslations } from "next-intl/server";
import {
  ApiError,
  runAction,
  ValidationError,
  type ActionResult,
} from "./errors";
import { User } from "@/types/common";

// The bearer token never leaves the server: actions keep it in an httpOnly
// cookie and return only what the forms need. Anything an action returns is
// sent to the browser, where page scripts could read it.

// Sign In
type SignInApiResponse = {
  message: string;
  data: {
    user: User;
    token: string;
    token_type: "Bearer";
  };
};

export type SignInResult = {
  message: string;
  // True when the account isn't verified yet: a code was sent and the user
  // should continue on /verify-otp.
  verificationRequired: boolean;
  // The account's saved language, to open the site in it after sign in.
  language: User["language"];
};

export async function signIn(
  values: SignInValues,
): Promise<ActionResult<SignInResult>> {
  return runAction(async () => {
    const response = await api.post<SignInApiResponse>(
      "/v1/auth/login",
      values,
    );
    const { user, token } = response.data;

    if (user.email_verified || user.mobile_verified) {
      await setAuthToken(token);
      return {
        message: response.message,
        verificationRequired: false,
        language: user.language,
      };
    }

    // Not verified: send a code now, on the server, and park the token in
    // the pending cookie for /verify-otp.
    try {
      const otp = await requestOtp(token, "sms");
      return {
        message: otp.message,
        verificationRequired: true,
        language: user.language,
      };
    } catch (error) {
      // A code went out less than a minute ago (e.g. signed up, left the
      // code page, signed in again). That code still works, so go on to
      // /verify-otp and let its countdown cover the wait.
      const retryAfter = resendTooSoonSeconds(error);
      if (retryAfter === undefined) throw error;

      await setPendingVerification(token, {
        channel: "sms",
        destination: maskMobile(user.mobile),
        expires_in: null,
        resend_in: retryAfter,
      });
      const t = await getTranslations({
        locale: await resolveLocale(),
        namespace: "Auth.Verification",
      });
      return {
        message: t("alreadySent"),
        verificationRequired: true,
        language: user.language,
      };
    }
  });
}

// Seconds left from an otp_resend_too_soon error, or undefined for any
// other error.
function resendTooSoonSeconds(error: unknown): number | undefined {
  if (!(error instanceof ApiError)) return undefined;
  const body = error.body as
    | { code?: unknown; data?: { retry_after?: unknown } }
    | undefined;
  if (body?.code !== "otp_resend_too_soon") return undefined;
  return Number(body.data?.retry_after) || 0;
}

// "+971509871221" → "+97150*****21", the way the API masks it.
function maskMobile(mobile: string) {
  if (mobile.length <= 8) return mobile;
  return `${mobile.slice(0, 6)}${"*".repeat(mobile.length - 8)}${mobile.slice(-2)}`;
}

// Sign Up
export type Verification = {
  channel: "sms" | "email";
  destination: string;
  expires_in: null | string;
  resend_in: number;
};

type SignUpApiResponse = {
  message: string;
  data: {
    user: User;
    token: string;
    token_type: "Bearer";
    verification: Verification;
  };
};

export async function signUp(
  values: SignUpValues,
): Promise<ActionResult<{ message: string }>> {
  return runAction(async () => {
    // Checked here too, since a Server Action can be called without the form.
    // The API doesn't take the flag, so it isn't sent.
    const { terms, ...body } = values;
    const locale = await resolveLocale();
    if (terms !== true) {
      const t = await getTranslations({ locale, namespace: "Auth.Validation" });
      const message = t("termsRequired");
      throw new ValidationError(message, { terms: message });
    }

    // Saved on the account, so signing in later opens the site in the
    // language the customer signed up in.
    const response = await api.post<SignUpApiResponse>("/v1/auth/register", {
      ...body,
      language: locale,
    });
    // Not signed in yet: /verify-otp picks the token up from here.
    await setPendingVerification(
      response.data.token,
      response.data.verification,
    );
    return { message: response.message };
  });
}

// The token of the user waiting on /verify-otp. Without one (expired or
// opened directly) there is nothing to verify, so start over at sign in.
async function requirePendingVerification() {
  const pending = await getPendingVerification();
  if (pending) return pending;

  return redirect({ href: SIGN_IN_PATH, locale: await resolveLocale() });
}

// Verify Otp
type VerifyResponse = {
  message: string;
  data?: {
    user: User;
  };
};

export async function verify(
  values: VerificationValues,
): Promise<ActionResult<VerifyResponse>> {
  return runAction(async () => {
    const { token } = await requirePendingVerification();

    const response = await api.post<VerifyResponse>(
      "/v1/auth/otp/verify",
      values,
      {
        auth: false,
        skipAuthRedirect: true,
        headers: { Authorization: `Bearer ${token}` },
      },
    );

    // Verified: the pending token becomes the session.
    await setAuthToken(token);
    await clearPendingVerification();
    return response;
  });
}

// Resend Otp
type SendOtpResponse = {
  message: string;
  data: Verification;
};

// Sends a code for `token` and stores it as the pending verification. Not
// exported, so it can't be called from the browser with an arbitrary token.
async function requestOtp(token: string, channel: Verification["channel"]) {
  const response = await api.post<SendOtpResponse>(
    "/v1/auth/otp/send",
    { channel },
    {
      auth: false,
      skipAuthRedirect: true,
      headers: { Authorization: `Bearer ${token}` },
    },
  );

  await setPendingVerification(token, response.data);
  return response;
}

// Resend from /verify-otp. The token only ever comes from the pending cookie.
export async function sendOtp(values: {
  channel: Verification["channel"];
}): Promise<ActionResult<SendOtpResponse>> {
  return runAction(async () => {
    const { token } = await requirePendingVerification();
    return requestOtp(token, values.channel);
  });
}

// Forgot Password
type ForgotPasswordResponse = {
  message: string;
  data: Verification;
};

// The address goes into an httpOnly cookie for /reset-password, never the URL.
export async function requestPasswordReset(
  values: ForgotPasswordValues,
): Promise<ActionResult<{ message: string }>> {
  return runAction(async () => {
    try {
      const response = await api.post<ForgotPasswordResponse>(
        "/v1/auth/forgot",
        values,
        { auth: false },
      );
      await setPasswordReset(values.login, {
        destination: response.data?.destination ?? values.login,
      });
      return { message: response.message };
    } catch (error) {
      // Asked again within a minute for the same address: the code already
      // sent still works, so go on to /reset-password.
      const pending = await getPasswordReset();
      if (
        resendTooSoonSeconds(error) === undefined ||
        pending?.login !== values.login
      ) {
        throw error;
      }
      const t = await getTranslations({
        locale: await resolveLocale(),
        namespace: "Auth.Verification",
      });
      return { message: t("alreadySent") };
    }
  });
}

// The address the reset code went to. Without one (expired or opened
// directly) start over at /forgot-password.
async function requirePasswordReset() {
  const reset = await getPasswordReset();
  if (reset) return reset;

  return redirect({ href: "/forgot-password", locale: await resolveLocale() });
}

// Check Reset Code: tells whether the code is right before the new password
// is asked for. The code isn't used up; /auth/reset takes it again.
export async function checkResetCode(values: {
  code: string;
}): Promise<ActionResult<{ message: string }>> {
  return runAction(async () => {
    const { login } = await requirePasswordReset();
    const response = await api.post<{ message: string }>(
      "/v1/auth/reset/check-code",
      { login, code: values.code },
      { auth: false },
    );
    return { message: response.message };
  });
}

// Reset Password
type ResetPasswordApiResponse = {
  message: string;
  data?: {
    user: User;
    token?: string;
    token_type: "Bearer";
  };
};

export async function resetPassword(
  values: ResetPasswordValues,
): Promise<ActionResult<{ message: string }>> {
  return runAction(async () => {
    const { login } = await requirePasswordReset();
    const response = await api.post<ResetPasswordApiResponse>(
      "/v1/auth/reset",
      { ...values, login },
      { auth: false },
    );

    const token = response.data?.token;
    if (token) await setAuthToken(token);
    await clearPasswordReset();

    return { message: response.message };
  });
}

// Sign In With Phone Code (passwordless)
export async function requestSignInCode(
  values: SignInCodeRequestValues,
): Promise<ActionResult<{ message: string; resendIn: number; destination: string }>> {
  return runAction(async () => {
    const response = await api.post<SendOtpResponse>(
      "/v1/auth/login/phone/request",
      values,
      { auth: false },
    );
    return {
      message: response.message,
      resendIn: Number(response.data?.resend_in) || 0,
      destination: response.data?.destination ?? values.mobile,
    };
  });
}

export async function verifySignInCode(
  values: SignInCodeVerifyValues,
): Promise<ActionResult<SignInResult>> {
  return runAction(async () => {
    const response = await api.post<SignInApiResponse>(
      "/v1/auth/login/phone/verify",
      values,
      { auth: false, skipAuthRedirect: true },
    );
    // The code proves the phone, so the account counts as verified.
    await setAuthToken(response.data.token);
    await clearPendingVerification();
    return {
      message: response.message,
      verificationRequired: false,
      language: response.data.user.language,
    };
  });
}

// Sign Out
export async function signOut() {
  try {
    // A 401 means the token is already dead, which is the goal anyway.
    await api.post("/v1/auth/logout", undefined, { skipAuthRedirect: true });
  } catch (error) {
    console.error("[auth] Logout request failed", error);
  }

  // Sign out locally even if the API call failed.
  await clearAuthToken();
  redirect({ href: HOME_PATH, locale: await resolveLocale() });
}

// Delete Account (DELETE /me): the backend anonymises the personal data and
// ends every session. Returns instead of redirecting, so the form can show
// the confirmation before going home.
const DELETE_REASON_MAX = 500;

export async function deleteAccount(values: {
  reason: string;
}): Promise<ActionResult<{ message: string }>> {
  return runAction(async () => {
    // The form checks this too; this guards direct calls to the action.
    const reason = String(values.reason ?? "").trim();
    if (!reason || reason.length > DELETE_REASON_MAX) {
      const t = await getTranslations({
        locale: await resolveLocale(),
        namespace: "Pages.Profile.DeleteAccount",
      });
      const message = t("reasonRequired", { max: DELETE_REASON_MAX });
      throw new ValidationError(message, { reason: message });
    }

    const response = await api.delete<{ message: string }>("/v1/me", {
      body: { reason },
    });
    await clearAuthToken();
    return { message: response.message };
  });
}

// Sign Out From All Devices: ends every token and session of the customer,
// this one included. Unlike signOut, a failure is shown and the customer
// stays signed in, since the other devices may still be signed in.
export async function signOutEverywhere(): Promise<ActionResult> {
  const result = await runAction(async () => {
    await api.post("/v1/auth/logout-all", undefined, {
      skipAuthRedirect: true,
    });
  });
  // A 401 means this token is dead already; the others can't be reached
  // with it either, so treat it like a plain sign out.
  if (!result.ok && result.code !== "unauthenticated") return result;

  await clearAuthToken();
  return redirect({ href: HOME_PATH, locale: await resolveLocale() });
}
