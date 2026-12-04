import type { Metadata } from "next";
import { dashboardMetadata } from "@/lib/seo";
import { getTranslations } from "next-intl/server";
import AboutCta from "@/components/about/about-cta";
import AboutHero from "@/components/about/about-hero";
import AboutTeam from "@/components/about/about-team";
import Container from "@/components/reusable/container";
import AboutStory from "@/components/about/about-story";
import AboutFacts from "@/components/about/about-facts";
import AboutOffers from "@/components/about/about-offers";
import AboutValues from "@/components/about/about-values";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations();

  return dashboardMetadata("about", {
    title: t("Header.about"),
    description: t("Pages.About.hero.description"),
  });
}

export default function AboutPage() {
  return (
    <Container className="max-w-332 mt-21.25 flex flex-col gap-20 py-10 md:gap-30 md:py-15">
      <AboutHero />
      <AboutStory />
      <AboutFacts />
      <AboutOffers />
      <AboutTeam />
      <AboutValues />
      <AboutCta />
    </Container>
  );
}
