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

// The aircraft of an hourly booking, or the route of a trial flight.
export type BookedAircraft = { id: number; slug: string; name: Translated };
export type BookedTrialRoute = { id: number; slug: string; name: Translated };

// POST /v1/bookings/quote: the server's price for a booking.
export type BookingQuote = {
  type: "hourly" | "trial" | (string & {});
  // Null for a trial flight.
  aircraft: BookedAircraft | null;
  // Null for an hourly booking.
  trial_route: BookedTrialRoute | null;
  // ISO 8601 with the +04:00 offset.
  starts_at: string;
  ends_at: string;
  // Null for a trial flight.
  hours: number | null;
  with_pilot: boolean | null;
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
  type: "aircraft" | "trial_route" | (string & {});
  active: boolean;
  aircraft: BookedAircraft | null;
  trial_route: BookedTrialRoute | null;
  date: string;
  time: string;
  starts_at: string;
  ends_at: string;
  // Null for a trial flight.
  hours: number | null;
  with_pilot: boolean | null;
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
  // e.g. "EFA-FL-00008" (hourly) or "EFA-TR-00001" (trial).
  reference: string;
  type: "hourly" | "trial" | (string & {});
  status: "confirmed" | (string & {});
  // Null for a trial flight.
  aircraft: BookedAircraft | null;
  // Null for an hourly booking.
  trial_route: BookedTrialRoute | null;
  date: string;
  time: string;
  starts_at: string;
  ends_at: string;
  // Null for a trial flight.
  hours: number | null;
  with_pilot: boolean | null;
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
    // The text to draw as a QR code; null once the booking is over.
    qr: string | null;
    // ISO 8601 with the +04:00 offset: the start less
    // booking.check_in_minutes_before.
    arrive_by: string;
    checked_in_at: string | null;
    // The route's or aircraft's meeting point, else the airfield address.
    meeting_point?: Translated | null;
    gate?: string | null;
  };
  notes: string | null;
  channel: string;
  cancelled_at: string | null;
  cancel_reason: string | null;
  completed_at: string | null;
  // True once staff mark the flight completed, until it is reviewed.
  can_review: boolean;
  review: BookingReview | null;
  created_at: string;
};

// The customer's rating of a completed flight, about the aircraft (hourly)
// or the trial route. Pending until staff publish it.
export type BookingReview = {
  id: number;
  // 1–5.
  rating: number;
  comment: string | null;
  author: string;
  subject: {
    type: "aircraft" | "trial_route" | (string & {});
    id: number;
    slug: string;
    name: Translated;
  };
  status: "pending" | "published" | "hidden" | (string & {});
  created_at: string;
};

// POST /v1/bookings/{reference}/review.
export type BookingReviewResponse = {
  success: boolean;
  message: string;
  data: { review: BookingReview };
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
