import type { BookingCredit } from "@/types/gift";

// The flight being booked, as the payment step knows it.
export type CreditFlight = {
  // The trial route's slug; null for an hourly aircraft booking.
  trialRoute: string | null;
  aircraftId: number;
  passengers: number;
  hours: number;
  withPilot: boolean;
  addOns: number[];
};

// A booking credit pays for exactly the flight on its voucher (spec 018): the
// same trial route and seats, or the same aircraft and hours with a Falcons
// pilot, with no add-ons or coupon.
//
// `usable` can pay for this booking. `forThisFlight` is a credit for this
// route or aircraft that doesn't fit the booking as it stands (other seats,
// hours, add-ons), so the step can say what to change.
export function findBookingCredit(
  credits: BookingCredit[],
  flight: CreditFlight,
  // YYYY-MM-DD: credits expiring before it are skipped.
  today: string,
): { usable: BookingCredit | null; forThisFlight: BookingCredit | null } {
  const live = credits.filter(
    (credit) => credit.status === "available" && credit.expires_on >= today,
  );

  const forThisFlight = live.filter((credit) =>
    flight.trialRoute
      ? credit.product === "trial" &&
        credit.trial_route?.slug === flight.trialRoute
      : credit.product === "hourly" &&
        credit.aircraft?.id === flight.aircraftId,
  );

  const fits = (credit: BookingCredit) =>
    flight.trialRoute
      ? credit.seats === flight.passengers
      : credit.hours === flight.hours &&
        flight.withPilot &&
        flight.addOns.length === 0;

  // The one closest to running out goes first.
  const soonest = (list: BookingCredit[]) =>
    list.toSorted((a, b) => a.expires_on.localeCompare(b.expires_on))[0] ??
    null;

  return {
    usable: soonest(forThisFlight.filter(fits)),
    forThisFlight: soonest(forThisFlight),
  };
}
