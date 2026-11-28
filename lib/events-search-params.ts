import { createLoader, parseAsStringLiteral } from "nuqs/server";
import type { EventType, EventWhen } from "@/types/events";

// The date tabs; each maps to `Pages.Events.tabs.<when>`. "all" has no API
// value: the page leaves `when` out of the query instead.
export const eventWhens = ["upcoming", "past", "all"] as const satisfies readonly (
  | EventWhen
  | "all"
)[];

// The price chips besides "All"; each maps to `Pages.Events.filters.<type>`.
export const eventTypes = ["free", "paid"] as const satisfies readonly EventType[];

// ?when=past&type=free. No `when` means upcoming; no `type`, or an unknown
// value, means free and paid. Shared by the events page (server) and
// EventsBrowser.
export const eventsSearchParams = {
  when: parseAsStringLiteral(eventWhens).withDefault("upcoming"),
  type: parseAsStringLiteral(eventTypes),
};

export const loadEventsSearchParams = createLoader(eventsSearchParams);
