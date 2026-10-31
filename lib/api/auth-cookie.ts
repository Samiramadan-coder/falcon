// Shared by the API client and proxy.ts, so it must stay free of
// server-only imports.
export const AUTH_TOKEN_COOKIE = "falcon_token";

// Added to the sign-in URL after a 401 so the proxy knows to clear the cookie.
export const SESSION_EXPIRED_PARAM = "session";
export const SESSION_EXPIRED_VALUE = "expired";
