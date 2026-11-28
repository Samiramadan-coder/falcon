import type { Metadata } from "next";
import type { Locale } from "@/i18n/routing";
import { getLocale, getTranslations } from "next-intl/server";
import { Fragment } from "react";
import { getSiteConfig } from "@/lib/site-config";
import { getHomeSections, type HomeSectionContent } from "@/lib/home-sections";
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

// The dashboard's seo.home, falling back to the layout's default title and
// our hero copy for anything it leaves empty.
export async function generateMetadata(): Promise<Metadata> {
  const [t, locale, config] = await Promise.all([
    getTranslations(),
    getLocale() as Promise<Locale>,
    getSiteConfig(),
  ]);
  const seo = config?.seo?.home;
  const title = seo?.title?.[locale];
  const description =
    seo?.description?.[locale] || t("Pages.Home.hero.description");

  return {
    ...(title && { title: { absolute: title } }),
    description,
    openGraph: {
      ...(title && { title }),
      description,
      ...(seo?.image && { images: [seo.image] }),
    },
  };
}

// Where a section sits: full-bleed on its own, on the light "paper" band, or
// in the regular container. Neighbours on the same band share one wrapper.
type Band = "full" | "paper" | "container";

// Types renderSection draws. hero renders on its own and quick_booking
// inside it; weather isn't built yet.
const sectionTypes = new Set([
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

function renderSection(section: HomeSectionContent, locale: Locale) {
  switch (section.type) {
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
        />
      );
    case "academy":
      return <HomeAcademy section={section} />;
    case "membership":
      return <HomeMembership section={section} />;
    case "events":
      return <HomeEvents section={section} />;
    case "gift_wallet":
      return <HomeGift section={section} />;
    case "proof":
      return <HomeProof section={section} />;
    case "final_call":
      return <HomeCta section={section} />;
    // hero renders on its own below; quick_booking lives inside the hero.
    // TODO: weather, once a forecast API is chosen.
    default:
      return null;
  }
}

// The dashboard's home_sections, in its order. Hidden sections, and ones
// whose feature is switched off, are already left out.
export default async function Home() {
  const locale = (await getLocale()) as Locale;
  const sections = await getHomeSections(locale);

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
            {renderSection(section, locale)}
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
                <Container className="flex max-w-332 flex-col gap-18 py-10 md:gap-30 md:py-16">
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
            className="flex max-w-332 flex-col gap-24 py-16 md:gap-30 md:py-20"
          >
            {content}
          </Container>
        );
      })}
    </div>
  );
}
