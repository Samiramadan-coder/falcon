import * as motion from "motion/react-client";
import { getTranslations } from "next-intl/server";
import { CalendarDays, ShieldCheck, UserCheck } from "lucide-react";
import { rise } from "@/lib/motion";

const perks = [
  { key: "licence", Icon: ShieldCheck },
  { key: "pilot", Icon: UserCheck },
  { key: "daily", Icon: CalendarDays },
] as const;

export default async function TrialPerks() {
  const t = await getTranslations();

  return (
    <motion.ul
      {...rise(0.38)}
      className="flex flex-wrap gap-x-6 gap-y-3 rounded-[20px] border border-border bg-card px-5 py-4"
    >
      {perks.map(({ key, Icon }) => (
        <li key={key} className="flex items-center gap-2.5">
          <Icon
            className="size-5 text-primary"
            strokeWidth={1.5}
            aria-hidden="true"
          />
          <span className="text-[15px] font-semibold">
            {t(`Pages.TrialFlights.perks.${key}`)}
          </span>
        </li>
      ))}
    </motion.ul>
  );
}
