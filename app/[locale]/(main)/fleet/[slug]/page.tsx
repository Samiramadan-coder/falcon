import {
  DetailBookingBar,
  DetailBookingCard,
} from "@/components/reusable/detail/detail-booking";

import type { Metadata } from "next";
import { itemMetadata } from "@/lib/seo";
import { getAircraft } from "@/lib/fleet";
import type { Locale } from "@/i18n/routing";
import { aircraftBookingHref } from "@/constants/fleet";
import { getLocale, getTranslations } from "next-intl/server";
import { getFeatures } from "@/lib/site-config";
import PassengerLimits from "@/components/reusable/passenger-limits";
import DetailHero from "@/components/reusable/detail/detail-hero";
import AircraftSpecs from "@/components/fleet/detail/aircraft-specs";
import DetailLayout from "@/components/reusable/detail/detail-layout";
import DetailSection from "@/components/reusable/detail/detail-section";
import DetailHighlights from "@/components/reusable/detail/detail-highlights";
import { GalleryThumbnails } from "@/components/reusable/detail/detail-gallery";
import AircraftRequirements from "@/components/fleet/detail/aircraft-requirements";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/fleet/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const locale = (await getLocale()) as Locale;
  const aircraft = await getAircraft(slug);

  return itemMetadata(aircraft, locale);
}

export default async function AircraftPage({
  params,
}: PageProps<"/[locale]/fleet/[slug]">) {
  const { slug } = await params;
  const [t, tUnavailable, locale, aircraft, { isFeatureOn, isHrefOn }] =
    await Promise.all([
      getTranslations("Pages.Fleet"),
      getTranslations("FeatureUnavailable"),
      getLocale() as Promise<Locale>,
      getAircraft(slug),
      getFeatures(),
    ]);

  const name = aircraft.name[locale];
  const available = aircraft.status === "available";
  const back = { href: "/fleet", label: t("detail.backToFleet") };
  // With online booking switched off, the button sends to the contact page.
  const bookingHref = aircraftBookingHref(aircraft.slug);
  const canBook = isHrefOn(bookingHref);
  const booking = {
    price: aircraft.hourly_price,
    href: canBook ? bookingHref : "/contact",
    vat: t("beforeVat"),
  };
  const images = aircraft.images.toSorted(
    (a, b) => a.sort_order - b.sort_order,
  );

  return (
    <DetailLayout
      images={images}
      description={aircraft.description[locale]}
      hero={
        <DetailHero
          title={name}
          back={back}
          status={{
            label: available ? t("detail.available") : t("detail.unavailable"),
            positive: available,
          }}
          category={t(`filters.${aircraft.category}`)}
        />
      }
      card={
        <DetailBookingCard
          {...booking}
          unit={t("perHour")}
          note={t("detail.nextStep")}
          label={
            canBook ? t("detail.startBooking") : tUnavailable("contactToBook")
          }
          back={back}
        />
      }
      bar={
        <DetailBookingBar
          {...booking}
          unit={t("detail.perHourShort")}
          label={canBook ? t("detail.bookNow") : tUnavailable("contactToBook")}
        />
      }
    >
      <AircraftSpecs aircraft={aircraft} />
      <PassengerLimits />
      <DetailHighlights
        title={t("detail.highlights")}
        items={aircraft.highlights.map((highlight) => highlight[locale])}
      />
      {aircraft.self_fly_allowed && isFeatureOn("selfFly") && (
        <AircraftRequirements requirements={aircraft.self_fly_requirements} />
      )}
      {images.length > 1 && (
        <DetailSection title={t("detail.gallery")}>
          <GalleryThumbnails />
        </DetailSection>
      )}
    </DetailLayout>
  );
}
