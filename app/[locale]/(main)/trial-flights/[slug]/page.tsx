import type { Metadata } from "next";
import type { Locale } from "@/i18n/routing";
import { getTrialRoute } from "@/lib/trial-routes";
import { getLocale, getTranslations } from "next-intl/server";
import { scenicFlightBookingHref } from "@/constants/flights";
import RouteStats from "@/components/trial-flights/detail/route-stats";
import DetailHero from "@/components/reusable/detail/detail-hero";
import DetailLayout from "@/components/reusable/detail/detail-layout";
import { GalleryThumbnails } from "@/components/reusable/detail/detail-gallery";
import DetailSection from "@/components/reusable/detail/detail-section";
import DetailHighlights from "@/components/reusable/detail/detail-highlights";
import {
  DetailBookingBar,
  DetailBookingCard,
} from "@/components/reusable/detail/detail-booking";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/trial-flights/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const locale = (await getLocale()) as Locale;
  const route = await getTrialRoute(slug);

  return {
    title: route.name[locale],
    description: route.description[locale],
  };
}

export default async function TrialRoutePage({
  params,
}: PageProps<"/[locale]/trial-flights/[slug]">) {
  const { slug } = await params;
  const t = await getTranslations("Pages.TrialFlights");
  const locale = (await getLocale()) as Locale;
  const route = await getTrialRoute(slug);

  const days = new Set(route.operating_days).size;
  const back = {
    href: "/trial-flights",
    label: t("detail.backToTrialFlights"),
  };
  const booking = {
    price: route.seat_price,
    href: scenicFlightBookingHref(route.slug),
  };
  const images = route.images.toSorted((a, b) => a.sort_order - b.sort_order);

  return (
    <DetailLayout
      images={images}
      description={route.description[locale]}
      hero={
        <DetailHero
          title={route.name[locale]}
          back={back}
          // No live seat counts in the API yet, so the badge shows the schedule.
          status={{
            label:
              days >= 7 ? t("availableDaily") : t("daysAWeek", { count: days }),
            positive: true,
          }}
          category={t("detail.category", {
            category: t(`filters.${route.category}`),
          })}
        />
      }
      card={
        <DetailBookingCard
          {...booking}
          unit={t("detail.perSeat")}
          note={t("detail.nextStep")}
          label={t("detail.startBooking")}
          back={back}
        />
      }
      bar={
        <DetailBookingBar
          {...booking}
          unit={t("detail.perSeatShort")}
          label={t("detail.bookNow")}
        />
      }
    >
      <RouteStats route={route} />
      <DetailHighlights
        title={t("detail.highlights")}
        items={route.highlights.map((highlight) => highlight[locale])}
      />
      {images.length > 1 && (
        <DetailSection title={t("detail.gallery")}>
          <GalleryThumbnails />
        </DetailSection>
      )}
    </DetailLayout>
  );
}
