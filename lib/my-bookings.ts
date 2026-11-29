import "server-only";

import { cache } from "react";
import { notFound } from "next/navigation";
import { api } from "@/lib/api/client";
import { NotFoundError } from "@/lib/api/errors";
import type { Booking, BookingResponse } from "@/types/bookings";
import type { MyBookingsResponse } from "@/types/my-bookings";

// The signed-in user's bookings. A rejected token redirects to sign-in
// (lib/api/client.ts). Cached per request.
export const getMyBookings = cache(async (): Promise<Booking[]> => {
  const { data } = await api.get<MyBookingsResponse>("/v1/me/bookings");
  return data;
});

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
