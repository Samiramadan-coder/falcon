"use client";

import { useEffect, useState } from "react";
import { getWallet } from "@/lib/api/wallet";
import type { Money } from "@/types/fleet";

export type WalletState =
  | { status: "loading" }
  | { status: "error" }
  | { status: "ready"; balance: Money };

// The member's wallet balance (GET /v1/me/wallet), loaded once enabled and
// again on demand (retry, or after a wallet payment fails).
export function useWalletBalance(enabled: boolean) {
  const [state, setState] = useState<WalletState>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!enabled) return;
    let cancelled = false;
    getWallet().then((result) => {
      if (cancelled) return;
      setState(
        result.ok
          ? { status: "ready", balance: result.data.balance }
          : { status: "error" },
      );
    });
    return () => {
      cancelled = true;
    };
  }, [enabled, attempt]);

  const reload = () => {
    setState({ status: "loading" });
    setAttempt((count) => count + 1);
  };
  return { state, reload };
}
