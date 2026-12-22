"use server";

import { refresh } from "next/cache";
import { api } from "./client";
import { siteUrl } from "./site-url";
import { runAction, type ActionResult } from "./errors";
import type { Checkout, CheckoutResponse } from "@/types/wallet";
import type {
  Booking,
  BookingQuote,
  BookingQuoteResponse,
  BookingResponse,
  BookingReview,
  BookingReviewResponse,
  CancelBookingResponse,
  CancellationPreview,
  CancellationPreviewResponse,
  CouponCheck,
  CouponCheckResponse,
} from "@/types/bookings";

// What is being priced: an aircraft by the hour, or seats on a trial route.
export type QuoteInput = {
  // Y-m-d, UAE date.
  date: string;
  // "HH:mm", a slot start or a departure.
  time: string;
  coupon?: string;
  // Falcon Points to redeem; the quote reports how many apply.
  points?: number;
} & (
  | {
      type: "hourly";
      aircraftId: number;
      hours: number;
      withPilot: boolean;
      addOns: number[];
    }
  | { type: "trial"; trialRouteId: number; seats: number }
);

// The server's price for a booking (POST /v1/bookings/quote). The review
// and payment steps show this rather than the browser's sum, and the
// booking stores the same calculation.
export async function getBookingQuote(
  input: QuoteInput,
): Promise<ActionResult<BookingQuote>> {
  return runAction(async () => {
    const { data } = await api.post<BookingQuoteResponse>(
      "/v1/bookings/quote",
      {
        date: input.date,
        time: input.time,
        ...(input.type === "hourly"
          ? {
              type: "hourly",
              aircraft_id: input.aircraftId,
              hours: input.hours,
              with_pilot: input.withPilot,
              add_ons: input.addOns,
            }
          : {
              type: "trial",
              trial_route_id: input.trialRouteId,
              seats: input.seats,
            }),
        ...(input.coupon ? { coupon: input.coupon } : {}),
        ...(input.points ? { points: input.points } : {}),
      },
    );
    return data.quote;
  });
}

export type BookingPassengerInput = {
  name: string;
  idNumber: string;
  // Y-m-d.
  dateOfBirth: string;
  // Optional; the API takes null.
  weightKg: number | null;
};

// gift_credit spends a redeemed experience voucher (giftCreditId) on exactly
// the flight it was for. online is a card at the gateway (spec 020).
export type PaymentMethod =
  "pay_on_arrival" | "wallet" | "online" | "gift_credit";

// Where the card gateway sends the customer back (?checkout={id} is added).
// The reference isn't known before booking, so the list forwards to the
// booking the checkout paid for.
const BOOKINGS_PATH = "/my-bookings";

export type CreateBookingInput = {
  holdId: number;
  addOns: number[];
  notes: string;
  passengers: BookingPassengerInput[];
  waiverAccepted: boolean;
  paymentMethod: PaymentMethod;
  // With paymentMethod gift_credit: the booking credit to spend.
  giftCreditId?: number;
  // A code checked with validateCoupon; the booking refuses one that
  // doesn't apply.
  coupon?: string;
  // Falcon Points to redeem, as the quote applied them; the booking refuses
  // more than it would apply.
  points?: number;
};

// Turns a slot hold into a booking (POST /v1/bookings, members only). With
// online the booking comes back pending_payment with booking.checkout, the
// gateway's page to open; it is confirmed once the checkout is paid.
export async function createBooking(
  input: CreateBookingInput,
): Promise<ActionResult<Booking>> {
  return runAction(async () => {
    const { data } = await api.post<BookingResponse>("/v1/bookings", {
      hold_id: input.holdId,
      add_ons: input.addOns,
      notes: input.notes,
      passengers: input.passengers.map((passenger) => ({
        name: passenger.name,
        id_number: passenger.idNumber,
        date_of_birth: passenger.dateOfBirth,
        weight_kg: passenger.weightKg,
      })),
      waiver_accepted: input.waiverAccepted,
      payment_method: input.paymentMethod,
      ...(input.paymentMethod === "online"
        ? { return_url: await siteUrl(BOOKINGS_PATH) }
        : {}),
      ...(input.paymentMethod === "gift_credit" && input.giftCreditId
        ? { gift_credit_id: input.giftCreditId }
        : {}),
      // The API refuses a coupon with a gift credit.
      ...(input.coupon && input.paymentMethod !== "gift_credit"
        ? { coupon: input.coupon }
        : {}),
      ...(input.points && input.paymentMethod !== "gift_credit"
        ? { points: input.points }
        : {}),
    });
    return data.booking;
  });
}

