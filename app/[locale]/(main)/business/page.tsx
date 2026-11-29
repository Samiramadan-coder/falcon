import type { Metadata } from "next";
import { dashboardMetadata } from "@/lib/seo";
import { getTranslations } from "next-intl/server";
import Container from "@/components/reusable/container";
import BusinessHero from "@/components/business/business-hero";
import BusinessLogos from "@/components/business/business-logos";
import BusinessSteps from "@/components/business/business-steps";
import BusinessUseCases from "@/components/business/business-use-cases";
import BusinessPackages from "@/components/business/business-packages";
import BusinessExperiences from "@/components/business/business-experiences";
import BusinessPrint from "@/components/business/business-print";
import BusinessFaq from "@/components/business/business-faq";
import BusinessCta from "@/components/business/business-cta";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations();

  return dashboardMetadata("business", { title: t("Header.forBusiness") });
}

export default function ForBusinessPage() {
  return (
    <Container className="max-w-332 mt-21.25 flex flex-col gap-20 py-10 md:gap-30 md:py-15">
      <BusinessHero />
      <BusinessLogos />
      <BusinessSteps />
      <BusinessUseCases />
      <BusinessPackages />
      <BusinessExperiences />
      <BusinessPrint />
      <BusinessFaq />
      <BusinessCta />
    </Container>
  );
}
