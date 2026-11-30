import BookingStepPage, {
  bookingStepMetadata,
} from "@/components/booking/booking-step-page";

// Booking step 3 of 3, shared with the aircraft booking
// (components/booking/booking-step-page.tsx).
export async function generateMetadata({
  params,
}: PageProps<"/[locale]/trial-flights/[slug]/book/payment">) {
  const { slug } = await params;
  return bookingStepMetadata({ kind: "trial", slug }, "payment");
}

export default async function TrialFlightBookingPaymentPage({
  params,
}: PageProps<"/[locale]/trial-flights/[slug]/book/payment">) {
  const { slug } = await params;
  return <BookingStepPage source={{ kind: "trial", slug }} step="payment" />;
}
