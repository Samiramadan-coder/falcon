import type { ActionFailure } from "@/lib/api/errors";
import type { QuoteInput } from "@/lib/api/bookings";
import type { SlotHoldInput } from "@/lib/api/slot-holds";
import type { BookingValues } from "@/lib/validations/booking";
import type { PassengerError } from "@/lib/booking-draft";
import type { SlotHold } from "@/types/bookings";
import type { BookingAircraft } from "./booking-form";

// What the quote prices for the step 1 picks: the aircraft by the hour, or
// a trial route's seats (one per passenger).
export function quoteInputFor(
  aircraft: BookingAircraft,
  values: BookingValues,
  coupon?: string,
  points?: number,
): QuoteInput {
  const when = { date: values.date, time: values.time, coupon, points };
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

// The API's names for a passenger's fields, as its 422 errors key them.
const passengerFields: Record<string, PassengerError["field"]> = {
  name: "name",
  id_number: "idNumber",
  date_of_birth: "dateOfBirth",
  weight_kg: "weightKg",
};
const PASSENGER_ERROR_KEY = /^passengers\.(\d+)(?:\.(\w+))?$/;

// The errors POST /v1/bookings gave for single passengers.
// - passenger_too_young (EFA-212): 422 { code, message, data: { index,
//   min_age } }, index 0-based in the order sent = values.travellers. The
//   API's message goes on that passenger's date of birth.
// - Validation errors keyed passengers.1.id_number…; one on the passenger as
//   a whole goes on their date of birth: the only rule it can be is the age.
export function passengerErrorsFrom(
  failure: Pick<ActionFailure, "message" | "fieldErrors" | "code" | "data">,
): PassengerError[] {
  if (failure.code === "passenger_too_young") {
    const index = (failure.data as { index?: unknown } | undefined)?.index;
    if (typeof index === "number" && Number.isInteger(index) && index >= 0) {
      return [{ index, field: "dateOfBirth", message: failure.message }];
    }
  }

  return Object.entries(failure.fieldErrors ?? {}).flatMap(
    ([key, message]): PassengerError[] => {
      const match = PASSENGER_ERROR_KEY.exec(key);
      if (!match) return [];
      const field = match[2]
        ? passengerFields[match[2]]
        : "dateOfBirth";
      return field ? [{ index: Number(match[1]), field, message }] : [];
    },
  );
}
