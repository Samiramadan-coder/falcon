import type { ClubEvent } from "@/types/events";

// "ended" once the event is over, whatever the spots; "soldOut" when an
// upcoming event has no spots left. Each maps to `Pages.Events.status.<status>`.
export type EventStatus = "open" | "soldOut" | "ended";

export function getEventStatus(
  event: Pick<ClubEvent, "ends_at" | "spots_left">,
  now = Date.now(),
): EventStatus {
  if (new Date(event.ends_at).getTime() <= now) return "ended";
  if (event.spots_left <= 0) return "soldOut";
  return "open";
}
