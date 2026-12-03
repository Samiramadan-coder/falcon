"use client";

import { useEffect, useState } from "react";
import { listBookingCredits } from "@/lib/api/gift";
import type { BookingCredit } from "@/types/gift";

// The member's booking credits, loaded once. Empty while loading or if the
// request fails: the credit simply isn't offered, and the other methods work.
export function useBookingCredits() {
  const [credits, setCredits] = useState<BookingCredit[]>([]);

  useEffect(() => {
    let cancelled = false;
    listBookingCredits().then((result) => {
      if (!cancelled && result.ok) setCredits(result.data);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  return credits;
}
