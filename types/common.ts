import type { useTranslations } from "next-intl";

// The translator returned by `useTranslations()`, typed against
// messages/en.json (see global.d.ts), so keys are checked at compile time.
// `<never>` picks the root namespace, so full keys like "Auth.Fields.email.label"
// are accepted.
export type T = ReturnType<typeof useTranslations<never>>;
