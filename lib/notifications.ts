import "server-only";

import { api } from "@/lib/api/client";
import type {
  NotificationCategory,
  NotificationsPage,
  NotificationsResponse,
} from "@/types/notifications";

export const NOTIFICATIONS_PER_PAGE = 20;

// One page of the signed-in customer's in-app notifications, newest first
// (GET /me/notifications). meta.unread_count covers the whole inbox, not just
// the category asked for.
export async function getMyNotifications(
  category?: NotificationCategory,
  page = 1,
  perPage = NOTIFICATIONS_PER_PAGE,
): Promise<NotificationsPage> {
  const { data, meta } = await api.get<NotificationsResponse>(
    "/v1/me/notifications",
    { query: { category, page: Math.max(1, page), per_page: perPage } },
  );
  return { data, meta };
}
