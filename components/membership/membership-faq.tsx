import { Plus } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { formatAmount } from "@/lib/utils";
import { membershipConfig, membershipFaq } from "@/constants/membership";
import MembershipSection from "./membership-section";

export default async function MembershipFaq() {
  const t = await getTranslations();
  const price = (amount: number) =>
    t("Pages.Membership.price", { amount: formatAmount(amount) });
  // Only some questions use these; next-intl ignores the rest.
  const values = {
    new: price(membershipConfig.newFeeAed),
    renewal: price(membershipConfig.renewalFeeAed),
    fee: price(membershipConfig.applicationFeeAed),
    vat: membershipConfig.vatRate * 100,
  };

  return (
    <MembershipSection title={t("Pages.Membership.faq.title")}>
      <div className="flex flex-col gap-2.5">
        {membershipFaq.map((key) => (
          <details
            key={key}
            className="group rounded-2xl border border-border bg-card px-4.5 py-4"
          >
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-[15px] font-semibold leading-normal [&::-webkit-details-marker]:hidden">
              {t(`Pages.Membership.faq.items.${key}.question`, values)}
              <Plus
                aria-hidden="true"
                className="size-4.5 shrink-0 text-primary transition-transform group-open:rotate-45"
              />
            </summary>
            <p className="mt-2.5 text-[14px] font-light leading-relaxed text-foreground-2">
              {t(`Pages.Membership.faq.items.${key}.answer`, values)}
            </p>
          </details>
        ))}
      </div>
    </MembershipSection>
  );
}
