import * as motion from "motion/react-client";
import { getTranslations } from "next-intl/server";
import { fadeUp } from "@/lib/motion";
import { membershipSteps } from "@/constants/membership";
import MembershipSection from "./membership-section";

export default async function MembershipSteps() {
  const t = await getTranslations();

  return (
    <MembershipSection title={t("Pages.Membership.steps.title")}>
      <ol className="grid grid-cols-[repeat(auto-fit,minmax(210px,1fr))] gap-4">
        {membershipSteps.map((key, index) => (
          <motion.li
            key={key}
            {...fadeUp(index * 0.08)}
            className="rounded-2xl border border-border bg-card p-5 md:max-lg:last:odd:col-span-full"
          >
            <span className="text-[14px] font-bold text-primary">
              {index + 1}
            </span>
            <h3 className="mt-2 mb-1.5 text-[16px] font-semibold">
              {t(`Pages.Membership.steps.items.${key}.title`)}
            </h3>
            <p className="text-[14px] font-light leading-relaxed text-foreground-2">
              {t(`Pages.Membership.steps.items.${key}.description`)}
            </p>
          </motion.li>
        ))}
      </ol>
    </MembershipSection>
  );
}
