import { useTranslations } from "next-intl";
import { CalendarDays, ShieldCheck, UserCheck } from "lucide-react";

const perks = [
  { key: "licence", Icon: ShieldCheck },
  { key: "pilot", Icon: UserCheck },
  { key: "daily", Icon: CalendarDays },
] as const;

export default function TrialPerks() {
  const t = useTranslations("Pages.TrialFlights.perks");

  return (
    <ul className="flex flex-wrap gap-x-6 gap-y-3 rounded-[20px] border border-border bg-card px-5 py-4">
      {perks.map(({ key, Icon }) => (
        <li key={key} className="flex items-center gap-2.5">
          <Icon
            className="size-5 text-primary"
            strokeWidth={1.5}
            aria-hidden="true"
          />
          <span className="text-[15px] font-semibold">{t(key)}</span>
        </li>
      ))}
    </ul>
  );
}
