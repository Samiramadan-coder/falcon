import "server-only";

import { cache } from "react";
import { notFound } from "next/navigation";
import { api } from "@/lib/api/client";
import { NotFoundError } from "@/lib/api/errors";
import type { BookingResponse } from "@/types/bookings";
import type { MyBookingsResponse } from "@/types/my-bookings";
import type { MyBookingStatus } from "@/lib/my-bookings-search-params";

export const MY_BOOKINGS_PER_PAGE = 20;

// One page of the signed-in user's bookings (GET /me/bookings). A rejected
// token redirects to sign-in (lib/api/client.ts). Cached per request.
export const getMyBookings = cache(
  async (
    status: MyBookingStatus,
    page = 1,
    perPage = MY_BOOKINGS_PER_PAGE,
  ): Promise<Pick<MyBookingsResponse, "data" | "meta">> => {
    const { data, meta } = await api.get<MyBookingsResponse>(
      "/v1/me/bookings",
      { query: { status, page: Math.max(1, page), per_page: perPage } },
    );
    return { data, meta };
  },
);

// One of the user's bookings by reference, e.g. "EFA-FL-00008". Someone
// else's or an unknown reference 404s. Cached per request, so generateMetadata
// and the page share a single call.
export const getMyBooking = cache(async (reference: string) => {
  try {
    const { data } = await api.get<BookingResponse>(
      `/v1/me/bookings/${encodeURIComponent(reference)}`,
    );
    return data.booking;
  } catch (error) {
    if (error instanceof NotFoundError) notFound();
    throw error;
  }
});
