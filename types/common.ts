import type { useTranslations } from "next-intl";

// The translator returned by `useTranslations()`, typed against
// messages/en.json (see global.d.ts), so keys are checked at compile time.
// `<never>` picks the root namespace, so full keys like "Auth.Fields.email.label"
// are accepted.
export type T = ReturnType<typeof useTranslations<never>>;

// The User Type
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
  notification_preferences: {
    booking: { push: boolean; sms: boolean };
    courses: { push: boolean; sms: boolean };
    events: { push: boolean; sms: boolean };
    offers: { push: boolean; sms: boolean };
    payments: { push: boolean; sms: boolean };
    weather: { push: boolean; sms: boolean };
  };
  created_at: string;
};
