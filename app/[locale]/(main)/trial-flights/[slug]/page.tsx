import type { Metadata } from "next";
import { itemMetadata } from "@/lib/seo";
import type { Locale } from "@/i18n/routing";
import { getTrialRoute } from "@/lib/trial-routes";
import { getLocale, getTranslations } from "next-intl/server";
import { getFeatures } from "@/lib/site-config";
import { scenicFlightBookingHref } from "@/constants/flights";
import { getTrialRouteAvailability } from "@/lib/api/availability";
import RouteStats, {
  departureStart,
} from "@/components/trial-flights/detail/route-stats";
import PassengerLimits from "@/components/reusable/passenger-limits";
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

  return itemMetadata(route, locale);
}

export default async function TrialRoutePage({
  params,
}: PageProps<"/[locale]/trial-flights/[slug]">) {
  const { slug } = await params;
  const [t, tUnavailable, locale, route, availability, { isHrefOn }] =
    await Promise.all([
      getTranslations("Pages.TrialFlights"),
      getTranslations("FeatureUnavailable"),
      getLocale() as Promise<Locale>,
      getTrialRoute(slug),
      getTrialRouteAvailability(slug),
      getFeatures(),
    ]);
  // The next 14 days. If the call fails the page still renders, with the
  // weekly schedule in place of live seats.
  const next = availability.ok ? availability.data.next_departure : undefined;

  const days = new Set(route.operating_days).size;
  const status =
    next === undefined
      ? {
          label:
            days >= 7 ? t("availableDaily") : t("daysAWeek", { count: days }),
          positive: true,
        }
      : next
        ? {
            label: t("detail.nextFlight", {
              when: departureStart(next, locale, false),
            }),
            positive: true,
          }
        : { label: t("detail.noFlightsSoon"), positive: false };
  const back = {
    href: "/trial-flights",
    label: t("detail.backToTrialFlights"),
  };
  // With online booking switched off, the button sends to the contact page.
  const bookingHref = scenicFlightBookingHref(route.slug);
  const canBook = isHrefOn(bookingHref);
  const booking = {
    price: route.seat_price,
    href: canBook ? bookingHref : "/contact",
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
          status={status}
          // A category the API added after these messages is left out.
          category={
            t.has(`filters.${route.category}`)
              ? t("detail.category", {
                  category: t(`filters.${route.category}`),
                })
              : undefined
          }
        />
      }
      card={
        <DetailBookingCard
          {...booking}
          unit={t("detail.perSeat")}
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
          unit={t("detail.perSeatShort")}
          label={canBook ? t("detail.bookNow") : tUnavailable("contactToBook")}
        />
      }
    >
      <RouteStats route={route} next={next} />
      <PassengerLimits />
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
