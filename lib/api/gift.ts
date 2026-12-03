"use server";

import { api } from "./client";
import { runAction, type ActionResult } from "./errors";
import type { GiftValues } from "@/lib/validations/gift";
import type {
  BookingCredit,
  BookingCreditsResponse,
  Gift,
  GiftResponse,
  RedeemGiftResponse,
} from "@/types/gift";

// Buys a gift voucher from the wallet (POST /v1/gifts); the only method until
// online payment exists (EFA-112). The same idempotency key on a retry gives
// back the same voucher instead of charging twice.
export async function buyGift(
  values: GiftValues,
  idempotencyKey: string,
): Promise<ActionResult<Gift>> {
  return runAction(async () => {
    const product =
      values.type === "value"
        ? { kind: "value", amount: Math.round(values.amountAed * 100) }
        : {
            kind: "experience",
            product: "trial",
            trial_route_id: values.trialRouteId,
            seats: values.seats,
          };
    const phone = values.recipientPhone.trim();
    const message = values.message.trim();

    const { data } = await api.post<GiftResponse>(
      "/v1/gifts",
      {
        ...product,
        sender_name: values.senderName.trim(),
        recipient_name: values.recipientName.trim(),
        recipient_email: values.recipientEmail.trim(),
        ...(phone ? { recipient_phone: phone } : {}),
        ...(message ? { message } : {}),
        // Left out for "send now": the API defaults to today in the UAE.
        ...(values.deliveryMode === "date"
          ? { send_on: values.deliverOn }
          : {}),
        payment_method: "wallet",
      },
      { headers: { "Idempotency-Key": idempotencyKey } },
    );
    return data.gift;
  });
}

// Redeems a code for the signed-in member (POST /v1/gifts/redeem): a value
// voucher goes into the wallet, an experience voucher becomes a booking
// credit. Any letter case.
export async function redeemGift(
  code: string,
): Promise<ActionResult<RedeemGiftResponse["data"]>> {
  return runAction(async () => {
    const { data } = await api.post<RedeemGiftResponse>("/v1/gifts/redeem", {
      code: code.trim(),
    });
    return data;
  });
}

// The member's booking credits (GET /v1/me/booking-credits), for the booking
// payment step to offer one that matches the flight.
export async function listBookingCredits(): Promise<
  ActionResult<BookingCredit[]>
> {
  return runAction(async () => {
    const { data } = await api.get<BookingCreditsResponse>(
      "/v1/me/booking-credits",
      { query: { per_page: 100 } },
    );
    return data;
  });
}
