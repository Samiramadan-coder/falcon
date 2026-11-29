import type { Metadata } from "next";
import { getAircraft } from "@/lib/fleet";
import { getAddOns } from "@/lib/add-ons";
import type { Locale } from "@/i18n/routing";
import { aircraftHref } from "@/constants/fleet";
import { getFeatureCheck } from "@/lib/site-config";
import { requireCurrentUser } from "@/lib/api/sessions";
import type { PilotMode } from "@/lib/validations/booking";
import { getLocale, getTranslations } from "next-intl/server";
import Container from "@/components/reusable/container";
import BackLink from "@/components/reusable/detail/back-link";
import BookingForm from "@/components/booking/booking-form";
import BookingSteps from "@/components/booking/booking-steps";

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

// Booking step 1 of 3. Members only (PROTECTED_ROUTES); review and payment
// come with EFA-33.
export default async function BookingDetailsPage({
  params,
}: PageProps<"/[locale]/booking/[slug]/details">) {
  const { slug } = await params;
  const t = await getTranslations("Pages.Booking");
  const locale = (await getLocale()) as Locale;
  const [aircraft, user, enabled, addOns] = await Promise.all([
    getAircraft(slug),
    requireCurrentUser(),
    getFeatureCheck(),
    getAddOns(),
  ]);

  const name = aircraft.name[locale];
  const cover = aircraft.images.toSorted(
    (a, b) => a.sort_order - b.sort_order,
  )[0];
  const modes: PilotMode[] = [
    ...(aircraft.pilot_allowed ? (["with_pilot"] as const) : []),
    ...(aircraft.self_fly_allowed && enabled("selfFly")
      ? (["self_fly"] as const)
      : []),
  ];

  return (
    <Container className="max-w-340 mt-21.25 pb-32 pt-8 min-[900px]:pb-16">
      <BackLink
        href={aircraftHref(aircraft.slug)}
        label={t("back", { name })}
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
          {t("form.subtitle", { name })}
        </p>
      </div>

      {modes.length > 0 ? (
        <BookingForm
          aircraft={{
            slug: aircraft.slug,
            name,
            image: cover?.url,
            hourlyPrice: aircraft.hourly_price,
            pilotFeePerHour: aircraft.pilot_fee_per_hour,
            limits: {
              minHours: aircraft.min_hours,
              maxHours: aircraft.max_hours,
              seatsWithPilot: aircraft.seats_with_pilot,
              seatsSelfFly: aircraft.seats_self_fly,
            },
            modes,
          }}
          addOns={addOns.map((addOn) => ({
            id: addOn.id,
            name: addOn.name[locale],
            description: addOn.description[locale],
            price: addOn.price,
          }))}
          lead={{ fullName: user.name, phone: user.mobile }}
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
