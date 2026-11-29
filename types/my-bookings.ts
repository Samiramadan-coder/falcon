import type { Booking } from "@/types/bookings";

// GET /v1/me/bookings: the signed-in user's bookings, newest page first.
export type MyBookingsResponse = {
  success: boolean;
  message: string;
  data: Booking[];
  meta: {
    current_page: number;
    per_page: number;
    total: number;
    last_page: number;
  };
};
