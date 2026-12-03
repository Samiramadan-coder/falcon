"use server";

import { api } from "./client";
import { runAction, type ActionResult } from "./errors";
import type {
  Booking,
  BookingQuote,
  BookingQuoteResponse,
  BookingResponse,
  CouponCheck,
  CouponCheckResponse,
} from "@/types/bookings";

export type HourlyQuoteInput = {
  aircraftId: number;
  // Y-m-d, UAE date.
  date: string;
  // "HH:mm", from the availability slots.
  time: string;
  hours: number;
  withPilot: boolean;
  addOns: number[];
  coupon?: string;
};

// The server's price for an hourly aircraft booking (POST /v1/bookings/quote,
// members only). The review step shows this rather than the browser's sum.
export async function getHourlyQuote(
  input: HourlyQuoteInput,
): Promise<ActionResult<BookingQuote>> {
  return runAction(async () => {
    const { data } = await api.post<BookingQuoteResponse>(
      "/v1/bookings/quote",
      {
        type: "hourly",
        aircraft_id: input.aircraftId,
        date: input.date,
        time: input.time,
        hours: input.hours,
        with_pilot: input.withPilot,
        add_ons: input.addOns,
        ...(input.coupon ? { coupon: input.coupon } : {}),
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
// the flight it was for.
export type PaymentMethod =
  "pay_on_arrival" | "wallet" | "card" | "gift_credit";

export type CreateBookingInput = {
  holdId: number;
  addOns: number[];
  notes: string;
  passengers: BookingPassengerInput[];
  waiverAccepted: boolean;
  paymentMethod: PaymentMethod;
  // With paymentMethod gift_credit: the booking credit to spend.
  giftCreditId?: number;
  // A code checked with validateCoupon. Not in the documented body yet.
  // TODO(EFA-33): confirm POST /v1/bookings takes it.
  coupon?: string;
};

// Turns a slot hold into a booking (POST /v1/bookings, members only).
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
      ...(input.paymentMethod === "gift_credit" && input.giftCreditId
        ? { gift_credit_id: input.giftCreditId }
        : {}),
      // The API refuses a coupon with a gift credit.
      ...(input.coupon && input.paymentMethod !== "gift_credit"
        ? { coupon: input.coupon }
        : {}),
    });
    return data.booking;
  });
}

// Checks a coupon code for a product and amount (minor units) before it is
// applied (POST /v1/coupons/validate, public).
export async function validateCoupon(input: {
  code: string;
  product: "hourly";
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
