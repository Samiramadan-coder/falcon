"use client";

import { useEffect, useState } from "react";
import { priceCorporate } from "@/lib/api/corporate";
import type { CorporateOrderInput, CorporatePrice } from "@/types/corporate";

type Loaded =
  | { key: string; ok: true; price: CorporatePrice }
  | { key: string; ok: false; message: string };

export type PriceState =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "ready"; price: CorporatePrice }
  | { status: "error"; message: string };

const DEBOUNCE_MS = 300;

// The server's price (POST /v1/corporate/price) for the picked lines, asked
// again whenever they change. `input` null (nothing picked, or priced from a
// quote) asks for nothing. `retry` asks again after an error.
export function useCorporatePrice(input: CorporateOrderInput | null): {
  state: PriceState;
  retry: () => void;
} {
  const [attempt, setAttempt] = useState(0);
  const [loaded, setLoaded] = useState<Loaded | null>(null);
  // The draft is re-parsed from storage every render, so key on the text of
  // what is sent.
  const key = input ? `${JSON.stringify(input)}|${attempt}` : null;

  useEffect(() => {
    if (!key || !input) return;
    let cancelled = false;

    const timer = setTimeout(() => {
      priceCorporate(input).then((result) => {
        if (cancelled) return;
        setLoaded(
          result.ok
            ? { key, ok: true, price: result.data }
            : { key, ok: false, message: result.message },
        );
      });
    }, DEBOUNCE_MS);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
    // `input` is rebuilt every render; `key` covers it.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  const current = loaded?.key === key ? loaded : null;
  const state: PriceState = !key
    ? { status: "idle" }
    : !current
      ? { status: "loading" }
      : current.ok
        ? { status: "ready", price: current.price }
        : { status: "error", message: current.message };

  return { state, retry: () => setAttempt((count) => count + 1) };
}
