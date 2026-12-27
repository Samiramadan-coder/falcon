import { api } from "@/lib/api/client";
import { toErrorResponse } from "@/lib/api/route";
import type { NotificationsResponse } from "@/types/notifications";

// The signed-in customer's newest notifications, for the once-a-minute check
// of useNotificationCheck. A rejected token answers 401 here instead of
// redirecting: a background check must not send anyone to sign in.
export async function GET() {
  try {
    const { data } = await api.get<NotificationsResponse>(
      "/v1/me/notifications",
      { query: { page: 1, per_page: 8 }, skipAuthRedirect: true },
    );
    return Response.json(data, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    return toErrorResponse(error);
  }
}
