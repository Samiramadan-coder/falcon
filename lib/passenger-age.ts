import type { BusinessSettings } from "@/types/business-settings";

// The passenger age rules from GET /v1/settings. POST /v1/bookings checks
// the same (passenger_too_young), and the app counts age the same way, so
// the same passengers give the same result everywhere.

// Whole years someone born on `dateOfBirth` is on `onDate`, both Y-m-d. The
// birthday itself counts, and a 29 February birthday comes round on 1 March
// in other years.
export function ageOn(dateOfBirth: string, onDate: string) {
  const [birthYear, birthMonth, birthDay] = dateOfBirth.split("-").map(Number);
  const [year, month, day] = onDate.split("-").map(Number);
  const beforeBirthday =
    month < birthMonth || (month === birthMonth && day < birthDay);
  return year - birthYear - (beforeBirthday ? 1 : 0);
}

export type PassengerAgeRules = {
  // 0: no minimum.
  minAge: number;
  // 0: nobody needs a guardian.
  guardianUnder: number;
};

// A missing or empty value turns its rule off.
export const passengerAgeRules = (
  booking: BusinessSettings["booking"],
): PassengerAgeRules => ({
  minAge: booking.min_passenger_age || 0,
  guardianUnder: booking.guardian_under_age || 0,
});
