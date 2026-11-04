import { routing, type Locale } from "@/i18n/routing";

// Shared by proxy.ts and the API client, so it must stay free of server-only
// imports. Paths are written without the locale prefix and match sub-paths
// too ("/bookings" also covers "/bookings/12").

export const SIGN_IN_PATH = "/sign-in";
export const HOME_PATH = "/";

// Signed-out visitors are sent to sign in first.
// TODO: add member-only pages here as they are built, e.g. "/bookings".
export const PROTECTED_ROUTES: readonly string[] = ["/more", "/profile"];

// Signed-in visitors are sent to the home page (or back to callbackUrl).
export const GUEST_ONLY_ROUTES: readonly string[] = [
  "/sign-in",
  "/sign-up",
  "/forgot-password",
  "/reset-password",
  "/verify-otp",
  "/role-select",
];

export const CALLBACK_URL_PARAM = "callbackUrl";

// Set by proxy.ts so Server Components and Server Actions know the page they
// run for; used to send the user back after signing in again.
export const PATHNAME_HEADER = "x-pathname";

function matches(pathname: string, routes: readonly string[]) {
  return routes.some(
    (route) => pathname === route || pathname.startsWith(`${route}/`),
  );
}

// "/ar/bookings" → { locale: "ar", pathname: "/bookings" }
export function splitLocale(pathname: string): {
  locale: Locale;
  pathname: string;
} {
  const [, first, ...rest] = pathname.split("/");
  const locale = routing.locales.find((item) => item === first);
  if (!locale) return { locale: routing.defaultLocale, pathname };
  return { locale, pathname: `/${rest.join("/")}` };
}

export const isProtectedRoute = (pathname: string) =>
  matches(pathname, PROTECTED_ROUTES);

export const isGuestOnlyRoute = (pathname: string) =>
  matches(pathname, GUEST_ONLY_ROUTES);

// Only same-site paths are allowed, so the param can't be used to send users
// to another site after they sign in.
export function safeCallbackUrl(
  value: string | null | undefined,
  fallback = HOME_PATH,
): string {
  if (!value || !value.startsWith("/") || value.startsWith("//")) {
    return fallback;
  }
  const hasControlChars = [...value].some((char) => char.charCodeAt(0) < 32);
  if (value.includes("\\") || hasControlChars) return fallback;

  // Never send the user back to a sign-in page or another guest-only page.
  const pathname = value.split(/[?#]/)[0];
  if (isGuestOnlyRoute(splitLocale(pathname).pathname)) return fallback;

  return value;
}
