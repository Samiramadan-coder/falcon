import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import Container from "@/components/reusable/container";
import BookingDetails from "@/components/my-bookings/booking-details";
import { getMyBooking } from "@/lib/my-bookings";

type Props = { params: Promise<{ reference: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { reference } = await params;
  const t = await getTranslations("Pages.MyBookings.details");
  const booking = await getMyBooking(decodeURIComponent(reference));

  return { title: t("metaTitle", { reference: booking.reference }) };
}

// Unknown references 404; other failures show error.tsx.
export default async function Page({ params }: Props) {
  const { reference } = await params;
  const booking = await getMyBooking(decodeURIComponent(reference));

  return (
    <Container className="mt-21.25 container max-w-332 py-10 md:py-15">
      <BookingDetails booking={booking} />
    </Container>
  );
}
