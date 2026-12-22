import type { Metadata } from "next";
import { getMyBooking } from "@/lib/my-bookings";
import { getTranslations } from "next-intl/server";
import { getCheckout } from "@/lib/api/wallet";
import { firstParam } from "@/lib/first-param";
import Container from "@/components/reusable/container";
import BookingDetails from "@/components/my-bookings/booking-details";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/my-bookings/[reference]">): Promise<Metadata> {
  const { reference } = await params;
  const t = await getTranslations("Pages.MyBookings.details");
  const booking = await getMyBooking(decodeURIComponent(reference));

  return { title: t("metaTitle", { reference: booking.reference }) };
}

// Unknown references 404; other failures show error.tsx. ?checkout= is the
// card payment the gateway sent the customer back from.
export default async function Page({
  params,
  searchParams,
}: PageProps<"/[locale]/my-bookings/[reference]">) {
  const { reference } = await params;
  const checkoutId = firstParam((await searchParams).checkout);
  const [booking, checkout] = await Promise.all([
    getMyBooking(decodeURIComponent(reference)),
    checkoutId ? getCheckout(checkoutId) : null,
  ]);

  return (
    <Container className="mt-21.25 container max-w-332 py-10 md:py-15">
      <BookingDetails
        booking={booking}
        checkout={checkout?.ok ? checkout.data : null}
      />
    </Container>
  );
}
