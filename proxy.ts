import {
  AUTH_TOKEN_COOKIE,
  SESSION_EXPIRED_PARAM,
  SESSION_EXPIRED_VALUE,
} from "./lib/api/auth-cookie";

import { routing } from "./i18n/routing";
import type { NextRequest } from "next/server";
import createMiddleware from "next-intl/middleware";

const handleI18nRouting = createMiddleware(routing);

export default function proxy(request: NextRequest) {
  const response = handleI18nRouting(request);

  // A 401 during a Server Component render can't clear the cookie itself, so
  // it redirects here with a flag and the cookie is cleared on the way in.
  const sessionExpired =
    request.nextUrl.searchParams.get(SESSION_EXPIRED_PARAM) ===
    SESSION_EXPIRED_VALUE;
  if (sessionExpired && request.cookies.has(AUTH_TOKEN_COOKIE)) {
    response.cookies.delete({ name: AUTH_TOKEN_COOKIE, path: "/" });
  }

  return response;
}

export const config = {
  // Skip API routes, Next.js internals and files with an extension
  matcher: "/((?!api|trpc|_next|_vercel|.*\\..*).*)",
};
