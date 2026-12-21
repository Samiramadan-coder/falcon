import type { useTranslations } from "next-intl";

// The translator returned by `useTranslations()`, typed against
// messages/en.json (see global.d.ts), so keys are checked at compile time.
// `<never>` picks the root namespace, so full keys like "Auth.Fields.email.label"
// are accepted.
export type T = ReturnType<typeof useTranslations<never>>;

// The User Type
export type NotificationCategory =
  | "bookings"
  | "weather"
  | "courses"
  | "payments"
  | "events"
  | "offers"
  | "documents";

export type NotificationChannel = "push" | "email" | "sms";

export type User = {
  id: number;
  name: string;
  email: string;
  mobile: string;
  language: "en" | "ar";
  email_verified: boolean;
  mobile_verified: boolean;
  email_verified_at: null | string;
  mobile_verified_at: null | string;
  avatar_url: null | string;
  date_of_birth: null | string;
  nationality: null | string;
  emergency_contact: null | {
    name: string;
    relationship: string;
    phone: string;
  };
  // Every category × channel, all true until changed (GET /me).
  notification_preferences: Record<
    NotificationCategory,
    Record<NotificationChannel, boolean>
  >;
  created_at: string;
};
