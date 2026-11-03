"use server";

import type {
  SignInValues,
  SignUpValues,
  VerificationValues,
  ResetPasswordValues,
  ForgotPasswordValues,
} from "@/lib/validations/auth";
import { api } from "./client";
import { setAuthToken } from "./auth-token";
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
  channel: "sms";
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
  return runAction(() => api.post<SignUpResponse>("/v1/auth/register", values));
}

// Verify Otp
type VerifyResponse = {
  message: string;
  data?: {
    user: User;
  };
};

export async function verify(
  values: VerificationValues & { token: string },
): Promise<ActionResult<VerifyResponse>> {
  const { token, ...body } = values;

  return runAction(async () => {
    const response = await api.post<VerifyResponse>(
      "/v1/auth/otp/verify",
      body,
      {
        auth: false,
        skipAuthRedirect: true,
        headers: { Authorization: `Bearer ${token}` },
      },
    );
    await setAuthToken(token);
    return response;
  });
}

// Resend Otp
type SendOtpResponse = {
  message: string;
  data: Verification;
};

export async function sendOtp(values: {
  channel: Verification["channel"];
  token: string;
}): Promise<ActionResult<SendOtpResponse>> {
  const { token, ...body } = values;

  return runAction(() =>
    api.post<SendOtpResponse>("/v1/auth/otp/send", body, {
      auth: false,
      skipAuthRedirect: true,
      headers: { Authorization: `Bearer ${token}` },
    }),
  );
}

export async function requestPasswordReset(
  values: ForgotPasswordValues,
): Promise<void> {
  // TODO: call the forgot-password endpoint.
  void values;
  // await simulateRequest();
}

export async function resetPassword(
  values: ResetPasswordValues & { token: string },
): Promise<void> {
  // TODO: call the reset-password endpoint.
  void values;
  // await simulateRequest();
}
