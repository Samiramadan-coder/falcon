import type { Locale } from "@/i18n/routing";
import type { AddOn } from "@/types/add-ons";
import type { AircraftDetail } from "@/types/fleet";
import type { PilotMode } from "@/lib/validations/booking";
import type {
  BookingAddOn,
  BookingAircraft,
} from "@/components/booking/booking-form";

// The aircraft as the booking steps need it, texts in the page's language.
// Self-Fly is offered only while the dashboard's selfFly feature is on.
// `flow` says where the steps live and, for a trial flight, which route's
// departures to offer. A trial flight is flown by a Falcons pilot for the
// aircraft's shortest booking, with as many passengers as the route seats.
export function toBookingAircraft(
  aircraft: AircraftDetail,
  locale: Locale,
  selfFlyEnabled: boolean,
  flow: Pick<BookingAircraft, "basePath" | "trial">,
): BookingAircraft {
  const cover = aircraft.images.toSorted(
    (a, b) => a.sort_order - b.sort_order,
  )[0];
  const trial = !!flow.trial;
  const modes: PilotMode[] = [
    ...(aircraft.pilot_allowed ? (["with_pilot"] as const) : []),
    ...(aircraft.self_fly_allowed && selfFlyEnabled && !trial
      ? (["self_fly"] as const)
      : []),
  ];

  return {
    id: aircraft.id,
    slug: aircraft.slug,
    ...flow,
    name: aircraft.name[locale],
    image: cover?.url,
    hourlyPrice: aircraft.hourly_price,
    pilotFeePerHour: aircraft.pilot_fee_per_hour,
    limits: {
      minHours: aircraft.min_hours,
      maxHours: trial ? aircraft.min_hours : aircraft.max_hours,
      seatsWithPilot: flow.trial?.seats ?? aircraft.seats_with_pilot,
      seatsSelfFly: aircraft.seats_self_fly,
    },
    modes,
  };
}

export const toBookingAddOns = (
  addOns: AddOn[],
  locale: Locale,
): BookingAddOn[] =>
  addOns.map((addOn) => ({
    id: addOn.id,
    name: addOn.name[locale],
    description: addOn.description[locale],
    price: addOn.price,
  }));
