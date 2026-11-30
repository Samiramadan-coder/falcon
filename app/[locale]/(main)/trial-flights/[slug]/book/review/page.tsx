import BookingStepPage, {
  bookingStepMetadata,
} from "@/components/booking/booking-step-page";

// Booking step 2 of 3, shared with the aircraft booking
// (components/booking/booking-step-page.tsx).
export async function generateMetadata({
  params,
}: PageProps<"/[locale]/trial-flights/[slug]/book/review">) {
  const { slug } = await params;
  return bookingStepMetadata({ kind: "trial", slug }, "review");
}

export default async function TrialFlightBookingReviewPage({
  params,
}: PageProps<"/[locale]/trial-flights/[slug]/book/review">) {
  const { slug } = await params;
  return <BookingStepPage source={{ kind: "trial", slug }} step="review" />;
}
