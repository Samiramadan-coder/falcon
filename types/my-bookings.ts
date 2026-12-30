import type { Page } from "@/types/api";
import type { Booking } from "@/types/bookings";

// GET /v1/me/bookings: the signed-in user's bookings, newest page first.
export type MyBookingsResponse = Page<Booking>;
