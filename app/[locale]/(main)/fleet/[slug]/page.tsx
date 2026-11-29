import {
  DetailBookingBar,
  DetailBookingCard,
} from "@/components/reusable/detail/detail-booking";

import type { Metadata } from "next";
import { getAircraft } from "@/lib/fleet";
import type { Locale } from "@/i18n/routing";
import { aircraftBookingHref } from "@/constants/fleet";
import { getLocale, getTranslations } from "next-intl/server";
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

  return {
    title: aircraft.name[locale],
    description: aircraft.description[locale],
  };
}

export default async function AircraftPage({
  params,
}: PageProps<"/[locale]/fleet/[slug]">) {
  const { slug } = await params;
  const t = await getTranslations("Pages.Fleet");
  const locale = (await getLocale()) as Locale;
  const aircraft = await getAircraft(slug);

  const name = aircraft.name[locale];
  const available = aircraft.status === "available";
  const back = { href: "/fleet", label: t("detail.backToFleet") };
  const booking = {
    price: aircraft.hourly_price,
    href: aircraftBookingHref(aircraft.slug),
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
          label={t("detail.startBooking")}
          back={back}
        />
      }
      bar={
        <DetailBookingBar
          {...booking}
          unit={t("detail.perHourShort")}
          label={t("detail.bookNow")}
        />
      }
    >
      <AircraftSpecs aircraft={aircraft} />
      <DetailHighlights
        title={t("detail.highlights")}
        items={aircraft.highlights.map((highlight) => highlight[locale])}
      />
      {aircraft.self_fly_allowed && (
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
