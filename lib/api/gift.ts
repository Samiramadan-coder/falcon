"use server";

import { api } from "./client";
import { runAction, type ActionResult } from "./errors";
import { siteUrl } from "./site-url";
import type { GiftValues } from "@/lib/validations/gift";
import type { Checkout } from "@/types/wallet";
import type {
  BookingCredit,
  BookingCreditsResponse,
  Gift,
  GiftPaymentMethod,
  GiftResponse,
  RedeemGiftResponse,
} from "@/types/gift";

// Buys a gift voucher (POST /v1/gifts) from the wallet, or by card at the
// gateway (online): the voucher is then pending with a checkout to open, and
// the gateway sends the buyer back to /my-gifts?checkout={id}. The same
// idempotency key on a retry gives back the same voucher (and checkout)
// instead of charging twice.
export async function buyGift(
  values: GiftValues,
  idempotencyKey: string,
  paymentMethod: GiftPaymentMethod = "wallet",
): Promise<ActionResult<{ gift: Gift; checkout: Checkout | null }>> {
  return runAction(async () => {
    const product =
      values.type === "value"
        ? { kind: "value", amount: Math.round(values.amountAed * 100) }
        : values.product === "hourly"
          ? {
              // Always flown by a Falcons pilot.
              kind: "experience",
              product: "hourly",
              aircraft_id: values.aircraftId,
              hours: values.hours,
            }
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
        payment_method: paymentMethod,
        ...(paymentMethod === "online"
          ? { return_url: await siteUrl("/my-gifts") }
          : {}),
      },
      { headers: { "Idempotency-Key": idempotencyKey } },
    );
    const { checkout = null, ...gift } = data.gift;
    return { gift, checkout: data.checkout ?? checkout };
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
