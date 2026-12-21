import "server-only";

import { cookies } from "next/headers";
import type { Verification } from "./auth";

// The email or mobile a reset code was sent to, kept between
// /forgot-password and /reset-password. A cookie rather than `?login=`, so
// the address stays out of the URL, browser history and server logs.
export const PASSWORD_RESET_COOKIE = "falcon_password_reset";

const MAX_AGE_SECONDS = 60 * 60;

export type PasswordReset = {
  login: string;
  // Masked by the API ("+97150*****21", "ma***@example.com").
  destination: string;
};

// Cookies can only be written in Server Actions and Route Handlers.
export async function setPasswordReset(
  login: string,
  verification: Pick<Verification, "destination">,
) {
  const value: PasswordReset = {
    login,
    destination: verification.destination,
  };

  (await cookies()).set(PASSWORD_RESET_COOKIE, JSON.stringify(value), {
    httpOnly: true,
    secure: true,
    sameSite: "lax",
    path: "/",
    maxAge: MAX_AGE_SECONDS,
  });
}

export async function getPasswordReset(): Promise<PasswordReset | undefined> {
  const raw = (await cookies()).get(PASSWORD_RESET_COOKIE)?.value;
  if (!raw) return undefined;

  try {
    const value = JSON.parse(raw) as Partial<PasswordReset>;
    if (typeof value.login !== "string" || !value.login) return undefined;
    return {
      login: value.login,
      destination: String(value.destination ?? ""),
    };
  } catch {
    return undefined;
  }
}

export async function clearPasswordReset() {
  (await cookies()).delete({ name: PASSWORD_RESET_COOKIE, path: "/" });
}
