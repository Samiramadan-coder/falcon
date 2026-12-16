import { getBusinessSettings } from "@/lib/business-settings";
import { passengerLimits } from "@/lib/passenger-age";
import PassengerLimitsLine from "./passenger-limits-line";

// The limits line for the server pages. Nothing while the dashboard switch is
// off. Settings revalidate every 30 s, so a change shows within a minute.
export default async function PassengerLimits() {
  const { booking } = await getBusinessSettings();
  const limits = passengerLimits(booking);

  return limits ? <PassengerLimitsLine limits={limits} /> : null;
}
