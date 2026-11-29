"use client";

import { useEffect } from "react";
import { releaseBookingHold } from "@/lib/booking-draft";

// Pending releases by aircraft, so a remount right away (React Strict Mode's
// mount, unmount, mount) cancels the release instead of losing the hold.
const pending = new Map<string, ReturnType<typeof setTimeout>>();

// Mounted by the booking layout, so it stays up across the three steps and
// unmounts only when the user leaves /booking/[slug]: then the slot they
// held is given back (DELETE /v1/slot-holds/{id}). Closing the tab or a full
// reload skips this; the hold then runs out on its own.
export default function BookingHoldRelease({ slug }: { slug: string }) {
  useEffect(() => {
    clearTimeout(pending.get(slug));
    pending.delete(slug);

    return () => {
      pending.set(
        slug,
        setTimeout(() => {
          pending.delete(slug);
          releaseBookingHold(slug);
        }, 0),
      );
    };
  }, [slug]);

  return null;
}
