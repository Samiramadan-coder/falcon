import type { Aircraft, Money, Translated } from "@/types/fleet";
import type { Checkout } from "@/types/wallet";

export type GiftKind = "value" | "experience";

// pending: bought by card, waiting for the gateway (not emailed yet).
export type GiftStatus =
  "pending" | "scheduled" | "active" | "redeemed" | "expired" | "void";

// Bought by me ("sent") or redeemed by / emailed to me ("received").
export type GiftDirection = "sent" | "received";

export type GiftPaymentMethod = "wallet" | "online";

type GiftRoute = { id: number; slug: string; name: Translated };
type GiftAircraft = Pick<Aircraft, "id" | "slug" | "name">;

// What an experience voucher (or the booking credit it turns into) buys: a
// trial route and seats, or an aircraft for some hours with a Falcons pilot.
export type GiftExperience = {
  product: "trial" | "hourly";
  trial_route: GiftRoute | null;
  seats: number | null;
  aircraft: GiftAircraft | null;
  hours: number | null;
  with_pilot: boolean | null;
};

export type GiftPriceLine = {
  key: string;
  label: Translated;
  quantity: number;
  unit_price: Money;
  amount: Money;
};

export type GiftPrice = {
  lines: GiftPriceLine[];
  subtotal: Money;
  vat: Money;
  total: Money;
  vat_rate_percent: number;
  prices_include_vat: boolean;
};

export type BookingCreditStatus = "available" | "used" | "expired";

// What redeeming an experience voucher gives: one booking of exactly this
// product, paid with payment_method gift_credit on POST /v1/bookings.
export type BookingCredit = Omit<GiftExperience, "product"> & {
  id: number;
  status: BookingCreditStatus;
  product: GiftExperience["product"];
  // YYYY-MM-DD.
  expires_on: string;
  voucher_code: string;
  booking_reference: string | null;
  used_at: string | null;
};

// A gift voucher from POST /v1/gifts, POST /v1/gifts/redeem and
// GET /v1/me/gifts.
export type Gift = {
  id: number;
  // EFA-GV-XXXXXX; null unless you bought or redeemed it.
  code: string | null;
  kind: GiftKind;
  status: GiftStatus;
  direction: GiftDirection;
  // Value vouchers only.
  value: Money | null;
  // Experience vouchers only.
  experience: GiftExperience | null;
  // Only the buyer sees it.
  price?: GiftPrice;
  sender_name: string;
  recipient: { name: string; email: string; phone?: string | null };
  message: string | null;
  // YYYY-MM-DD: when the voucher is emailed.
  send_on: string;
  sent_at: string | null;
  // YYYY-MM-DD.
  expires_on: string;
  redeemed_at: string | null;
  booking_credit?: BookingCredit | null;
  payment_method?: GiftPaymentMethod | null;
  created_at: string;
};

// A trial route as the gift builder offers it, built on the server from
// GET /v1/trial-routes. The cover is the API's first image, if it has one.
export type GiftRouteOption = {
  id: number;
  slug: string;
  name: Translated;
  durationMinutes: number;
  seatPrice: Money;
  // Seats on the aircraft: the most one voucher can hold.
  seats: number;
  cover: string | null;
};

// An aircraft an hourly voucher can be for, built on the server from
// GET /v1/aircraft: only those flown with a Falcons pilot. An hour costs the
// aircraft's hourly price plus the pilot's fee.
export type GiftAircraftOption = {
  id: number;
  slug: string;
  name: Translated;
  hourlyPrice: Money;
  pilotFeePerHour: Money;
  minHours: number;
  maxHours: number;
  cover: string | null;
};

type Envelope<T> = { success: boolean; message: string; data: T };

type PageMeta = {
  current_page: number;
  per_page: number;
  total: number;
  last_page: number;
};

// checkout: the card payment page to open (payment_method online), else null.
export type GiftResponse = Envelope<{
  gift: Gift & { checkout?: Checkout | null };
  checkout?: Checkout | null;
}>;

export type RedeemGiftResponse = Envelope<{
  gift: Gift;
  // The wallet ledger entry for a value voucher; shape not used yet.
  wallet_entry: unknown;
  booking_credit: BookingCredit | null;
}>;

export type MyGiftsResponse = Envelope<Gift[]> & { meta: PageMeta };

export type BookingCreditsResponse = Envelope<BookingCredit[]> & {
  meta: PageMeta;
};
