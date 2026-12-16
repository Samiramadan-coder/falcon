type Envelope<T> = { success: boolean; message: string; data: T };

type PageMeta = {
  current_page: number;
  per_page: number;
  total: number;
  last_page: number;
};

export const notificationCategories = [
  "bookings",
  "weather",
  "courses",
  "payments",
  "events",
  "offers",
  "documents",
  "security",
  "legal",
  "account",
  "service",
] as const;
export type NotificationCategory = (typeof notificationCategories)[number];

// Text the API sends in every locale, whatever Accept-Language says.
type Localized = { en: string; ar: string };

export type NotificationLink = {
  type: string;
  id?: number | string;
  reference?: string;
  // Deep link of the app, e.g. efa://bookings/EFA-FL-00001.
  url: string;
};

// One message of GET /v1/me/notifications.
export type AppNotification = {
  id: string;
  type: string;
  category: NotificationCategory | (string & {});
  title: Localized;
  body: Localized;
  link: NotificationLink | null;
  // Keys such as rebook, wallet, refund.
  actions: string[];
  read: boolean;
  read_at: string | null;
  created_at: string;
};

export type NotificationsResponse = Envelope<AppNotification[]> & {
  meta: PageMeta & { unread_count: number };
};

export type MarkReadResponse = Envelope<{
  notification: AppNotification;
  unread_count: number;
}>;

export type MarkAllReadResponse = Envelope<{
  updated: number;
  unread_count: number;
}>;

// A notification page and the unread count of the whole inbox.
export type NotificationsPage = {
  data: AppNotification[];
  meta: NotificationsResponse["meta"];
};
