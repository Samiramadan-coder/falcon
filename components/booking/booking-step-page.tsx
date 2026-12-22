import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import { getAircraft } from "@/lib/fleet";
import { getAddOns } from "@/lib/add-ons";
import { getTrialRoute } from "@/lib/trial-routes";
import type { Locale } from "@/i18n/routing";
import { aircraftHref } from "@/constants/fleet";
import { scenicFlightHref } from "@/constants/flights";
import {
  aircraftBookingBase,
  bookingStepHref,
  trialBookingBase,
  type BookingStep,
} from "@/constants/booking";
import { getFeatures } from "@/lib/site-config";
import { requireCurrentUser } from "@/lib/api/sessions";
import {
  getMyMembership,
  isMembershipActive,
  shouldPromoteMembership,
} from "@/lib/membership";
import { selfFlyDocuments } from "@/constants/membership";
import { getMyPoints } from "@/lib/account";
import { toBookingAddOns, toBookingAircraft } from "@/lib/booking-data";
import Container from "@/components/reusable/container";
import BackLink from "@/components/reusable/detail/back-link";
import BookingForm from "./booking-form";
import BookingReview from "./booking-review";
import BookingPayment from "./booking-payment";
import BookingSteps from "./booking-steps";
import type { BookingPrefill } from "@/lib/booking-search-params";

// What is being booked: an aircraft by the hour (/booking/[slug]) or a trial
// flight (/trial-flights/[slug]/book). Both run the same three steps; a trial
// flight books the route's aircraft and takes its departure times from the
// route's availability.
export type BookingSource = { kind: "aircraft" | "trial"; slug: string };

const stepNumber: Record<BookingStep, number> = {
  details: 1,
  review: 2,
  payment: 3,
};

// The aircraft to book, where the steps live, and what step 1 leads back
// to. Unknown (or archived) slugs 404.
async function loadSource({ kind, slug }: BookingSource, locale: Locale) {
  if (kind === "aircraft") {
    const detail = await getAircraft(slug);
    return {
      detail,
      flow: { basePath: aircraftBookingBase(slug), trial: null },
      origin: { href: aircraftHref(slug), name: detail.name[locale] },
    };
  }

  const route = await getTrialRoute(slug);
  const detail = await getAircraft(route.aircraft.slug);
  return {
    detail,
    flow: {
      basePath: trialBookingBase(slug),
      trial: {
        id: route.id,
        route: route.slug,
        name: route.name[locale],
        minutes: route.duration_minutes,
        seats: route.seats,
        seatPrice: route.seat_price,
      },
    },
    origin: { href: scenicFlightHref(route.slug), name: route.name[locale] },
  };
}

const titleKey = {
  details: "title",
  review: "review.title",
  payment: "payment.title",
} as const;

export async function bookingStepMetadata(
  source: BookingSource,
  step: BookingStep,
): Promise<Metadata> {
  const t = await getTranslations("Pages.Booking");
  const locale = (await getLocale()) as Locale;
  const { origin } = await loadSource(source, locale);

  return {
    title: t(titleKey[step], { name: origin.name }),
    robots: { index: false },
  };
}

// One booking step. Members only (PROTECTED_ROUTES). The picks from step 1
// are saved in the browser; the later steps load the prices fresh.
export default async function BookingStepPage({
  source,
  step,
  prefill = {},
}: {
  source: BookingSource;
  step: BookingStep;
  // Step 1 only: picks made before the flow (the home page's quick booking).
  prefill?: BookingPrefill;
}) {
  const t = await getTranslations("Pages.Booking");
  const locale = (await getLocale()) as Locale;
  const [
    { detail, flow, origin },
    user,
    { isFeatureOn },
    addOns,
    promoteMembership,
    membership,
    points,
  ] = await Promise.all([
    loadSource(source, locale),
    requireCurrentUser(),
    getFeatures(),
    // Add-ons are for hourly flights only.
    step === "payment" || source.kind === "trial"
      ? Promise.resolve([])
      : getAddOns(),
    step === "details" ? shouldPromoteMembership() : Promise.resolve(false),
    // Cached per request, so this shares shouldPromoteMembership's call.
    step === "details" ? getMyMembership() : Promise.resolve(null),
    // Points to redeem at payment; the step still works without them.
    step === "payment"
      ? getMyPoints().catch(() => null)
      : Promise.resolve(null),
  ]);
  const aircraft = toBookingAircraft(
    detail,
    locale,
    isFeatureOn("selfFly"),
    flow,
  );
  const bookingAddOns = toBookingAddOns(addOns, locale);
  // A link asking for Self-Fly is ignored unless the API says this user may
  // fly it (an active membership and the documents); the hold and the
  // booking would refuse it anyway.
  const formPrefill =
    prefill.pilot === "self_fly" && !membership?.self_fly.eligible
      ? { ...prefill, pilot: undefined }
      : prefill;

  const back =
    step === "details"
      ? { href: origin.href, label: t("back", { name: origin.name }) }
      : step === "review"
        ? {
            href: bookingStepHref(flow.basePath, "details"),
            label: t("review.back"),
          }
        : {
            href: bookingStepHref(flow.basePath, "review"),
            label: t("payment.back"),
          };

  return (
    <Container className="max-w-340 mt-21.25 pb-32 pt-8 min-[900px]:pb-16">
      <BackLink
        href={back.href}
        label={back.label}
        className="mb-6 w-fit justify-start"
      />
      <BookingSteps current={step} />

      <div className="mb-8 mt-7 flex flex-col gap-2">
        <p className="text-[14px] font-semibold text-primary">
          {t("stepOf", { step: stepNumber[step], total: 3 })}
        </p>
        <h1 className="font-big-shoulders text-[44px] font-extrabold leading-[0.98] md:text-[60px] rtl:leading-[1.2]">
          {t(`${step === "details" ? "form" : step}.heading`)}
        </h1>
        {step === "details" && (
          <p className="text-[15px] text-foreground-2">
            {t("form.subtitle", { name: origin.name })}
          </p>
        )}
      </div>

      {step === "details" ? (
        aircraft.modes.length > 0 ? (
          <BookingForm
            aircraft={aircraft}
            addOns={bookingAddOns}
            showMembershipLink={promoteMembership}
            canSelfFly={!!membership?.self_fly.eligible}
            selfFlyDocuments={
              membership &&
              !membership.self_fly.eligible &&
              isMembershipActive(membership)
                ? selfFlyDocuments(membership.self_fly.reasons)
                : []
            }
            prefill={formPrefill}
            lead={{
              fullName: user.name,
              phone: user.mobile,
              dateOfBirth: user.date_of_birth,
              // The profile has no ID number; a member's uploaded ID has one.
              idNumber: membership?.documents.personal?.number ?? "",
            }}
          />
        ) : (
          <p
            role="status"
            className="rounded-[26px] border border-dashed border-border px-6 py-14 text-center text-[15px] text-foreground-2"
          >
            {t("unavailable")}
          </p>
        )
      ) : step === "review" ? (
        <BookingReview aircraft={aircraft} addOns={bookingAddOns} />
      ) : (
        <BookingPayment
          aircraft={aircraft}
          points={
            points && {
              balance: points.balance,
              minRedeem: points.rules.min_redeem_points,
              perAed: points.rules.points_per_aed,
            }
          }
        />
      )}
    </Container>
  );
}
