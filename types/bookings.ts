import type { Translated } from "@/types/fleet";

// One priced line, e.g. the flight, the pilot or an add-on. Amounts are in
// minor units (fils).
export type QuoteLine = {
  // "flight", "pilot", "add_on:{id}"…
  key: string;
  label: Translated;
  quantity: number;
  unit_price: number;
  amount: number;
};

// POST /v1/bookings/quote: the server's price for a booking.
export type BookingQuote = {
  type: "hourly" | (string & {});
  aircraft: { id: number; slug: string; name: Translated } | null;
  // Always null for hourly bookings.
  trial_route: unknown;
  // ISO 8601 with the +04:00 offset.
  starts_at: string;
  ends_at: string;
  hours: number;
  with_pilot: boolean;
  seats: number;
  price: {
    lines: QuoteLine[];
    discount: number;
    subtotal: number;
    vat: number;
    total: number;
    currency: string;
    vat_rate_percent: number;
    prices_include_vat: boolean;
    // Null when no coupon was sent; its shape when applied isn't known yet.
    coupon: unknown;
    points: {
      requested: number;
      applied: number;
      reason: string | null;
    };
  };
};

export type BookingQuoteResponse = {
  success: boolean;
  message: string;
  data: { quote: BookingQuote };
};

// POST /v1/slot-holds: a slot kept for the user while they pay. Its price
// leaves out add-ons and coupons; the quote has the full price.
export type SlotHold = {
  id: number;
  type: "aircraft" | (string & {});
  active: boolean;
  aircraft: { id: number; slug: string; name: Translated } | null;
  trial_route: unknown;
  date: string;
  time: string;
  starts_at: string;
  ends_at: string;
  hours: number;
  with_pilot: boolean;
  seats: number | null;
  price: { subtotal: number; vat: number; total: number; currency: string };
  // ISO 8601 (UTC).
  expires_at: string;
  seconds_left: number;
};

export type SlotHoldResponse = {
  success: boolean;
  message: string;
  data: { hold: SlotHold };
};

// POST /v1/bookings: the booking made from a hold.
export type Booking = {
  // e.g. "EFA-FL-00008".
  reference: string;
  type: "hourly" | (string & {});
  status: "confirmed" | (string & {});
  aircraft: { id: number; slug: string; name: Translated } | null;
  trial_route: unknown;
  date: string;
  time: string;
  starts_at: string;
  ends_at: string;
  hours: number;
  with_pilot: boolean;
  seats: number;
  contact: { name: string; phone: string; email: string };
  passengers: {
    name: string;
    id_number: string;
    date_of_birth: string | null;
    weight_kg: number | null;
    waiver_accepted_at: string | null;
  }[];
  add_ons: { id: number; name: Translated; price: number }[];
  price: Omit<BookingQuote["price"], "coupon" | "points">;
  payment: {
    method: string;
    status: "unpaid" | (string & {});
    reference: string | null;
    paid_at: string | null;
  };
  boarding_pass: {
    qr: string;
    // ISO 8601 with the +04:00 offset.
    arrive_by: string;
    checked_in_at: string | null;
  };
  notes: string | null;
  channel: string;
  cancelled_at: string | null;
  cancel_reason: string | null;
  completed_at: string | null;
  can_review: boolean;
  review: unknown;
  created_at: string;
};

export type BookingResponse = {
  success: boolean;
  message: string;
  data: { booking: Booking };
};

// POST /v1/coupons/validate. Public; an unknown code still answers 200 with
// valid: false.
export type CouponCheck = {
  valid: boolean;
  // e.g. "coupon_not_found".
  reason: string | null;
  reason_data: unknown;
  // Null when not valid; its shape when valid isn't known yet.
  coupon: unknown;
  discount: { amount: number; currency: string };
};

export type CouponCheckResponse = {
  success: boolean;
  message: string;
  data: CouponCheck;
};
