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
import { runAction, type ActionResult } from "./errors";
import { User } from "@/types/common";

// Sign In
type SignInResponse = {
  message: string;
  data: {
    user: User;
    token: string;
    token_type: "Bearer";
  };
};

export async function signIn(
  values: SignInValues,
): Promise<ActionResult<SignInResponse>> {
  return runAction(async () => {
    const response = await api.post<SignInResponse>("/v1/auth/login", values);

    // Save token if the user is already verified
    const user = response?.data?.user;
    if (user) {
      const isUserVerified = user.email_verified || user.mobile_verified;
      if (isUserVerified) {
        await setAuthToken(response.data.token);
      }
    }

    return response;
  });
}

// Sign Up
export type Verification = {
  channel: "sms" | "email";
  destination: string;
  expires_in: null | string;
  resend_in: number;
};

type SignUpResponse = {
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
): Promise<ActionResult<SignUpResponse>> {
  return runAction(async () => {
    const response = await api.post<SignUpResponse>(
      "/v1/auth/register",
      values,
    );
    // Not signed in yet: /verify-otp picks the token up from here.
    await setPendingVerification(
      response.data.token,
      response.data.verification,
    );
    return response;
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

// Pass `token` when starting verification from sign in; resends from
// /verify-otp leave it out and use the pending one.
export async function sendOtp(values: {
  channel: Verification["channel"];
  token?: string;
}): Promise<ActionResult<SendOtpResponse>> {
  const { token: tokenOption, ...body } = values;

  return runAction(async () => {
    const token = tokenOption ?? (await requirePendingVerification()).token;

    const response = await api.post<SendOtpResponse>(
      "/v1/auth/otp/send",
      body,
      {
        auth: false,
        skipAuthRedirect: true,
        headers: { Authorization: `Bearer ${token}` },
      },
    );

    await setPendingVerification(token, response.data);
    return response;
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
type ResetPasswordResponse = {
  message: string;
  data: {
    user: User;
    token: string;
    token_type: "Bearer";
  };
};

export async function resetPassword(
  values: ResetPasswordValues & { login: string },
): Promise<ActionResult<ResetPasswordResponse>> {
  return runAction(async () => {
    const response = await api.post<ResetPasswordResponse>(
      "/v1/auth/reset",
      values,
      { auth: false },
    );

    const token = response?.data.token;

    if (token) {
      await setAuthToken(token);
    }

    return response;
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
