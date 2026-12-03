import type { Money, Translated } from "@/types/fleet";

type Envelope<T> = { success: boolean; message: string; data: T };

type PageMeta = {
  current_page: number;
  per_page: number;
  total: number;
  last_page: number;
};

type Page<T> = Envelope<T[]> & { meta: PageMeta };

// A tax invoice (GET /v1/me/invoices). Issued once, when a booking is paid
// in full, and never changed.
export type Invoice = {
  // EFA-INV-YYYY-NNNN, a sequence per UAE year.
  number: string;
  issued_at: string;
  invoiced_for: { type: "booking" | (string & {}); reference: string };
  customer: { name: string; email: string; phone: string | null };
  seller: { name: Translated; trn: string | null; address: string | null };
  lines: {
    key: string;
    label: Translated;
    quantity: number;
    // Fils, like every amount below.
    unit_price: number;
    amount: number;
  }[];
  discount: Money;
  // Before VAT.
  subtotal: Money;
  vat: Money;
  total: Money;
  vat_rate_percent: number;
  prices_include_vat: boolean;
  coupon_code: string | null;
  payment: { method: string; number: string };
  pdf_url: string;
};

export type InvoicesResponse = Page<Invoice>;

export type RefundStatus =
  | "pending"
  | "completed"
  | "rejected"
  // Approved to the card: refunded on the terminal, or sent to the card
  // gateway and waiting for its confirmation.
  | "card_refund_pending";

// A refund of a booking's payment (GET /v1/me/refunds).
export type Refund = {
  id: number;
  status: RefundStatus | (string & {});
  amount: Money;
  fee: Money;
  // cash, card, wallet.
  destination: string;
  // free_window, late, staff.
  rule: string;
  requested_by: "customer" | "staff" | (string & {});
  reason: string | null;
  decision_reason: string | null;
  booking: { reference: string; type: string; starts_at: string };
  payment_number: string;
  decided_at: string | null;
  created_at: string;
};

export type RefundsResponse = Page<Refund>;

export type PointsEntryType =
  | "earn"
  | "redeem"
  | "expire"
  // A refund took earned points back.
  | "reverse"
  | "adjust"
  // Redeemed points given back on cancel.
  | "return";

// One movement of the points balance.
export type PointsEntry = {
  id: number;
  type: PointsEntryType | (string & {});
  // + credit / − debit.
  amount: number;
  balance_after: number;
  // Credits only: points still in the balance (first in, first out) and
  // when they expire.
  remaining: number | null;
  expires_at: string | null;
  reason: string;
  // A booking reference.
  reference: string | null;
  created_at: string;
};

type PointsTier = { key: string; name: Translated; min_points: number };

// GET /v1/me/points.
export type Points = {
  balance: number;
  // What the balance is worth (balance ÷ points_per_aed).
  value: Money;
  // The next expiry date and the points expiring that day.
  expiring_soon: { points: number; date: string } | null;
  tier: PointsTier | null;
  // Earned in the last 12 months, less refunds.
  tier_points: number;
  next_tier: PointsTier | null;
  points_to_next_tier: number | null;
  progress_percent: number | null;
  rules: {
    earn_per_aed: number;
    points_per_aed: number;
    min_redeem_points: number;
    // 0 = never.
    expiry_months: number;
  };
};

export type PointsResponse = Envelope<{
  points: Points;
  latest_entries: PointsEntry[];
}>;

export type PointsEntriesResponse = Page<PointsEntry>;
