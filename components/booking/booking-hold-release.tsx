"use client";

import { useEffect } from "react";
import { releaseBookingHold } from "@/lib/booking-draft";

// Pending releases by booking flow, so a remount right away (React Strict Mode's
// mount, unmount, mount) cancels the release instead of losing the hold.
const pending = new Map<string, ReturnType<typeof setTimeout>>();

// Mounted by the booking layouts (/booking/[slug] and
// /trial-flights/[slug]/book), so it stays up across the three steps and
// unmounts only when the user leaves the flow: then the slot they
// held is given back (DELETE /v1/slot-holds/{id}). Closing the tab or a full
// reload skips this; the hold then runs out on its own.
export default function BookingHoldRelease({
  basePath,
}: {
  // The flow's base path, which keys its saved draft (lib/booking-draft.ts).
  basePath: string;
}) {
  useEffect(() => {
    clearTimeout(pending.get(basePath));
    pending.delete(basePath);

    return () => {
      pending.set(
        basePath,
        setTimeout(() => {
          pending.delete(basePath);
          releaseBookingHold(basePath);
        }, 0),
      );
    };
  }, [basePath]);

  return null;
}
