import { getTranslations } from "next-intl/server";
import MembershipSection from "./membership-section";
import { membershipRules } from "@/constants/membership";

export default async function MembershipRules() {
  const t = await getTranslations();

  return (
    <MembershipSection title={t("Pages.Membership.rules.title")}>
      <ul className="flex flex-col gap-3">
        {membershipRules.map((key) => (
          <li
            key={key}
            className="relative ps-4.5 text-[15px] font-light leading-relaxed text-foreground-2"
          >
            <span
              aria-hidden="true"
              className="absolute inset-s-0 top-2.5 size-1.5 rounded-full bg-primary"
            />
            {t(`Pages.Membership.rules.items.${key}`)}
          </li>
        ))}
      </ul>
    </MembershipSection>
  );
}
