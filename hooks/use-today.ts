"use client";

import { useSyncExternalStore } from "react";
import { todayIso } from "@/lib/validations/gift";

const subscribe = () => () => {};

// Today's date as YYYY-MM-DD, read in the browser only. The prerender gets an
// empty string, because with cacheComponents a client component may not call
// `new Date()` while it is being prerendered.
export function useToday() {
  return useSyncExternalStore(subscribe, todayIso, () => "");
}
