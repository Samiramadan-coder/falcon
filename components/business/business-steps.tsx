import { getTranslations } from "next-intl/server";
import { businessSteps } from "@/constants/business";
import * as motion from "motion/react-client";
import { fadeUp } from "@/lib/motion";
import { getFeatures } from "@/lib/site-config";
import SectionHeading from "@/components/reusable/section-heading";

export default async function BusinessSteps() {
  const t = await getTranslations();
  const { isFeatureOn } = await getFeatures();
  const card = isFeatureOn("cardPayments") ? "yes" : "no";

  return (
    <section>
      <SectionHeading
        title={t("Pages.ForBusiness.steps.title")}
        description={t("Pages.ForBusiness.steps.description")}
      />

      <ol className="mt-10 grid gap-x-6 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
        {businessSteps.map((key, index) => (
          <li key={key}>
            <motion.div
              {...fadeUp()}
              className="flex h-full flex-col gap-4 border-t border-primary/60 pt-5"
            >
              <span className="font-big-shoulders text-[56px] font-extrabold leading-none text-primary rtl:leading-[1.2]">
                {index + 1}
              </span>
              <h3 className="text-pretty text-[20px] font-bold leading-snug">
                {t(`Pages.ForBusiness.steps.items.${key}.title`, { card })}
              </h3>
              <p className="text-pretty text-[16px] leading-relaxed text-foreground-2">
                {t(`Pages.ForBusiness.steps.items.${key}.description`)}
              </p>
            </motion.div>
          </li>
        ))}
      </ol>
    </section>
  );
}
