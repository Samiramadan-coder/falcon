import { rise } from "@/lib/motion";
import type { Metadata } from "next";
import { dashboardMetadata } from "@/lib/seo";
import * as motion from "motion/react-client";
import { getTranslations } from "next-intl/server";
import Container from "@/components/reusable/container";
import ApplyLink from "@/components/membership/apply-link";
import MembershipFaq from "@/components/membership/membership-faq";
import MembershipFees from "@/components/membership/membership-fees";
import MembershipRules from "@/components/membership/membership-rules";
import MembershipSteps from "@/components/membership/membership-steps";
import MembershipStatus from "@/components/membership/membership-status";
import DashboardPageHeading from "@/components/main/dashboard-page-heading";
import MembershipPathways from "@/components/membership/membership-pathways";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations();

  return dashboardMetadata("membership", {
    title: t("Header.membership"),
    description: t("Pages.Membership.description"),
  });
}

export default async function MembershipPage() {
  const t = await getTranslations();

  return (
    <Container className="max-w-240 mt-21.25 flex flex-col gap-14 py-10 md:py-15">
      <header className="flex flex-col gap-4">
        <DashboardPageHeading
          pageKey="membership"
          title={t("Pages.Membership.title")}
          description={t("Pages.Membership.description")}
          subtitle={t("Pages.Membership.subtitle")}
          subtitleClassName="text-[14px]"
          titleClassName="text-[40px] leading-[1.15] md:text-[40px]"
          descriptionClassName="max-w-[680px]"
          animated
        />
        <motion.div {...rise(0.38)}>
          <ApplyLink />
        </motion.div>
      </header>

      <MembershipStatus />
      <MembershipSteps />
      <MembershipPathways />
      <MembershipFees />
      <MembershipRules />
      <MembershipFaq />

      <div className="flex justify-center">
        <ApplyLink />
      </div>
    </Container>
  );
}
