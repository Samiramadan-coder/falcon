import { Link } from "@/i18n/navigation";
import { getTranslations } from "next-intl/server";
import { shouldPromoteMembership } from "@/lib/membership";
import { membershipApplyHref } from "@/constants/membership";

// Left out for active members, who have nothing to apply for.
export default async function ApplyLink() {
  const [t, promoteMembership] = await Promise.all([
    getTranslations(),
    shouldPromoteMembership(),
  ]);

  if (!promoteMembership) return null;

  return (
    <Link
      href={membershipApplyHref}
      className="inline-flex w-fit items-center rounded-2xl bg-primary px-7 py-3.5 text-[14px] font-semibold text-primary-foreground transition-[filter] hover:brightness-110"
    >
      {t("Pages.Membership.apply")}
    </Link>
  );
}
