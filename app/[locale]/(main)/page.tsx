import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { getFeatureCheck } from "@/lib/site-config";
import Container from "@/components/reusable/container";
import HomeHero from "@/components/home/home-hero";
import HomeFleet from "@/components/home/home-fleet";
import HomeRoutes from "@/components/home/home-routes";
import HomeRunway from "@/components/home/home-runway";
import HomeAcademy from "@/components/home/home-academy";
import HomeMembership from "@/components/home/home-membership";
import HomeEvents from "@/components/home/home-events";
import HomeGift from "@/components/home/home-gift";
import HomeProof from "@/components/home/home-proof";
import HomeCta from "@/components/home/home-cta";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations();

  return { description: t("Pages.Home.hero.description") };
}

// TODO: the reference also shows a live Al Ain weather panel under the hero;
// add it once a forecast API is chosen.
// Sections for a feature switched off in the dashboard are left out.
export default async function Home() {
  const enabled = await getFeatureCheck();
  const showPaperBand = enabled("academy") || enabled("membership");

  return (
    <div>
      <HomeHero />

      <Container className="flex max-w-332 flex-col gap-24 py-16 md:gap-30 md:py-20">
        {enabled("hourlyFlights") && <HomeFleet />}
        {enabled("trialFlights") && <HomeRoutes />}
      </Container>

      {/* Full width, and pinned while it scrolls, so it sits outside the grid. */}
      <HomeRunway />

      {/* Light "paper" band for the academy and membership. */}
      {showPaperBand && (
        <>
          <div
            aria-hidden="true"
            className="h-30 bg-linear-to-b from-background to-paper"
          />
          <div className="bg-paper text-ink">
            <Container className="flex max-w-332 flex-col gap-18 py-10 md:gap-30 md:py-16">
              {enabled("academy") && <HomeAcademy />}
              {enabled("membership") && <HomeMembership />}
            </Container>
          </div>
          <div
            aria-hidden="true"
            className="h-30 bg-linear-to-b from-paper to-background"
          />
        </>
      )}

      <Container className="flex max-w-332 flex-col gap-24 py-16 md:gap-30 md:py-20">
        {enabled("events") && <HomeEvents />}
        {enabled("gifts") && <HomeGift />}
        {enabled("reviews") && <HomeProof />}
        <HomeCta />
      </Container>
    </div>
  );
}
