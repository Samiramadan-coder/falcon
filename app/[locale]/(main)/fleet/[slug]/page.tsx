import AircraftGallery, {
  GalleryThumbnails,
} from "@/components/fleet/detail/aircraft-gallery";

import type { Metadata } from "next";
import { rise } from "@/lib/motion";
import { getAircraft } from "@/lib/fleet";
import type { Locale } from "@/i18n/routing";
import * as motion from "motion/react-client";
import { getLocale, getTranslations } from "next-intl/server";
import AircraftHero from "@/components/fleet/detail/aircraft-hero";
import AircraftSpecs from "@/components/fleet/detail/aircraft-specs";
import AircraftSection from "@/components/fleet/detail/aircraft-section";
import AircraftHighlights from "@/components/fleet/detail/aircraft-highlights";
import AircraftBookingBar from "@/components/fleet/detail/aircraft-booking-bar";
import AircraftBookingCard from "@/components/fleet/detail/aircraft-booking-card";
import AircraftRequirements from "@/components/fleet/detail/aircraft-requirements";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/fleet/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const locale = (await getLocale()) as Locale;
  const aircraft = await getAircraft(slug);

  return {
    title: aircraft.name[locale],
    description: aircraft.description[locale],
  };
}

export default async function AircraftPage({
  params,
}: PageProps<"/[locale]/fleet/[slug]">) {
  const { slug } = await params;
  const t = await getTranslations();
  const locale = (await getLocale()) as Locale;
  const aircraft = await getAircraft(slug);

  const images = aircraft.images.toSorted(
    (a, b) => a.sort_order - b.sort_order,
  );

  return (
    <AircraftGallery images={images}>
      <div className="mt-21.25">
        <AircraftHero aircraft={aircraft} />

        <div className="mx-auto w-full max-w-340 px-5 pb-28 pt-10 sm:px-8 min-[900px]:pb-20">
          <div className="grid grid-cols-1 gap-8 min-[900px]:grid-cols-[1fr_340px] min-[900px]:items-start">
            <div className="flex min-w-0 flex-col gap-10">
              <motion.p
                {...rise(0.25)}
                className="text-[17px] leading-relaxed text-foreground-2"
              >
                {aircraft.description[locale]}
              </motion.p>

              <AircraftSpecs aircraft={aircraft} />
              <AircraftHighlights highlights={aircraft.highlights} />
              {aircraft.self_fly_allowed && (
                <AircraftRequirements
                  requirements={aircraft.self_fly_requirements}
                />
              )}
              {images.length > 1 && (
                <AircraftSection title={t("Pages.Fleet.detail.gallery")}>
                  <GalleryThumbnails />
                </AircraftSection>
              )}
            </div>

            <AircraftBookingCard
              slug={aircraft.slug}
              hourlyPrice={aircraft.hourly_price}
            />
          </div>
        </div>

        <AircraftBookingBar
          slug={aircraft.slug}
          hourlyPrice={aircraft.hourly_price}
        />
      </div>
    </AircraftGallery>
  );
}
