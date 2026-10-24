import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import Container from "@/components/reusable/container";
import PageHeading from "@/components/main/page-heading";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations();

  return { title: t("Header.membership") };
}

export default async function MembershipPage() {
  const t = await getTranslations();

  return (
    <Container className="max-w-240 mt-19 py-10 md:py-15">
      <PageHeading
        title={t("Header.membership")}
        description={t("Pages.Membership.description")}
        subtitle={t("Pages.Membership.subtitle")}
        descriptionClassName="max-w-[680px]"
      />
    </Container>
  );
}
