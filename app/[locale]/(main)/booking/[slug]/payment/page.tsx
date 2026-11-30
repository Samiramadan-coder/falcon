import BookingStepPage, {
  bookingStepMetadata,
} from "@/components/booking/booking-step-page";

// Booking step 3 of 3, shared with the trial flight booking
// (components/booking/booking-step-page.tsx).
export async function generateMetadata({
  params,
}: PageProps<"/[locale]/booking/[slug]/payment">) {
  const { slug } = await params;
  return bookingStepMetadata({ kind: "aircraft", slug }, "payment");
}

export default async function AircraftBookingPaymentPage({
  params,
}: PageProps<"/[locale]/booking/[slug]/payment">) {
  const { slug } = await params;
  return <BookingStepPage source={{ kind: "aircraft", slug }} step="payment" />;
}
