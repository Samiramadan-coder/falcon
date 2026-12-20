import { useRef } from "react";

// The Idempotency-Key of a payment or an order. `get` keeps giving the same
// key, so a retry can't go through twice; `reset` starts a new one once the
// form changes, so it isn't refused as a reused key.
export function useIdempotencyKey() {
  const key = useRef("");

  return {
    get: () => (key.current ||= crypto.randomUUID()),
    reset: () => {
      key.current = "";
    },
  };
}
