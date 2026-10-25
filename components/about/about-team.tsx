import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { aboutTeam } from "@/constants/about";
import PanelCard from "@/components/reusable/panel-card";
import * as motion from "motion/react-client";
import { fadeUp } from "@/lib/motion";
import SectionHeading from "@/components/reusable/section-heading";

export default async function AboutTeam() {
  const t = await getTranslations();

  return (
    <section>
      <SectionHeading
        title={t("Pages.About.team.title")}
        description={t("Pages.About.team.description")}
      />

      <ul className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 md:mt-14 lg:grid-cols-4">
        {aboutTeam.map(({ key, photo, years }, index) => (
          <li key={key}>
            <motion.div {...fadeUp(index * 0.1)} className="h-full">
              <PanelCard className="flex h-full flex-col p-0 md:p-0">
                <div className="relative aspect-4/5 w-full">
                  <Image
                    src={photo}
                    alt={t(`Pages.About.team.members.${key}.name`)}
                    fill
                    sizes="(min-width: 1024px) 320px, (min-width: 640px) 50vw, 100vw"
                    placeholder="blur"
                    className="object-cover"
                  />
                </div>

                <div className="flex flex-1 flex-col gap-2 p-6">
                  <h3 className="text-[20px] font-bold leading-snug">
                    {t(`Pages.About.team.members.${key}.name`)}
                  </h3>
                  <p className="text-[15px] text-primary">
                    {t(`Pages.About.team.members.${key}.role`)}
                  </p>
                  <p className="text-[15px] leading-relaxed text-foreground-2">
                    {t(`Pages.About.team.members.${key}.credential`)}
                  </p>
                  <p className="mt-auto pt-2 text-[15px] text-foreground-2">
                    {t("Pages.About.team.experience", { years })}
                  </p>
                </div>
              </PanelCard>
            </motion.div>
          </li>
        ))}
      </ul>
    </section>
  );
}
