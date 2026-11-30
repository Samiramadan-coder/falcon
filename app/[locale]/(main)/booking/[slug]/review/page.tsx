import BookingStepPage, {
  bookingStepMetadata,
} from "@/components/booking/booking-step-page";

// Booking step 2 of 3, shared with the trial flight booking
// (components/booking/booking-step-page.tsx).
export async function generateMetadata({
  params,
}: PageProps<"/[locale]/booking/[slug]/review">) {
  const { slug } = await params;
  return bookingStepMetadata({ kind: "aircraft", slug }, "review");
}

export default async function AircraftBookingReviewPage({
  params,
}: PageProps<"/[locale]/booking/[slug]/review">) {
  const { slug } = await params;
  return <BookingStepPage source={{ kind: "aircraft", slug }} step="review" />;
}
