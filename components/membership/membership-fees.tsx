import { fadeUp } from "@/lib/motion";
import { formatAmount } from "@/lib/utils";
import * as motion from "motion/react-client";
import { getTranslations } from "next-intl/server";
import MembershipSection from "./membership-section";
import { toAed, withVat } from "@/lib/business-settings-shared";
import { getBusinessSettings } from "@/lib/business-settings";

export default async function MembershipFees() {
  const [t, settings] = await Promise.all([
    getTranslations(),
    getBusinessSettings(),
  ]);
  const fees = [
    { key: "new", amount: toAed(settings.membership.annual_fee) },
    { key: "renewal", amount: toAed(settings.membership.renewal_fee) },
  ] as const;
  const price = (amount: number) =>
    t("Pages.Membership.price", {
      amount: formatAmount(amount, Number.isInteger(amount) ? 0 : 2),
    });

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
              {price(amount)}
            </p>
            <p className="text-[14px] text-foreground-2/80">
              {/* What they pay at the club, VAT included. */}
              {t("Pages.Membership.fees.note", {
                total: price(withVat(amount, settings)),
                vat: settings.tax.vat_rate_percent,
              })}
            </p>
          </motion.div>
        ))}
      </div>
    </MembershipSection>
  );
}
