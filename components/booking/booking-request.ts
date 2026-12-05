import type { QuoteInput } from "@/lib/api/bookings";
import type { SlotHoldInput } from "@/lib/api/slot-holds";
import type { BookingValues } from "@/lib/validations/booking";
import type { SlotHold } from "@/types/bookings";
import type { BookingAircraft } from "./booking-form";

// What the quote prices for the step 1 picks: the aircraft by the hour, or
// a trial route's seats (one per passenger).
export function quoteInputFor(
  aircraft: BookingAircraft,
  values: BookingValues,
  coupon?: string,
): QuoteInput {
  const when = { date: values.date, time: values.time, coupon };
  return aircraft.trial
    ? {
        ...when,
        type: "trial",
        trialRouteId: aircraft.trial.id,
        seats: values.passengers,
      }
    : {
        ...when,
        type: "hourly",
        aircraftId: aircraft.id,
        hours: values.hours,
        withPilot: values.pilot === "with_pilot",
        addOns: values.addOns,
      };
}

// What to hold for the step 1 picks.
export function holdInputFor(
  aircraft: BookingAircraft,
  values: BookingValues,
): SlotHoldInput {
  const when = { date: values.date, time: values.time };
  return aircraft.trial
    ? {
        ...when,
        type: "trial_route",
        trialRouteId: aircraft.trial.id,
        seats: values.passengers,
      }
    : {
        ...when,
        type: "aircraft",
        aircraftId: aircraft.id,
        hours: values.hours,
        withPilot: values.pilot === "with_pilot",
      };
}

// Whether a saved hold still covers the picks, so going back and forth
// between review and payment keeps it instead of taking a second one.
export function holdMatches(
  hold: SlotHold,
  aircraft: BookingAircraft,
  values: BookingValues,
) {
  const sameSlot =
    hold.date === values.date &&
    hold.time.slice(0, 5) === values.time &&
    Date.parse(hold.expires_at) > Date.now();
  if (!sameSlot) return false;
  return aircraft.trial
    ? hold.type === "trial_route" && hold.seats === values.passengers
    : hold.type === "aircraft" &&
        hold.hours === values.hours &&
        hold.with_pilot === (values.pilot === "with_pilot");
}
