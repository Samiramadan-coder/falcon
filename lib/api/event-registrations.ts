"use server";

import { api } from "./client";
import { siteUrl } from "./site-url";
import { runAction, type ActionResult } from "./errors";
import { ticketsHref } from "@/constants/events";
import type {
  EventCheckout,
  EventCheckoutResponse,
  EventRegistration,
  RegisterResponse,
  RegistrationResponse,
} from "@/types/events";

export type RegisterValues = {
  quantity: number;
  // Paid events only; the API ignores it for free ones.
  paymentMethod?: "wallet" | "online" | "pay_on_arrival";
  // One name per ticket, in order. Left out, every ticket takes the account
  // name.
  attendees?: string[];
};

// Registers the signed-in customer for an event (POST
// /events/{key}/registrations). Free events and wallet payments come back
// confirmed; a card payment comes back pending_payment with the checkout to
// open, which returns to /tickets?checkout={id}. The same idempotency key on
// a retry gives back the same registration instead of a second one.
export async function registerForEvent(
  key: string,
  values: RegisterValues,
  idempotencyKey: string,
): Promise<ActionResult<RegisterResponse["data"]>> {
  return runAction(async () => {
    const names = values.attendees?.map((name) => name.trim());
    const card = values.paymentMethod === "online";

    const { data } = await api.post<RegisterResponse>(
      `/v1/events/${encodeURIComponent(key)}/registrations`,
      {
        quantity: values.quantity,
        ...(values.paymentMethod
          ? { payment_method: values.paymentMethod }
          : {}),
        ...(names?.length
          ? { attendees: names.map((name) => ({ name })) }
          : {}),
        ...(card ? { return_url: await siteUrl(ticketsHref()) } : {}),
      },
      { headers: { "Idempotency-Key": idempotencyKey } },
    );
    return data;
  });
}

// Cancels a free registration before the event starts, or one still waiting
// for its card payment (POST /me/event-registrations/{reference}/cancel).
// Paid registrations are refused (event_registration_not_cancellable).
export async function cancelEventRegistration(
  reference: string,
): Promise<ActionResult<EventRegistration>> {
  return runAction(async () => {
    const { data } = await api.post<RegistrationResponse>(
      `/v1/me/event-registrations/${encodeURIComponent(reference)}/cancel`,
    );
    return data.registration;
  });
}

// A new card checkout for a registration still pending_payment, e.g. after a
// declined card (POST /me/event-registrations/{reference}/checkout). The
// gateway sends the customer back to the registration's page.
export async function payEventRegistration(
  reference: string,
): Promise<ActionResult<EventCheckout>> {
  return runAction(async () => {
    const { data } = await api.post<EventCheckoutResponse>(
      `/v1/me/event-registrations/${encodeURIComponent(reference)}/checkout`,
      { return_url: await siteUrl(ticketsHref(reference)) },
    );
    return data.checkout;
  });
}
