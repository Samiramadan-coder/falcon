import * as motion from "motion/react-client";
import { getTranslations } from "next-intl/server";
import { fadeUp } from "@/lib/motion";
import { formatAmount } from "@/lib/utils";
import { membershipConfig } from "@/constants/membership";
import MembershipSection from "./membership-section";

export default async function MembershipFees() {
  const t = await getTranslations();
  const fees = [
    { key: "new", amount: membershipConfig.newFeeAed },
    { key: "renewal", amount: membershipConfig.renewalFeeAed },
  ] as const;

  return (
    <MembershipSection title={t("Pages.Membership.fees.title")}>
      <div className="grid grid-cols-[repeat(auto-fit,minmax(220px,1fr))] gap-4">
        {fees.map(({ key, amount }, index) => (
          <motion.div
            key={key}
            {...fadeUp(index * 0.1)}
            className="rounded-2xl border border-border bg-card p-5.5"
          >
            <p className="text-[14px] text-foreground-2">
              {t(`Pages.Membership.fees.${key}`)}
            </p>
            <p className="mt-1.5 mb-0.5 font-big-shoulders text-[28px] font-extrabold text-primary">
              {t("Pages.Membership.price", { amount: formatAmount(amount) })}
            </p>
            <p className="text-[14px] text-foreground-2/80">
              {t("Pages.Membership.fees.note", {
                vat: membershipConfig.vatRate * 100,
              })}
            </p>
          </motion.div>
        ))}
      </div>
    </MembershipSection>
  );
}
