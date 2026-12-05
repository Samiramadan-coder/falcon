import Container from "@/components/reusable/container";
import MyBookingsHeading from "@/components/my-bookings/my-bookings-heading";
import { MyBookingsSkeleton } from "@/components/my-bookings/my-bookings-skeleton";

export default function Loading() {
  return (
    <Container className="mt-21.25 container max-w-332 py-10 md:py-15">
      <MyBookingsHeading />
      <MyBookingsSkeleton />
    </Container>
  );
}
