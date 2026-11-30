import type { Metadata } from "next";
import { getAircraft } from "@/lib/fleet";
import type { Locale } from "@/i18n/routing";
import { getFeatures } from "@/lib/site-config";
import { requireCurrentUser } from "@/lib/api/sessions";
import { aircraftBookingReviewHref } from "@/constants/booking";
import { toBookingAircraft } from "@/lib/booking-data";
import { getLocale, getTranslations } from "next-intl/server";
import Container from "@/components/reusable/container";
import BackLink from "@/components/reusable/detail/back-link";
import BookingPayment from "@/components/booking/booking-payment";
import BookingSteps from "@/components/booking/booking-steps";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/booking/[slug]/payment">): Promise<Metadata> {
  const { slug } = await params;
  const t = await getTranslations("Pages.Booking");
  const locale = (await getLocale()) as Locale;
  const aircraft = await getAircraft(slug);

  return {
    title: t("payment.title", { name: aircraft.name[locale] }),
    robots: { index: false },
  };
}

// Booking step 3 of 3: confirm the held slot as a booking. Members only
// (PROTECTED_ROUTES).
export default async function BookingPaymentPage({
  params,
}: PageProps<"/[locale]/booking/[slug]/payment">) {
  const { slug } = await params;
  const t = await getTranslations("Pages.Booking");
  const locale = (await getLocale()) as Locale;
  const [detail, , { isFeatureOn }] = await Promise.all([
    getAircraft(slug),
    requireCurrentUser(),
    getFeatures(),
  ]);
  const aircraft = toBookingAircraft(detail, locale, isFeatureOn("selfFly"));

  return (
    <Container className="max-w-340 mt-21.25 pb-32 pt-8 min-[900px]:pb-16">
      <BackLink
        href={aircraftBookingReviewHref(aircraft.slug)}
        label={t("payment.back")}
        className="mb-6 w-fit justify-start"
      />
      <BookingSteps current="payment" />

      <div className="mb-8 mt-7 flex flex-col gap-2">
        <p className="text-[14px] font-semibold text-primary">
          {t("stepOf", { step: 3, total: 3 })}
        </p>
        <h1 className="font-big-shoulders text-[44px] font-extrabold leading-[0.98] md:text-[60px] rtl:leading-[1.2]">
          {t("payment.heading")}
        </h1>
      </div>

      <BookingPayment aircraft={aircraft} />
    </Container>
  );
}
