import {
  AUTH_TOKEN_COOKIE,
  SESSION_EXPIRED_PARAM,
  SESSION_EXPIRED_VALUE,
} from "./lib/api/auth-cookie";

import {
  HOME_PATH,
  splitLocale,
  SIGN_IN_PATH,
  safeCallbackUrl,
  PATHNAME_HEADER,
  isGuestOnlyRoute,
  isProtectedRoute,
  CALLBACK_URL_PARAM,
} from "./lib/auth-routes";

import { featuresForHref, isHrefOn } from "./lib/site-features";
import { getProxyFeatures } from "./lib/site-config-source";

import createMiddleware from "next-intl/middleware";
import { routing, type Locale } from "./i18n/routing";
import { NextResponse, type NextRequest } from "next/server";

const handleI18nRouting = createMiddleware(routing);

const OVERRIDE_HEADERS = "x-middleware-override-headers";

const localize = (locale: Locale, pathname: string) =>
  locale === routing.defaultLocale
    ? pathname
    : `/${locale}${pathname === "/" ? "" : pathname}`;

// Adds a header to the request the page sees. next-intl may already have
// overridden the request headers (to pass the locale), so merge with those
// rather than replacing them.
function forwardRequestHeader(
  request: NextRequest,
  response: NextResponse,
  name: string,
  value: string,
) {
  const existing = response.headers.get(OVERRIDE_HEADERS);
  if (existing === null) {
    request.headers.forEach((headerValue, key) =>
      response.headers.set(`x-middleware-request-${key}`, headerValue),
    );
  }

  const keys = new Set(
    existing === null ? [...request.headers.keys()] : existing.split(","),
  );
  keys.add(name);
  response.headers.set(`x-middleware-request-${name}`, value);
  response.headers.set(OVERRIDE_HEADERS, [...keys].join(","));
}

async function isPageClosed(pathname: string) {
  if (featuresForHref(pathname).length === 0) return false;
  return !isHrefOn(await getProxyFeatures(), pathname);
}

export default async function proxy(request: NextRequest) {
  const { nextUrl, cookies } = request;
  const { locale, pathname } = splitLocale(nextUrl.pathname);
  const currentUrl = `${nextUrl.pathname}${nextUrl.search}`;

  // Set by the API client after a 401. The token is known to be invalid, so
  // the visitor counts as signed out and the cookie is cleared below.
  const sessionExpired =
    nextUrl.searchParams.get(SESSION_EXPIRED_PARAM) === SESSION_EXPIRED_VALUE;
  const signedIn = cookies.has(AUTH_TOKEN_COOKIE) && !sessionExpired;

  // A page closed by a feature switch answers "unavailable" (FeatureGate's
  // 404) to everyone, so a signed-out visitor isn't sent to sign in first
  // only to land on it afterwards (EFA-73). The switches are loaded only
  // for this case.
  if (
    !signedIn &&
    isProtectedRoute(pathname) &&
    !(await isPageClosed(pathname))
  ) {
    const url = new URL(localize(locale, SIGN_IN_PATH), nextUrl);
    url.searchParams.set(CALLBACK_URL_PARAM, currentUrl);
    return NextResponse.redirect(url);
  }

  if (signedIn && isGuestOnlyRoute(pathname)) {
    const target = safeCallbackUrl(
      nextUrl.searchParams.get(CALLBACK_URL_PARAM),
      localize(locale, HOME_PATH),
    );
    return NextResponse.redirect(new URL(target, nextUrl));
  }

  const response = handleI18nRouting(request);

  if (sessionExpired && cookies.has(AUTH_TOKEN_COOKIE)) {
    response.cookies.delete({ name: AUTH_TOKEN_COOKIE, path: "/" });
  }

  // Always overwritten, so a client can't send its own value.
  if (!response.headers.has("location")) {
    forwardRequestHeader(request, response, PATHNAME_HEADER, currentUrl);
  }

  return response;
}

export const config = {
  // Skip API routes, Next.js internals and files with an extension
  matcher: "/((?!api|trpc|_next|_vercel|.*\\..*).*)",
};
