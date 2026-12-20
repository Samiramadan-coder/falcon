import type { Money } from "@/types/fleet";

type Envelope<T> = { success: boolean; message: string; data: T };

type PageMeta = {
  current_page: number;
  per_page: number;
  total: number;
  last_page: number;
};

// GET /v1/me/wallet: the signed-in member's wallet.
export type Wallet = {
  balance: Money;
  top_up: {
    min: Money;
    max: Money;
    presets: Money[];
    // ["card"] while card payments are on for the channel; empty while
    // staff record top-ups at the desk.
    methods: string[];
  };
};

export const walletEntryTypes = [
  "top_up",
  "payment",
  "refund",
  "adjustment",
  "gift",
] as const;
export type WalletEntryType = (typeof walletEntryTypes)[number];

// One movement of the wallet balance.
export type WalletEntry = {
  id: number;
  type: WalletEntryType | (string & {});
  // Fils: + credit / − debit.
  amount: Money;
  balance_after: Money;
  reason: string | null;
  // A booking reference or a payment number.
  reference: string | null;
  payment_number: string | null;
  created_at: string;
};

export type WalletResponse = Envelope<{
  wallet: Wallet;
  // The 5 newest movements.
  latest_entries: WalletEntry[];
}>;

export type WalletEntriesResponse = Envelope<WalletEntry[]> & {
  meta: PageMeta;
};

// Filters of GET /v1/me/wallet/entries, as on the /wallet URL.
export type WalletEntriesFilter = {
  type?: WalletEntryType;
  // YYYY-MM-DD.
  from?: string;
  to?: string;
};

export type CheckoutStatus =
  | "pending"
  | "paid"
  | "failed"
  | "expired"
  | "cancelled";

// A card checkout at the gateway (POST /v1/me/wallet/top-up,
// GET /v1/me/checkouts/{id}).
export type Checkout = {
  id: string;
  purpose:
    | "booking"
    | "wallet_top_up"
    | "gift_voucher"
    | "event_registration"
    | (string & {});
  status: CheckoutStatus | (string & {});
  amount: Money;
  // The payment page to open.
  url: string;
  expires_at: string;
  paid_at: string | null;
  card: { brand: string; last4: string } | null;
  failure: { code: string; message: string } | null;
  // What it pays for, e.g. { type: "event_registration", reference }.
  paid_for: { type: string; reference: string } | null;
  payment_number: string | null;
  created_at: string;
};

export type CheckoutResponse = Envelope<{ checkout: Checkout }>;
