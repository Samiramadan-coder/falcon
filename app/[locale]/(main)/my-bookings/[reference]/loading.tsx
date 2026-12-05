import Container from "@/components/reusable/container";
import { BookingDetailsSkeleton } from "@/components/my-bookings/my-bookings-skeleton";

export default function Loading() {
  return (
    <Container className="mt-21.25 container max-w-332 py-10 md:py-15">
      <BookingDetailsSkeleton />
    </Container>
  );
}
