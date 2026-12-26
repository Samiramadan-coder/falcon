import type { Booking } from "@/types/bookings";
import type { Money, Translated } from "@/types/fleet";

export type VoucherState =
  | "ready"
  | "booked"
  | "used"
  | "expired"
  // The company is on hold.
  | "not_active"
  | "void"
  | (string & {});

// A route an experience voucher can be flown on.
export type VoucherRoute = {
  id: number;
  slug: string;
  name: Translated;
  duration_minutes: number;
  aircraft_category: string | null;
};

// A code looked up before it is redeemed (GET /v1/vouchers/{code}, public).
export type VoucherLookup = {
  // EFA-B-XXXX-XXXX
  code: string;
  type: "corporate" | "gift";
  state: VoucherState;
  kind: "experience" | "wallet_credit";
  product: { key: string; name: Translated } | null;
  duration_minutes: number | null;
  seats: number | null;
  // Wallet credit vouchers only.
  credit: Money | null;
  company: { name: string } | null;
  // YYYY-MM-DD
  expires_on: string;
  routes: VoucherRoute[] | null;
};

type Envelope<T> = { success: boolean; message: string; data: T };

export type VoucherLookupResponse = Envelope<{ voucher: VoucherLookup }>;

// POST /v1/vouchers/{code}/redeem: a booking for an experience, a wallet
// entry (not read here) for wallet credit.
export type RedeemVoucherResponse = Envelope<{
  booking?: Booking | null;
}>;
