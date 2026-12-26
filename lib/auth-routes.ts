import { routing, type Locale } from "@/i18n/routing";

// Shared by proxy.ts and the API client, so it must stay free of server-only
// imports. Paths are written without the locale prefix and match sub-paths
// too ("/bookings" also covers "/bookings/12"). A "*" stands for any one
// segment ("/academy/*/enroll" covers "/academy/lsa-pilot/enroll", not
// "/academy" or "/academy/lsa-pilot").

export const SIGN_IN_PATH = "/sign-in";
export const HOME_PATH = "/";

// Signed-out visitors are sent to sign in first.
export const PROTECTED_ROUTES: readonly string[] = [
  "/more",
  "/profile",
  // The member's bookings and each one's boarding pass.
  "/my-bookings",
  // Booking an aircraft; the fleet pages stay public.
  "/booking",
  // Booking a trial flight; the route pages stay public.
  "/trial-flights/*/book",
  // Enrolling in a course; the course list and course pages stay public
  // (server-rendered for SEO, EFA-120).
  "/academy/*/enroll",
  // Applying for membership; the membership page stays public.
  "/membership/apply",
  // The member's gift vouchers and booking credits. Buying (/gift) and
  // redeeming (/gift/redeem) stay public and ask to sign in at the last step.
  "/my-gifts",
  // Booking the flight of a company voucher.
  "/gift/redeem/book",
  // The customer's event tickets and registrations.
  "/tickets",
  // The customer's course applications and enrollments.
  "/my-courses",
  // The member's wallet and points, tax invoices and refunds.
  "/wallet",
  "/invoices",
  "/refunds",
  // The member's in-app notifications.
  "/notifications",
  // A company's corporate orders and details. The business pages, checkout and quotes stay
  // public and ask to sign in only to place the order.
  "/business/orders",
  "/business/company",
];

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

// Segment by segment, so "/booking" doesn't match "/bookings". Also used by
// the feature route map (lib/site-features.ts).
export function matchesRoute(pathname: string, route: string) {
  const want = route.split("/");
  const have = pathname.split("/");
  if (have.length < want.length) return false;
  return want.every((segment, index) =>
    segment === "*" ? have[index] !== "" : segment === have[index],
  );
}

function matches(pathname: string, routes: readonly string[]) {
  return routes.some((route) => matchesRoute(pathname, route));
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

// "/ar/more?tab=1" → "/more?tab=1". For the next-intl router, which adds the
// current locale itself.
export function stripLocale(url: string): string {
  const end = url.search(/[?#]/);
  const pathname = end === -1 ? url : url.slice(0, end);
  const rest = end === -1 ? "" : url.slice(end);
  return `${splitLocale(pathname).pathname}${rest}`;
}

// `?callbackUrl=` from a page's searchParams, or undefined if missing or unsafe.
export function readCallbackUrl(
  value: string | string[] | undefined,
): string | undefined {
  return safeCallbackUrl(typeof value === "string" ? value : null, "") || undefined;
}

// Where to go once signed in. The locale is left off because the next-intl
// router adds the current one.
export const callbackTarget = (callbackUrl?: string) =>
  callbackUrl ? stripLocale(callbackUrl) : HOME_PATH;

// The language to open after signing in. Going back to a page keeps the
// language it was in, so an Arabic visitor stays in Arabic mid-booking
// (EFA-33). Otherwise the site opens in the language saved on the account.
export function callbackLocale(
  callbackUrl: string | undefined,
  accountLocale: Locale | undefined,
): Locale | undefined {
  if (!callbackUrl) return accountLocale;
  return splitLocale(callbackUrl.split(/[?#]/)[0]).locale;
}

// Spread into a link's query so the callback survives moving between auth
// pages (sign in → sign up → verify, sign in → reset password).
export const callbackQuery = (callbackUrl?: string): Record<string, string> =>
  callbackUrl ? { [CALLBACK_URL_PARAM]: callbackUrl } : {};

// Props for auth pages that pass `?callbackUrl=` on to their forms.
export type CallbackSearchParams = Promise<{
  [CALLBACK_URL_PARAM]?: string | string[];
}>;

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
