import type { Money } from "@/types/fleet";

// GET /v1/me/wallet: the signed-in member's wallet.
export type Wallet = {
  balance: Money;
  top_up: {
    min: Money;
    max: Money;
    presets: Money[];
    // Empty while no top-up method is switched on.
    methods: string[];
  };
};

export type WalletResponse = {
  success: boolean;
  message: string;
  data: {
    wallet: Wallet;
    // Shape unknown until an account has entries.
    latest_entries: unknown[];
  };
};
