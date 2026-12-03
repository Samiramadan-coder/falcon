"use client";

import { useLocale, useTranslations } from "next-intl";
import type { Locale } from "@/i18n/routing";
import type { Gift, GiftExperience } from "@/types/gift";
import { useMoney } from "@/components/booking/use-money";

// One line for what a voucher or booking credit is worth: "500.00 AED" for
// value, "Hajar Mountain Tour · 2 seats" for a trial, "Calidus · 2 hr" for
// hourly.
export function useGiftLabel() {
  const t = useTranslations();
  const locale = useLocale() as Locale;
  const money = useMoney();

  const experience = (item: Omit<GiftExperience, "product">) =>
    item.trial_route
      ? `${item.trial_route.name[locale]} · ${t("Pages.GiftAFlight.seats", {
          count: item.seats ?? 1,
        })}`
      : `${item.aircraft?.name[locale] ?? ""} · ${t(
          "Pages.Booking.form.hours",
          {
            count: item.hours ?? 1,
          },
        )}`;

  const gift = (item: Gift) =>
    item.value
      ? money(item.value.amount, item.value.currency)
      : item.experience
        ? experience(item.experience)
        : "";

  return { gift, experience };
}
