"use server";

import type {
  ForgotPasswordValues,
  ResetPasswordValues,
  SignInValues,
  SignUpValues,
  VerificationValues,
} from "@/lib/validations/auth";
import { api } from "./client";
import { setAuthToken } from "./auth-token";
import { runAction, type ActionResult } from "./errors";
import { User } from "@/types/common";

// Placeholders until the backend endpoints are ready. Each one resolves after
// a short delay so loading states can be seen; throw an Error from here to
// show its message as the form's error.

const simulateRequest = () =>
  new Promise<void>((resolve) => setTimeout(resolve, 800));

export async function signIn(values: SignInValues): Promise<void> {
  // TODO: call the sign-in endpoint and store the session.
  void values;
  await simulateRequest();
}

// A 422 comes back as `fieldErrors` (first message per field, already in the
// user's language); any other failure only has `message`.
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

// The user has no session cookie yet, so the token from sign up is sent
// explicitly. Once verified it becomes the session.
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

type SendOtpResponse = {
  message: string;
  verification?: Verification;
};

// Same token handling as `verify`: the user isn't signed in yet.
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
  await simulateRequest();
}

export async function resetPassword(
  values: ResetPasswordValues & { token: string },
): Promise<void> {
  // TODO: call the reset-password endpoint.
  void values;
  await simulateRequest();
}
