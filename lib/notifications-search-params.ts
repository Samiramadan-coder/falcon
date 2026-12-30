import {
  createLoader,
  createSerializer,
  parseAsInteger,
  parseAsStringLiteral,
} from "nuqs/server";
import type { NotificationCategory } from "@/types/notifications";

// The /notifications tabs; each maps to `Pages.Notifications.tabs.<tab>`.
// "all" lists everything, the others one category of GET /me/notifications.
export const notificationsTabs = [
  "all",
  "bookings",
  "payments",
  "courses",
  "events",
  "documents",
] as const;

export type NotificationsTab = (typeof notificationsTabs)[number];

// ?tab=payments&page=2. No `tab`, or an unknown value, means all.
// Shared by the page (server) and NotificationsTabs.
export const notificationsSearchParams = {
  tab: parseAsStringLiteral(notificationsTabs).withDefault("all"),
  page: parseAsInteger.withDefault(1),
};

export const loadNotificationsSearchParams = createLoader(
  notificationsSearchParams,
);

export const tabCategory = (
  tab: NotificationsTab,
): NotificationCategory | undefined => (tab === "all" ? undefined : tab);

// The tab and page as "?tab=…", or "" for the defaults.
export const notificationsSearch = createSerializer(notificationsSearchParams);
