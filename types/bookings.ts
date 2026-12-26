import type { Money, Translated } from "@/types/fleet";
import type { Checkout } from "@/types/wallet";
import type { Refund } from "@/types/account";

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
    // What was asked, what applies (after the coupon, before VAT, never
    // more than the price) and its value in fils; reason when it doesn't:
    // points_guest, points_below_minimum, points_insufficient.
    points: {
      requested: number;
      applied: number;
      value?: number;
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
  status: "confirmed" | "pending_payment" | (string & {});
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
    // Under booking.guardian_under_age on the flight date (EFA-212): a
    // parent or guardian signs the waiver. Optional: older bookings and
    // responses from before EFA-212 don't carry it.
    needs_guardian?: boolean;
  }[];
  add_ons: { id: number; name: Translated; price: number }[];
  price: Omit<BookingQuote["price"], "coupon" | "points"> & {
    // Falcon Points redeemed on it and their value (fils), part of discount.
    points?: { redeemed: number; value: number } | null;
  };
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
  // A card booking's checkout (status pending_payment until it is paid);
  // null or missing otherwise.
  checkout?: Checkout | null;
  // The tax invoice number once paid in full (spec 014), else null.
  invoice: string | null;
  // Falcon Points it earns, or has earned once paid; 0 when none.
  points_earned: number;
  notes: string | null;
  channel: string;
  cancelled_at: string | null;
  cancel_reason: string | null;
  // The refund of a cancelled, paid booking: to the wallet at once, to the
  // card through the gateway, or a request for staff.
  refund: Refund | null;
  completed_at: string | null;
  // True once staff mark the flight completed, until it is reviewed.
  can_review: boolean;
  review: BookingReview | null;
  // Missing on bookings from before EFA-39.
  weather?: BookingWeather | null;
  created_at: string;
};

// The last weather check before the flight, and what the customer picks
// once it is cancelled for weather.
export type BookingWeather = {
  latest_check: {
    window_hours: number;
    status: string;
    reasons: string[];
    decision: string | null;
    checked_at: string;
  } | null;
  cancelled_for_weather: boolean;
  // Null unless the booking was cancelled for weather.
  choice: WeatherChoiceState | null;
};

export type WeatherOption = "reschedule" | "wallet" | "refund";

export type WeatherChoiceState = {
  // True until a choice is made or the deadline passes.
  open: boolean;
  // reschedule drops out once it has been used on this booking.
  options: WeatherOption[];
  // ISO 8601: the cancellation plus weather.choice_hours.
  deadline: string;
  // Applied by the scheduler when nothing is chosen by the deadline.
  default: WeatherOption;
  chosen: WeatherOption | null;
  chosen_by: "customer" | "default" | (string & {}) | null;
  chosen_at: string | null;
  rescheduled_at: string | null;
};

export type VoucherOutcome = "returned" | "forfeited";

// GET /v1/me/bookings/{reference}/cancel-preview: what cancelling now does.
// The cancel itself gives exactly this.
export type CancellationPreview = {
  reference: string;
  // free_window: everything paid comes back; late: refund_percent of it.
  rule: "free_window" | "late" | (string & {});
  // ISO 8601: the last moment of the free window.
  free_until: string | null;
  refund_percent: number;
  paid: Money;
  fee: Money;
  refund: Money;
  // How it was paid; none when nothing comes back.
  destination:
    | "wallet"
    | "card"
    | "cash"
    | "bank_transfer"
    | "none"
    | (string & {});
  // completed for the wallet, pending for staff, null when nothing comes back.
  refund_status: string | null;
  // Only for a booking paid with a company voucher: whether the code can be
  // used again (returned) or is spent (forfeited). ASSUMED from EFA-314, which
  // is not live yet: the API may send the outcome alone or with its message.
  voucher_outcome?:
    | VoucherOutcome
    | { outcome: VoucherOutcome; message?: Translated | string | null }
    | null;
};

export type CancellationPreviewResponse = {
  success: boolean;
  message: string;
  data: { cancellation: CancellationPreview };
};

// POST /v1/me/bookings/{reference}/cancel.
export type CancelBookingResponse = {
  success: boolean;
  message: string;
  data: { booking: Booking; cancellation: CancellationPreview };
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