// A new card checkout for a booking still pending_payment by card, e.g. after
// a declined card or a closed page (POST /v1/me/bookings/{reference}/checkout).
// The previous open one is cancelled; at most 5 per booking
// (checkout_limit_reached). The gateway sends the customer back to the
// booking's page.
export async function payBooking(
  reference: string,
): Promise<ActionResult<Checkout>> {
  return runAction(async () => {
    const { data } = await api.post<CheckoutResponse>(
      `/v1/me/bookings/${encodeURIComponent(reference)}/checkout`,
      {
        return_url: await siteUrl(
          `${BOOKINGS_PATH}/${encodeURIComponent(reference)}`,
        ),
      },
    );
    return data.checkout;
  });
}

// Checks a coupon code for a product and amount (minor units) before it is
// applied (POST /v1/coupons/validate, public).
export async function validateCoupon(input: {
  code: string;
  product: "hourly" | "trial";
  amount: number;
}): Promise<ActionResult<CouponCheck>> {
  return runAction(async () => {
    const { data } = await api.post<CouponCheckResponse>(
      "/v1/coupons/validate",
      input,
      { auth: false },
    );
    return data;
  });
}

// Rates a completed flight, once per booking (POST /v1/bookings/{reference}/
// review). Someone else's booking 404s; the API also answers 422
// booking_not_completed and 409 review_exists, with a translated message.
export async function reviewBooking(
  reference: string,
  input: { rating: number; comment: string },
): Promise<ActionResult<BookingReview>> {
  return runAction(async () => {
    const comment = input.comment.trim();
    const { data } = await api.post<BookingReviewResponse>(
      `/v1/bookings/${encodeURIComponent(reference)}/review`,
      { rating: input.rating, ...(comment ? { comment } : {}) },
    );
    refresh();
    return data.review;
  });
}

// What cancelling now would refund, and where to (GET /v1/me/bookings/
// {reference}/cancel-preview). 422 booking_already_started or
// booking_status_invalid once it can no longer be cancelled.
export async function getCancellationPreview(
  reference: string,
): Promise<ActionResult<CancellationPreview>> {
  return runAction(async () => {
    const { data } = await api.get<CancellationPreviewResponse>(
      `/v1/me/bookings/${encodeURIComponent(reference)}/cancel-preview`,
      { cache: "no-store" },
    );
    return data.cancellation;
  });
}

// Cancels a confirmed (or pending payment) booking before it starts, with
// the refund the preview showed (POST /v1/me/bookings/{reference}/cancel).
// A second cancel is refused, so there is only ever one refund.
export async function cancelBooking(
  reference: string,
  reason: string,
): Promise<ActionResult<CancellationPreview>> {
  return runAction(async () => {
    const trimmed = reason.trim();
    const { data } = await api.post<CancelBookingResponse>(
      `/v1/me/bookings/${encodeURIComponent(reference)}/cancel`,
      trimmed ? { reason: trimmed } : {},
    );
    // The booking page shows the cancelled status from the same response.
    refresh();
    return data.cancellation;
  });
}

export type WeatherChoiceInput =
  | { choice: "reschedule"; date: string; time: string }
  | { choice: "wallet" | "refund" };

// What the customer wants after a weather cancellation, before the deadline
// (POST /v1/me/bookings/{reference}/weather-choice): another slot of the
// same aircraft or route (once per booking, no fee), everything back to the
// wallet at once, or a refund the way it was paid.
export async function chooseAfterWeather(
  reference: string,
  input: WeatherChoiceInput,
): Promise<ActionResult<Booking>> {
  return runAction(async () => {
    const { data } = await api.post<BookingResponse>(
      `/v1/me/bookings/${encodeURIComponent(reference)}/weather-choice`,
      input.choice === "reschedule"
        ? { choice: "reschedule", date: input.date, time: input.time }
        : { choice: input.choice },
    );
    refresh();
    return data.booking;
  });
}
