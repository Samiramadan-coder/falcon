import "server-only";

import {
  ApiError,
  NetworkError,
  getGenericErrorMessage,
  toApiError,
} from "./errors";
import { redirect } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { unstable_rethrow } from "next/navigation";
import { headers as requestHeaders } from "next/headers";
import {
  CALLBACK_URL_PARAM,
  PATHNAME_HEADER,
  SIGN_IN_PATH,
  safeCallbackUrl,
} from "@/lib/auth-routes";
import { SESSION_EXPIRED_PARAM, SESSION_EXPIRED_VALUE } from "./auth-cookie";
import { clearAuthToken, getAuthToken } from "./auth-token";
import { resolveLocale } from "./locale";

export { toFormData } from "./form-data";

const DEFAULT_TIMEOUT_MS = 15_000;

type HttpMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

export type ResponseType = "json" | "text" | "blob" | "arrayBuffer" | "stream";

// A downloaded file plus the metadata needed to serve or save it.
export type ApiFile<T> = {
  data: T;
  contentType: string | null;
  filename: string | null;
};

type ResponseFor<R extends ResponseType, T> = R extends "text"
  ? string
  : R extends "arrayBuffer"
    ? ArrayBuffer
    : R extends "blob"
      ? ApiFile<Blob>
      : R extends "stream"
        ? ApiFile<ReadableStream<Uint8Array>>
        : T;

type QueryValue = string | number | boolean | null | undefined;

export type RequestOptions<R extends ResponseType = "json"> = Omit<
  RequestInit,
  "method" | "body" | "headers"
> & {
  headers?: HeadersInit;
  query?: Record<string, QueryValue | QueryValue[]>;
  responseType?: R;
  // Milliseconds; pass 0 to disable.
  timeout?: number;
  // Return the 401 to the caller instead of logging out (e.g. the login call).
  skipAuthRedirect?: boolean;
  // Skip the cookie read for public endpoints.
  auth?: boolean;
  locale?: Locale;
};

function getBaseUrl() {
  const baseUrl = process.env.NEXT_PUBLIC_API_URL;
  if (!baseUrl) throw new Error("NEXT_PUBLIC_API_URL is not set");
  return baseUrl.endsWith("/") ? baseUrl : `${baseUrl}/`;
}

