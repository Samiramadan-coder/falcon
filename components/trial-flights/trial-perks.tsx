"use client";

import { useFormatter, useTranslations } from "next-intl";
import { CalendarDays, ShieldCheck, UserCheck } from "lucide-react";
import { useBusinessSettings } from "@/components/reusable/business-settings-provider";
import { formatOpeningHours } from "@/lib/opening-hours";

const perks = [
  { key: "licence", Icon: ShieldCheck },
  { key: "pilot", Icon: UserCheck },
  { key: "hours", Icon: CalendarDays },
] as const;

export default function TrialPerks() {
  const t = useTranslations("Pages.TrialFlights.perks");
  const format = useFormatter();
  const { hours } = useBusinessSettings();
  const opening = formatOpeningHours(hours, format);
  // The opening days and hours from the dashboard.
  const values = {
    days: opening.days ?? t("everyDay"),
    hours: opening.hours,
  };

  return (
    <ul className="flex flex-wrap gap-x-6 gap-y-3 rounded-[20px] border border-border bg-card px-5 py-4">
      {perks.map(({ key, Icon }) => (
        <li key={key} className="flex items-center gap-2.5">
          <Icon
            className="size-5 text-primary"
            strokeWidth={1.5}
            aria-hidden="true"
          />
          <span className="text-[15px] font-semibold">{t(key, values)}</span>
        </li>
      ))}
    </ul>
  );
}
