import BookingStepPage, {
  bookingStepMetadata,
} from "@/components/booking/booking-step-page";
import {
  loadBookingSearchParams,
  toBookingPrefill,
} from "@/lib/booking-search-params";

// Booking step 1 of 3, shared with the trial flight booking
// (components/booking/booking-step-page.tsx).
export async function generateMetadata({
  params,
}: PageProps<"/[locale]/booking/[slug]/details">) {
  const { slug } = await params;
  return bookingStepMetadata({ kind: "aircraft", slug }, "details");
}

export default async function AircraftBookingDetailsPage({
  params,
  searchParams,
}: PageProps<"/[locale]/booking/[slug]/details">) {
  const [{ slug }, query] = await Promise.all([
    params,
    loadBookingSearchParams(searchParams),
  ]);
  return (
    <BookingStepPage
      source={{ kind: "aircraft", slug }}
      step="details"
      prefill={toBookingPrefill(query)}
    />
  );
}
