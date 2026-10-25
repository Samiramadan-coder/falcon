import { getTranslations } from "next-intl/server";
import { cn } from "@/lib/utils";
import { aboutFacts } from "@/constants/about";
import { panelCardClassName } from "@/components/reusable/panel-card";
import * as motion from "motion/react-client";
import { fadeUp } from "@/lib/motion";

export default async function AboutFacts() {
  const t = await getTranslations();

  return (
    <section>
      <h2 className="sr-only">{t("Pages.About.facts.title")}</h2>

      <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {aboutFacts.map(({ key, value }, index) => (
          // A <dl> group may only be one <div> deep, so the reveal wrapper
          // carries the card styling itself.
          <motion.div
            key={key}
            {...fadeUp(index * 0.1)}
            className={cn(panelCardClassName, "flex flex-col gap-3 md:p-8")}
          >
            {/* The value is shown first but comes after its label in the DOM,
                so screen readers announce "Runway: 15/33". */}
            <dt className="order-2 text-[17px] font-bold">
              {t(`Pages.About.facts.items.${key}.label`)}
            </dt>
            <dd
              dir="ltr"
              className="order-1 text-start font-big-shoulders text-[64px] font-extrabold leading-none text-primary rtl:text-right"
            >
              {value}
            </dd>
            <dd className="order-3 text-[15px] leading-relaxed text-foreground-2">
              {t(`Pages.About.facts.items.${key}.note`)}
            </dd>
          </motion.div>
        ))}
      </dl>
    </section>
  );
}