function buildUrl(path: string, query: RequestOptions["query"]) {
  const url = new URL(path.replace(/^\//, ""), getBaseUrl());
  for (const [key, value] of Object.entries(query ?? {})) {
    const values = Array.isArray(value) ? value : [value];
    const name = Array.isArray(value) ? `${key}[]` : key;
    for (const item of values) {
      if (item !== null && item !== undefined) {
        url.searchParams.append(name, String(item));
      }
    }
  }
  return url;
}

// Bodies fetch encodes itself, setting its own Content-Type (and the
// multipart boundary for FormData).
function isNativeBody(body: unknown): body is BodyInit {
  return (
    body instanceof FormData ||
    body instanceof URLSearchParams ||
    body instanceof Blob ||
    body instanceof ArrayBuffer ||
    body instanceof ReadableStream
  );
}

function combineSignals(
  signal: AbortSignal | null | undefined,
  timeout: number,
) {
  const signals = [
    signal,
    timeout > 0 ? AbortSignal.timeout(timeout) : null,
  ].filter((item): item is AbortSignal => Boolean(item));
  if (signals.length <= 1) return signals[0];
  return AbortSignal.any(signals);
}

function filenameFrom(disposition: string | null): string | null {
  if (!disposition) return null;

  const encoded = /filename\*\s*=\s*(?:UTF-8|utf-8)?''([^;]+)/.exec(
    disposition,
  );
  if (encoded) {
    try {
      return decodeURIComponent(encoded[1].trim().replace(/^"|"$/g, ""));
    } catch {
      // Fall through to the plain filename.
    }
  }

  const plain = /filename\s*=\s*("([^"]*)"|[^;]+)/.exec(disposition);
  if (!plain) return null;
  return (plain[2] ?? plain[1]).trim() || null;
}

async function parseSuccess(
  response: Response,
  responseType: ResponseType,
  context: { method: string; url: string; locale: Locale },
): Promise<unknown> {
  const empty = response.status === 204 || response.status === 205;

  if (responseType === "blob" || responseType === "stream") {
    const file = {
      contentType: response.headers.get("Content-Type"),
      filename: filenameFrom(response.headers.get("Content-Disposition")),
    };
    if (responseType === "blob") {
      return { ...file, data: empty ? new Blob() : await response.blob() };
    }
    const data =
      response.body ??
      new ReadableStream<Uint8Array>({
        start: (controller) => controller.close(),
      });
    return { ...file, data };
  }

  if (responseType === "arrayBuffer") {
    return empty ? new ArrayBuffer(0) : response.arrayBuffer();
  }

  const text = empty ? "" : await response.text();
  if (responseType === "text") return text;
  if (!text) return undefined;

  try {
    return JSON.parse(text);
  } catch {
    console.error(
      `[api] ${context.method} ${context.url} returned a non-JSON body`,
      text.slice(0, 500),
    );
    throw new ApiError(response.status, await getGenericErrorMessage(context.locale), text);
  }
}

// The page the request was made for, set by proxy.ts. Missing in Route
// Handlers and "use cache" scopes, where it is simply left out.
async function currentPageUrl(): Promise<string | undefined> {
  try {
    const url = (await requestHeaders()).get(PATHNAME_HEADER);
    return safeCallbackUrl(url, "") || undefined;
  } catch (error) {
    unstable_rethrow(error);
    return undefined;
  }
}

// Sends a visitor whose token was rejected to sign in, then back to the page
// they were on. The session-expired flag tells proxy.ts to clear the cookie.
export async function redirectToSignIn(locale?: Locale): Promise<never> {
  const callbackUrl = await currentPageUrl();
  return redirect({
    href: {
      pathname: SIGN_IN_PATH,
      query: {
        [SESSION_EXPIRED_PARAM]: SESSION_EXPIRED_VALUE,
        ...(callbackUrl && { [CALLBACK_URL_PARAM]: callbackUrl }),
      },
    },
    locale: locale ?? (await resolveLocale()),
  });
}

async function request<T, R extends ResponseType = "json">(
  method: HttpMethod,
  path: string,
  body: unknown,
  options: RequestOptions<R> = {},
): Promise<ResponseFor<R, T>> {
  const {
    headers: extraHeaders,
    query,
    responseType = "json",
    timeout = DEFAULT_TIMEOUT_MS,
    skipAuthRedirect = false,
    auth = true,
    locale: localeOption,
    signal,
    ...init
  } = options;

  const url = buildUrl(path, query);
    const locale = localeOption ?? (await resolveLocale());
  const context = { method, url: url.pathname, locale };

  const headers = new Headers({
    Accept: "application/json",
    "Accept-Language": locale,
  });
  if (auth) {
    const token = await getAuthToken();
    if (token) headers.set("Authorization", `Bearer ${token}`);
  }

  let requestBody: BodyInit | undefined;
  if (body === undefined || body === null) {
    headers.set("Content-Type", "application/json");
  } else if (isNativeBody(body)) {
    requestBody = body;
  } else {
    headers.set("Content-Type", "application/json");
    requestBody = JSON.stringify(body);
  }

  // Per-request headers win over the defaults.
  new Headers(extraHeaders).forEach((value, key) => headers.set(key, value));

  let response: Response;
  try {
    response = await fetch(url, {
      ...init,
      method,
      headers,
      body: requestBody,
      signal: combineSignals(signal, timeout),
    });
  } catch (error) {
    unstable_rethrow(error);
    // The caller cancelled on purpose; let them handle it.
    if (signal?.aborted) throw error;

    console.error(`[api] ${method} ${context.url} did not respond`, error);
    throw new NetworkError(await getGenericErrorMessage(locale), error);
  }

  if (!response.ok) {
    const error = await toApiError(response, context);

    if (error.status === 401 && !skipAuthRedirect) {
      try {
        await clearAuthToken();
      } catch {
        // Not allowed while rendering a Server Component; proxy.ts clears
        // the cookie when it sees the session-expired flag below.
      }
      await redirectToSignIn(locale);
    }

    throw error;
  }

  return (await parseSuccess(response, responseType, context)) as ResponseFor<
    R,
    T
  >;
}

export const api = {
  get: <T = unknown, R extends ResponseType = "json">(
    path: string,
    options?: RequestOptions<R>,
  ) => request<T, R>("GET", path, undefined, options),

  post: <T = unknown, R extends ResponseType = "json">(
    path: string,
    body?: unknown,
    options?: RequestOptions<R>,
  ) => request<T, R>("POST", path, body, options),

  put: <T = unknown, R extends ResponseType = "json">(
    path: string,
    body?: unknown,
    options?: RequestOptions<R>,
  ) => request<T, R>("PUT", path, body, options),

  patch: <T = unknown, R extends ResponseType = "json">(
    path: string,
    body?: unknown,
    options?: RequestOptions<R>,
  ) => request<T, R>("PATCH", path, body, options),

  // A few DELETEs take a body (e.g. DELETE /me with the reason).
  delete: <T = unknown, R extends ResponseType = "json">(
    path: string,
    { body, ...options }: RequestOptions<R> & { body?: unknown } = {},
  ) => request<T, R>("DELETE", path, body, options),
};
