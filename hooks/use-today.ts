"use client";

import { useSyncExternalStore } from "react";
import { todayIso } from "@/lib/validations/gift";

const subscribe = () => () => {};

// Today's date as YYYY-MM-DD, read in the browser only: on the browser's
// clock, or in `timeZone` when given (e.g. the club's). The prerender gets an
// empty string, because with cacheComponents a client component may not call
// `new Date()` while it is being prerendered.
export function useToday(timeZone?: string) {
  return useSyncExternalStore(
    subscribe,
    () =>
      timeZone
        ? new Intl.DateTimeFormat("en-CA", { timeZone }).format(new Date())
        : todayIso(),
    () => "",
  );
}
