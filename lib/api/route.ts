import "server-only";

import { unstable_rethrow } from "next/navigation";
import { clearAuthToken } from "./auth-token";
import { ApiError, ValidationError, getGenericErrorMessage } from "./errors";

// For Route Handlers that the browser calls with fetch. Call the API with
// `skipAuthRedirect: true` there (a redirect would hand fetch the sign-in
// page's HTML), then turn errors into JSON with this:
//
//   catch (error) { return toErrorResponse(error); }
export async function toErrorResponse(error: unknown): Promise<Response> {
  unstable_rethrow(error);

  if (error instanceof ApiError) {
    // A NetworkError has no status of its own.
    const status = error.status || 503;
    if (status === 401) await clearAuthToken();

    return Response.json(
      {
        message: error.message,
        ...(error instanceof ValidationError && { errors: error.fieldErrors }),
      },
      { status },
    );
  }

  console.error("[api] Unexpected error in Route Handler", error);
  return Response.json(
    { message: await getGenericErrorMessage() },
    { status: 500 },
  );
}
