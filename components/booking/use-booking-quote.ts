"use client";

import { useEffect, useState } from "react";
import { getHourlyQuote } from "@/lib/api/bookings";
import type { BookingValues } from "@/lib/validations/booking";
import type { BookingQuote } from "@/types/bookings";

type Loaded =
  | { key: string; ok: true; quote: BookingQuote }
  | { key: string; ok: false; message: string };

export type QuoteState =
  | { status: "loading" }
  | { status: "ready"; quote: BookingQuote }
  | { status: "error"; message: string };

// The server's price (POST /v1/bookings/quote) for the saved picks, asked
// again whenever they or the coupon change. `retry` asks again after an error.
export function useBookingQuote(
  aircraftId: number,
  values: BookingValues | undefined,
  coupon?: string,
): { state: QuoteState; retry: () => void } {
  const [attempt, setAttempt] = useState(0);
  const [loaded, setLoaded] = useState<Loaded | null>(null);
  // The values are re-parsed from storage every render, so key on their text.
  const key = values
    ? `${aircraftId}|${JSON.stringify(values)}|${coupon ?? ""}|${attempt}`
    : null;

  useEffect(() => {
    if (!key || !values) return;
    let cancelled = false;

    getHourlyQuote({
      aircraftId,
      date: values.date,
      time: values.time,
      hours: values.hours,
      withPilot: values.pilot === "with_pilot",
      addOns: values.addOns,
      coupon,
    }).then((result) => {
      if (cancelled) return;
      setLoaded(
        result.ok
          ? { key, ok: true, quote: result.data }
          : { key, ok: false, message: result.message },
      );
    });

    return () => {
      cancelled = true;
    };
    // `values` is re-parsed every render; `key` covers it.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  const current = loaded?.key === key ? loaded : null;
  const state: QuoteState = !current
    ? { status: "loading" }
    : current.ok
      ? { status: "ready", quote: current.quote }
      : { status: "error", message: current.message };

  return { state, retry: () => setAttempt((count) => count + 1) };
}
