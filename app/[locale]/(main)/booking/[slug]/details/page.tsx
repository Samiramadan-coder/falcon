import BookingStepPage, {
  bookingStepMetadata,
} from "@/components/booking/booking-step-page";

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
}: PageProps<"/[locale]/booking/[slug]/details">) {
  const { slug } = await params;
  return <BookingStepPage source={{ kind: "aircraft", slug }} step="details" />;
}
