"use client";

import { useEffect, useState } from "react";
import { getBookingQuote } from "@/lib/api/bookings";
import type { BookingValues } from "@/lib/validations/booking";
import type { BookingQuote } from "@/types/bookings";
import type { BookingAircraft } from "./booking-form";
import { quoteInputFor } from "./booking-request";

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
  aircraft: BookingAircraft,
  values: BookingValues | undefined,
  coupon?: string,
  points?: number,
): { state: QuoteState; retry: () => void } {
  const [attempt, setAttempt] = useState(0);
  const [loaded, setLoaded] = useState<Loaded | null>(null);
  const input = values ? quoteInputFor(aircraft, values, coupon, points) : null;
  // The values are re-parsed from storage every render, so key on the text
  // of what is sent.
  const key = input ? `${JSON.stringify(input)}|${attempt}` : null;

  useEffect(() => {
    if (!key || !input) return;
    let cancelled = false;

    getBookingQuote(input).then((result) => {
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
    // `input` is rebuilt every render; `key` covers it.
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
