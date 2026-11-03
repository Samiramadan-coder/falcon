import "server-only";

import { cookies } from "next/headers";
import type { Verification } from "./auth";

// Holds the token of a user who signed up (or signed in) but hasn't entered
// their code yet, so /verify-otp can finish the job without the token ever
// reaching the URL or client JS. It only becomes the session once verified.
export const PENDING_VERIFICATION_COOKIE = "falcon_pending_verification";

const MAX_AGE_SECONDS = 60 * 60;

export type PendingVerification = {
  token: string;
  channel: Verification["channel"];
  destination: string;
  // Epoch milliseconds; survives a page reload unlike a plain countdown.
  resendAt: number;
};

// Cookies can only be written in Server Actions and Route Handlers.
export async function setPendingVerification(
  token: string,
  verification: Verification,
) {
  const value: PendingVerification = {
    token,
    channel: verification.channel,
    destination: verification.destination,
    resendAt: Date.now() + (Number(verification.resend_in) || 0) * 1000,
  };

  (await cookies()).set(PENDING_VERIFICATION_COOKIE, JSON.stringify(value), {
    httpOnly: true,
    secure: true,
    sameSite: "lax",
    path: "/",
    maxAge: MAX_AGE_SECONDS,
  });
}

export async function getPendingVerification(): Promise<
  PendingVerification | undefined
> {
  const raw = (await cookies()).get(PENDING_VERIFICATION_COOKIE)?.value;
  if (!raw) return undefined;

  try {
    const value = JSON.parse(raw) as Partial<PendingVerification>;
    if (typeof value.token !== "string" || !value.token) return undefined;
    return {
      token: value.token,
      channel: value.channel === "email" ? "email" : "sms",
      destination: String(value.destination ?? ""),
      resendAt: Number(value.resendAt) || 0,
    };
  } catch {
    return undefined;
  }
}

export async function clearPendingVerification() {
  (await cookies()).delete({ name: PENDING_VERIFICATION_COOKIE, path: "/" });
}

export const secondsUntilResend = (pending: PendingVerification) =>
  Math.max(0, Math.ceil((pending.resendAt - Date.now()) / 1000));
