import "server-only";

import { api } from "@/lib/api/client";
import type {
  BookingCredit,
  BookingCreditsResponse,
  Gift,
  GiftDirection,
  MyGiftsResponse,
} from "@/types/gift";

// One page is plenty for a member's own gifts; raise it (or page through
// meta) if anyone ever gets close.
const PER_PAGE = 100;

// The signed-in member's vouchers (GET /v1/me/gifts): "sent" are the ones
// they bought, "received" the ones redeemed by or emailed to them.
export async function getMyGifts(box: GiftDirection): Promise<Gift[]> {
  const { data } = await api.get<MyGiftsResponse>("/v1/me/gifts", {
    query: { box, per_page: PER_PAGE },
  });
  return data;
}

// The booking credits from redeemed experience vouchers
// (GET /v1/me/booking-credits).
export async function getMyBookingCredits(): Promise<BookingCredit[]> {
  const { data } = await api.get<BookingCreditsResponse>(
    "/v1/me/booking-credits",
    { query: { per_page: PER_PAGE } },
  );
  return data;
}
