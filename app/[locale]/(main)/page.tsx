import { Fragment, Suspense } from "react";
import type { Metadata } from "next";
import type { Locale } from "@/i18n/routing";
import { dashboardMetadata } from "@/lib/seo";
import HomeCta from "@/components/home/home-cta";
import HomeHero from "@/components/home/home-hero";
import HomeGift from "@/components/home/home-gift";
import HomeFleet from "@/components/home/home-fleet";
import HomeProof from "@/components/home/home-proof";
import HomeRoutes from "@/components/home/home-routes";
import HomeRunway from "@/components/home/home-runway";
import HomeEvents from "@/components/home/home-events";
import Container from "@/components/reusable/container";
import HomeAcademy from "@/components/home/home-academy";
import HomeWeather from "@/components/home/home-weather";
import { getBusinessSettings } from "@/lib/business-settings";
import { getLocale, getTranslations } from "next-intl/server";
import HomeMembership from "@/components/home/home-membership";
import type { BusinessSettings } from "@/types/business-settings";
import { getHomeSections, type HomeSectionContent } from "@/lib/home-sections";

// The dashboard's seo.home, falling back to the layout's default title and
// our hero copy for anything it leaves empty.
export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations();

  return dashboardMetadata("home", {
    description: t("Pages.Home.hero.description"),
  });
}

// Where a section sits: full-bleed on its own, on the light "paper" band, or
// in the regular container. Neighbours on the same band share one wrapper.
type Band = "full" | "paper" | "container";

// Types renderSection draws. hero renders on its own and quick_booking
// inside it.
const sectionTypes = new Set([
  "weather",
  "fleet",
  "trial_routes",
  "how_it_works",
  "academy",
  "membership",
  "events",
  "gift_wallet",
  "proof",
  "final_call",
]);

const bandOf = (type: string): Band =>
  type === "hero" || type === "how_it_works"
    ? "full"
    : type === "academy" || type === "membership"
      ? "paper"
      : "container";

// Sections with the member's own data stream in, so the rest of the page
// doesn't wait for it. Keeps roughly their place meanwhile.
const memberFallback = <div aria-hidden="true" className="min-h-110" />;

function renderSection(
  section: HomeSectionContent,
  locale: Locale,
  settings: BusinessSettings,
) {
  switch (section.type) {
    case "weather":
      return (
        <HomeWeather
          section={section}
          recheckHours={settings.weather.recheck_hours}
        />
      );

    case "fleet":
      return <HomeFleet section={section} />;

    case "trial_routes":
      return <HomeRoutes section={section} />;

    case "how_it_works":
      return (
        <HomeRunway
          title={section.title}
          steps={section.items.steps?.map((step) => ({
            title: step.title[locale],
            body: step.body[locale],
          }))}
          checkInMinutes={settings.booking.check_in_minutes_before}
        />
      );

    case "academy":
      return <HomeAcademy section={section} />;

    case "membership":
      return (
        <Suspense fallback={memberFallback}>
          <HomeMembership section={section} />
        </Suspense>
      );

    case "events":
      return <HomeEvents section={section} />;

    case "gift_wallet":
      return (
        <Suspense fallback={memberFallback}>
          <HomeGift section={section} />
        </Suspense>
      );

    case "proof":
      return <HomeProof section={section} />;

    case "final_call":
      return <HomeCta section={section} />;
    // hero renders on its own below; quick_booking lives inside the hero.
    default:
      return null;
  }
}

// The dashboard's /home-content sections, in its order. Hidden sections, and ones
// whose feature is switched off, are already left out.
export default async function Home() {
  const locale = (await getLocale()) as Locale;

  const [sections, settings] = await Promise.all([
    getHomeSections(locale),
    getBusinessSettings(),
  ]);

  const hero = sections.find((section) => section.type === "hero");

  const showQuickBooking = sections.some(
    (section) => section.type === "quick_booking",
  );

  // Consecutive sections on the same band, so each band gets one wrapper.
  const groups: { band: Band; sections: HomeSectionContent[] }[] = [];

  for (const section of sections) {
    if (!sectionTypes.has(section.type)) continue;
    const band = bandOf(section.type);
    const last = groups.at(-1);
    if (last && last.band === band && band !== "full") {
      last.sections.push(section);
    } else {
      groups.push({ band, sections: [section] });
    }
  }

  return (
    <div>
      {hero && <HomeHero section={hero} showQuickBooking={showQuickBooking} />}

      {groups.map(({ band, sections }) => {
        const key = sections.map((section) => section.key).join("+");
        const content = sections.map((section) => (
          <Fragment key={section.key}>
            {renderSection(section, locale, settings)}
          </Fragment>
        ));

        // Full width, and pinned while it scrolls (the runway).
        if (band === "full") return <Fragment key={key}>{content}</Fragment>;

        if (band === "paper") {
          return (
            <Fragment key={key}>
              <div
                aria-hidden="true"
                className="h-30 bg-linear-to-b from-background to-paper"
              />
              <div className="bg-paper text-ink">
                <Container className="flex max-w-332 flex-col gap-18 py-10 md:gap-24 md:py-16 md:max-xl:px-14 xl:gap-30">
                  {content}
                </Container>
              </div>
              <div
                aria-hidden="true"
                className="h-30 bg-linear-to-b from-paper to-background"
              />
            </Fragment>
          );
        }

        return (
          <Container
            key={key}
            className="flex max-w-332 flex-col gap-24 py-16 md:py-20 md:max-xl:px-14 xl:gap-30"
          >
            {content}
          </Container>
        );
      })}
    </div>
  );
}
