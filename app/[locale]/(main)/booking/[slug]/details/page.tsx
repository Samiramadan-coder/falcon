import type { Metadata } from "next";
import { getAircraft } from "@/lib/fleet";
import { getAddOns } from "@/lib/add-ons";
import type { Locale } from "@/i18n/routing";
import { aircraftHref } from "@/constants/fleet";
import { getFeatures } from "@/lib/site-config";
import { requireCurrentUser } from "@/lib/api/sessions";
import Container from "@/components/reusable/container";
import BookingForm from "@/components/booking/booking-form";
import BackLink from "@/components/reusable/detail/back-link";
import BookingSteps from "@/components/booking/booking-steps";
import { getLocale, getTranslations } from "next-intl/server";
import { toBookingAddOns, toBookingAircraft } from "@/lib/booking-data";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/booking/[slug]/details">): Promise<Metadata> {
  const { slug } = await params;
  const t = await getTranslations("Pages.Booking");
  const locale = (await getLocale()) as Locale;
  const aircraft = await getAircraft(slug);

  return {
    title: t("title", { name: aircraft.name[locale] }),
    robots: { index: false },
  };
}

// Booking step 1 of 3. Members only (PROTECTED_ROUTES); payment comes with
// EFA-33.
export default async function BookingDetailsPage({
  params,
}: PageProps<"/[locale]/booking/[slug]/details">) {
  const { slug } = await params;
  const t = await getTranslations("Pages.Booking");
  const locale = (await getLocale()) as Locale;
  const [detail, user, { isFeatureOn }, addOns] = await Promise.all([
    getAircraft(slug),
    requireCurrentUser(),
    getFeatures(),
    getAddOns(),
  ]);
  const aircraft = toBookingAircraft(detail, locale, isFeatureOn("selfFly"));

  return (
    <Container className="max-w-340 mt-21.25 pb-32 pt-8 min-[900px]:pb-16">
      <BackLink
        href={aircraftHref(aircraft.slug)}
        label={t("back", { name: aircraft.name })}
        className="mb-6 w-fit justify-start"
      />
      <BookingSteps current="details" />

      <div className="mb-8 mt-7 flex flex-col gap-2">
        <p className="text-[14px] font-semibold text-primary">
          {t("stepOf", { step: 1, total: 3 })}
        </p>
        <h1 className="font-big-shoulders text-[44px] font-extrabold leading-[0.98] md:text-[60px] rtl:leading-[1.2]">
          {t("form.heading")}
        </h1>
        <p className="text-[15px] text-foreground-2">
          {t("form.subtitle", { name: aircraft.name })}
        </p>
      </div>

      {aircraft.modes.length > 0 ? (
        <BookingForm
          aircraft={aircraft}
          addOns={toBookingAddOns(addOns, locale)}
          lead={{
            fullName: user.name,
            phone: user.mobile,
            dateOfBirth: user.date_of_birth,
          }}
        />
      ) : (
        <p
          role="status"
          className="rounded-[26px] border border-dashed border-border px-6 py-14 text-center text-[15px] text-foreground-2"
        >
          {t("unavailable")}
        </p>
      )}
    </Container>
  );
}
