import "server-only";

import { unstable_rethrow } from "next/navigation";
import type { Messages } from "next-intl";
import type { Locale } from "@/i18n/routing";
import { resolveLocale } from "./locale";

export type FieldErrors = Record<string, string>;

export type ActionFailure = {
  ok: false;
  message: string;
  fieldErrors?: FieldErrors;
  // The API's error code (e.g. "application_exists"), for flows that branch
  // on it. Show `message`, not this.
  code?: string;
  // The error body's `data`, details some codes carry (e.g.
  // passenger_too_young: { index, min_age }). Unknown shape: check it.
  data?: unknown;
};

export type ActionResult<T = void> =
  | ([T] extends [void] ? { ok: true } : { ok: true; data: T })
  | ActionFailure;

export class ApiError extends Error {
  readonly status: number;
  readonly body: unknown;

  constructor(status: number, message: string, body?: unknown) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.body = body;
  }
}

// 422 with Laravel's `{ message, errors: { field: string[] } }` body.
export class ValidationError extends ApiError {
  readonly fieldErrors: FieldErrors;

  constructor(message: string, fieldErrors: FieldErrors, body?: unknown) {
    super(422, message, body);
    this.name = "ValidationError";
    this.fieldErrors = fieldErrors;
  }
}

export class UnauthorizedError extends ApiError {
  constructor(message: string, body?: unknown) {
    super(401, message, body);
    this.name = "UnauthorizedError";
  }
}

export class ForbiddenError extends ApiError {
  constructor(message: string, body?: unknown) {
    super(403, message, body);
    this.name = "ForbiddenError";
  }
}

export class NotFoundError extends ApiError {
  constructor(message: string, body?: unknown) {
    super(404, message, body);
    this.name = "NotFoundError";
  }
}

// The message is always the generic localized one; the backend's is logged.
export class ServerError extends ApiError {
  constructor(status: number, message: string, body?: unknown) {
    super(status, message, body);
    this.name = "ServerError";
  }
}

// The request never got a response: fetch failed or timed out.
export class NetworkError extends ApiError {
  constructor(message: string, cause?: unknown) {
    super(0, message);
    this.name = "NetworkError";
    this.cause = cause;
  }
}

// Read from the messages file directly: getTranslations() goes through
// i18n/request.ts, which reads the `[locale]` root param and so throws in
// Route Handlers.
export async function getGenericErrorMessage(locale?: Locale) {
  const resolved = locale ?? (await resolveLocale());
  const messages: Messages = (await import(`@/messages/${resolved}.json`))
    .default;
  return messages.Auth.Common.genericError;
}

// Reads an error body that may be JSON, HTML, plain text or empty.
export async function readErrorBody(response: Response): Promise<unknown> {
  let text: string;
  try {
    text = await response.text();
  } catch {
    return undefined;
  }
  if (!text) return undefined;

  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function backendMessage(body: unknown): string | undefined {
  return isRecord(body) && typeof body.message === "string" && body.message
    ? body.message
    : undefined;
}

function errorCode(body: unknown): string | undefined {
  return isRecord(body) && typeof body.code === "string" && body.code
    ? body.code
    : undefined;
}

function errorData(body: unknown): unknown {
  return isRecord(body) ? body.data : undefined;
}

function firstFieldErrors(body: unknown): FieldErrors {
  const fieldErrors: FieldErrors = {};
  if (!isRecord(body) || !isRecord(body.errors)) return fieldErrors;

  for (const [field, messages] of Object.entries(body.errors)) {
    const first = Array.isArray(messages) ? messages[0] : messages;
    if (typeof first === "string") fieldErrors[field] = first;
  }
  return fieldErrors;
}

// Maps a failed response to an ApiError. Only messages from a JSON body are
// shown; HTML or text bodies (proxies, debug pages) fall back to the generic
// message. 401 redirects are handled by the client, not here.
export async function toApiError(
  response: Response,
  context: { method: string; url: string; locale?: Locale },
): Promise<ApiError> {
  const body = await readErrorBody(response);
  const { status } = response;

  if (status >= 500) {
    console.error(
      `[api] ${context.method} ${context.url} failed with ${status}`,
      body,
    );
    return new ServerError(
      status,
      await getGenericErrorMessage(context.locale),
      body,
    );
  }

  // Backend messages are already localized through Accept-Language.
  const message =
    backendMessage(body) ?? (await getGenericErrorMessage(context.locale));

  switch (status) {
    case 401:
      return new UnauthorizedError(message, body);
    case 403:
      return new ForbiddenError(message, body);
    case 404:
      return new NotFoundError(message, body);
    case 422:
      return new ValidationError(message, firstFieldErrors(body), body);
    default:
      return new ApiError(status, message, body);
  }
}

// Turns any error thrown in a Server Action into a serializable result for
// the form. Next's redirect/notFound errors are rethrown so they still work.
export async function toActionResult(error: unknown): Promise<ActionFailure> {
  unstable_rethrow(error);

  if (error instanceof ValidationError) {
    return {
      ok: false,
      message: error.message,
      fieldErrors: error.fieldErrors,
      code: errorCode(error.body),
      data: errorData(error.body),
    };
  }
  if (error instanceof ApiError) {
    return {
      ok: false,
      message: error.message,
      code: errorCode(error.body),
      data: errorData(error.body),
    };
  }

  console.error("[api] Unexpected error in Server Action", error);
  return { ok: false, message: await getGenericErrorMessage() };
}

// Runs a Server Action body and returns a serializable result, so actions
// don't need their own try/catch (which could swallow the 401 redirect).
export async function runAction<T = void>(
  action: () => Promise<T>,
): Promise<ActionResult<T>> {
  try {
    const data = await action();
    return { ok: true, data } as ActionResult<T>;
  } catch (error) {
    console.log(error);
    return toActionResult(error);
  }
}
