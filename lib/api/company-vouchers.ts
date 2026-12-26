"use server";

import { api } from "./client";
import { runAction, type ActionResult } from "./errors";
import type { BookingPassengerInput } from "./bookings";
import type { Booking } from "@/types/bookings";
import type {
  RedeemVoucherResponse,
  VoucherLookup,
  VoucherLookupResponse,
} from "@/types/company-voucher";

const pathOf = (code: string) =>
  `/v1/vouchers/${encodeURIComponent(code.trim().toUpperCase())}`;

// What a code is worth and whether it can still be used. Public, so a guest
// sees it before signing in; at most 10 lookups a minute.
export async function lookupVoucher(
  code: string,
): Promise<ActionResult<VoucherLookup>> {
  return runAction(async () => {
    const { data } = await api.get<VoucherLookupResponse>(pathOf(code), {
      auth: false,
      cache: "no-store",
    });
    return data.voucher;
  });
}

export type RedeemFlightInput = {
  trialRouteId: number;
  // Y-m-d, UAE date.
  date: string;
  // "HH:mm", one of the route's departures.
  time: string;
  passenger: BookingPassengerInput;
  waiverAccepted: boolean;
  notes: string;
};

// Books the voucher's flight at AED 0 (POST /v1/vouchers/{code}/redeem): one
// seat, paid by the code.
export async function redeemVoucherFlight(
  code: string,
  input: RedeemFlightInput,
): Promise<ActionResult<Booking>> {
  return runAction(async () => {
    const { passenger, notes } = input;
    const { data } = await api.post<RedeemVoucherResponse>(
      `${pathOf(code)}/redeem`,
      {
        trial_route_id: input.trialRouteId,
        date: input.date,
        time: input.time,
        passengers: [
          {
            name: passenger.name,
            id_number: passenger.idNumber,
            date_of_birth: passenger.dateOfBirth,
            weight_kg: passenger.weightKg,
          },
        ],
        waiver_accepted: input.waiverAccepted,
        ...(notes ? { notes } : {}),
      },
    );
    if (!data.booking) throw new Error("Redeemed without a booking");
    return data.booking;
  });
}

// Adds a wallet credit voucher to the signed-in customer's wallet (the same
// endpoint, with no body).
export async function redeemVoucherCredit(code: string): Promise<ActionResult> {
  return runAction(async () => {
    await api.post(`${pathOf(code)}/redeem`);
  });
}
