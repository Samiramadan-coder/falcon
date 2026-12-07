import { getFormatter } from "next-intl/server";
import { EVENT_TIME_ZONE } from "@/constants/events";
import { TIME_24 } from "@/lib/time";
import type { RegistrationEvent } from "@/types/events";

// "Sat, Dec 14, 2026" and "10:00 – 14:00" on the club's clock.
export async function eventWhen(
  event: Pick<RegistrationEvent, "starts_at" | "ends_at">,
) {
  const format = await getFormatter();
  const starts = new Date(event.starts_at);
  const ends = new Date(event.ends_at);

  return {
    date: format.dateTime(starts, {
      weekday: "short",
      day: "numeric",
      month: "short",
      year: "numeric",
      timeZone: EVENT_TIME_ZONE,
    }),
    time: format.dateTimeRange(starts, ends, {
      ...TIME_24,
      timeZone: EVENT_TIME_ZONE,
    }),
  };
}
