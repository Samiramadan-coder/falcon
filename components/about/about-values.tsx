import {
  ClipboardCheck,
  Heart,
  ShieldCheck,
  UsersRound,
  type LucideIcon,
} from "lucide-react";
import { getTranslations } from "next-intl/server";
import { aboutValues } from "@/constants/about";
import PanelCard from "@/components/reusable/panel-card";
import * as motion from "motion/react-client";
import { fadeUp } from "@/lib/motion";
import SectionHeading from "@/components/reusable/section-heading";

const icons: Record<(typeof aboutValues)[number], LucideIcon> = {
  safety: ShieldCheck,
  groups: UsersRound,
  standards: ClipboardCheck,
  passion: Heart,
};

export default async function AboutValues() {
  const t = await getTranslations();

  return (
    <section>
      <SectionHeading title={t("Pages.About.values.title")} />

      <ul className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 md:mt-14 lg:grid-cols-4">
        {aboutValues.map((key, index) => {
          const Icon = icons[key];

          return (
            <li key={key}>
              <motion.div {...fadeUp(index * 0.1)} className="h-full">
                <PanelCard className="flex h-full flex-col gap-4 md:p-8">
                  <Icon className="size-7 text-primary" aria-hidden="true" />
                  <h3 className="text-[20px] font-bold">
                    {t(`Pages.About.values.items.${key}.title`)}
                  </h3>
                  <p className="text-[15px] leading-relaxed text-foreground-2">
                    {t(`Pages.About.values.items.${key}.description`)}
                  </p>
                </PanelCard>
              </motion.div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
