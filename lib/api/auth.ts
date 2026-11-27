"use server";

import type {
  SignInValues,
  SignUpValues,
  VerificationValues,
  ResetPasswordValues,
  ForgotPasswordValues,
} from "@/lib/validations/auth";
import {
  clearPendingVerification,
  getPendingVerification,
  setPendingVerification,
} from "./pending-verification";
import { api } from "./client";
import { resolveLocale } from "./locale";
import { clearAuthToken, setAuthToken } from "./auth-token";
import { redirect } from "@/i18n/navigation";
import { HOME_PATH, SIGN_IN_PATH } from "@/lib/auth-routes";
import { getTranslations } from "next-intl/server";
import { runAction, ValidationError, type ActionResult } from "./errors";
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
    const otp = await requestOtp(token, "sms");
    return {
      message: otp.message,
      verificationRequired: true,
      language: user.language,
    };
  });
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
    if (terms !== true) {
      const t = await getTranslations({
        locale: await resolveLocale(),
        namespace: "Auth.Validation",
      });
      const message = t("termsRequired");
      throw new ValidationError(message, { terms: message });
    }

    const response = await api.post<SignUpApiResponse>(
      "/v1/auth/register",
      body,
    );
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

export async function requestPasswordReset(
  values: ForgotPasswordValues,
): Promise<ActionResult<ForgotPasswordResponse>> {
  return runAction(() =>
    api.post<ForgotPasswordResponse>("/v1/auth/forgot", values, {
      auth: false,
    }),
  );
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
  values: ResetPasswordValues & { login: string },
): Promise<ActionResult<{ message: string }>> {
  return runAction(async () => {
    const response = await api.post<ResetPasswordApiResponse>(
      "/v1/auth/reset",
      values,
      { auth: false },
    );

    const token = response.data?.token;
    if (token) await setAuthToken(token);

    return { message: response.message };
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
