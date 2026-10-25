import { Crown, Gift, Megaphone, Users, type LucideIcon } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { businessUseCases } from "@/constants/business";
import PanelCard from "@/components/reusable/panel-card";
import * as motion from "motion/react-client";
import { fadeUp } from "@/lib/motion";
import SectionHeading from "@/components/reusable/section-heading";

const icons: Record<(typeof businessUseCases)[number], LucideIcon> = {
  customers: Gift,
  employees: Users,
  events: Megaphone,
  vip: Crown,
};

export default async function BusinessUseCases() {
  const t = await getTranslations();

  return (
    <section>
      <SectionHeading
        title={t("Pages.ForBusiness.useCases.title")}
        description={t("Pages.ForBusiness.useCases.description")}
      />

      <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {businessUseCases.map((key) => {
          const Icon = icons[key];

          return (
            <li key={key}>
              <motion.div {...fadeUp()} className="h-full">
                <PanelCard className="flex h-full flex-col gap-4 md:p-6">
                  <span className="flex size-12 items-center justify-center rounded-full bg-card-2 text-primary">
                    <Icon className="size-5.5" aria-hidden="true" />
                  </span>
                  <h3 className="text-[20px] font-bold">
                    {t(`Pages.ForBusiness.useCases.items.${key}.title`)}
                  </h3>
                  <p className="text-pretty text-[16px] leading-relaxed text-foreground-2">
                    {t(`Pages.ForBusiness.useCases.items.${key}.description`)}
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
