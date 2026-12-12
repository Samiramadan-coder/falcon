import { Link } from "@/i18n/navigation";
import { getTranslations } from "next-intl/server";
import { membershipApplyHref } from "@/constants/membership";
import { canApplyForMembership, getMyMembership } from "@/lib/membership";

// Shown only while the apply form is open to the user: visitors, non-members
// and applicants whose last application was rejected.
export default async function ApplyLink() {
  const [t, info] = await Promise.all([getTranslations(), getMyMembership()]);

  if (!canApplyForMembership(info)) return null;

  return (
    <Link
      href={membershipApplyHref}
      className="inline-flex w-fit items-center rounded-2xl bg-primary px-7 py-3.5 text-[14px] font-semibold text-primary-foreground transition-[filter] hover:brightness-110"
    >
      {t(
        info?.membership?.stage === "rejected"
          ? "Pages.Membership.applyAgain"
          : "Pages.Membership.apply",
      )}
    </Link>
  );
}
