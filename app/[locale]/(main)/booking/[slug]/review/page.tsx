import type { Metadata } from "next";
import { getAircraft } from "@/lib/fleet";
import { getAddOns } from "@/lib/add-ons";
import type { Locale } from "@/i18n/routing";
import { getFeatures } from "@/lib/site-config";
import { requireCurrentUser } from "@/lib/api/sessions";
import { aircraftBookingDetailsHref } from "@/constants/booking";
import { toBookingAddOns, toBookingAircraft } from "@/lib/booking-data";
import { getLocale, getTranslations } from "next-intl/server";
import Container from "@/components/reusable/container";
import BackLink from "@/components/reusable/detail/back-link";
import BookingReview from "@/components/booking/booking-review";
import BookingSteps from "@/components/booking/booking-steps";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/booking/[slug]/review">): Promise<Metadata> {
  const { slug } = await params;
  const t = await getTranslations("Pages.Booking");
  const locale = (await getLocale()) as Locale;
  const aircraft = await getAircraft(slug);

  return {
    title: t("review.title", { name: aircraft.name[locale] }),
    robots: { index: false },
  };
}

// Booking step 2 of 3. The picks come from step 1 (saved in the browser);
// the prices are loaded fresh. Members only (PROTECTED_ROUTES).
export default async function BookingReviewPage({
  params,
}: PageProps<"/[locale]/booking/[slug]/review">) {
  const { slug } = await params;
  const t = await getTranslations("Pages.Booking");
  const locale = (await getLocale()) as Locale;
  const [detail, , { isFeatureOn }, addOns] = await Promise.all([
    getAircraft(slug),
    requireCurrentUser(),
    getFeatures(),
    getAddOns(),
  ]);
  const aircraft = toBookingAircraft(detail, locale, isFeatureOn("selfFly"));

  return (
    <Container className="max-w-340 mt-21.25 pb-32 pt-8 min-[900px]:pb-16">
      <BackLink
        href={aircraftBookingDetailsHref(aircraft.slug)}
        label={t("review.back")}
        className="mb-6 w-fit justify-start"
      />
      <BookingSteps current="review" />

      <div className="mb-8 mt-7 flex flex-col gap-2">
        <p className="text-[14px] font-semibold text-primary">
          {t("stepOf", { step: 2, total: 3 })}
        </p>
        <h1 className="font-big-shoulders text-[44px] font-extrabold leading-[0.98] md:text-[60px] rtl:leading-[1.2]">
          {t("review.heading")}
        </h1>
      </div>

      <BookingReview
        aircraft={aircraft}
        addOns={toBookingAddOns(addOns, locale)}
      />
    </Container>
  );
}
