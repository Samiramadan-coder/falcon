import BookingStepPage, {
  bookingStepMetadata,
} from "@/components/booking/booking-step-page";

// Booking step 1 of 3, shared with the aircraft booking
// (components/booking/booking-step-page.tsx).
export async function generateMetadata({
  params,
}: PageProps<"/[locale]/trial-flights/[slug]/book/details">) {
  const { slug } = await params;
  return bookingStepMetadata({ kind: "trial", slug }, "details");
}

export default async function TrialFlightBookingDetailsPage({
  params,
}: PageProps<"/[locale]/trial-flights/[slug]/book/details">) {
  const { slug } = await params;
  return <BookingStepPage source={{ kind: "trial", slug }} step="details" />;
}
