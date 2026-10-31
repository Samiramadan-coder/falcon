import "server-only";

import { cookies } from "next/headers";
import { AUTH_TOKEN_COOKIE } from "./auth-cookie";

export { AUTH_TOKEN_COOKIE };

export async function getAuthToken(): Promise<string | undefined> {
  return (await cookies()).get(AUTH_TOKEN_COOKIE)?.value || undefined;
}

// Cookies can only be written in Server Actions and Route Handlers; both of
// these throw if called while rendering a Server Component.
export async function setAuthToken(token: string, maxAge?: number) {
  (await cookies()).set(AUTH_TOKEN_COOKIE, token, {
    httpOnly: true,
    secure: true,
    sameSite: "lax",
    path: "/",
    maxAge,
  });
}

export async function clearAuthToken() {
  (await cookies()).delete({ name: AUTH_TOKEN_COOKIE, path: "/" });
}
