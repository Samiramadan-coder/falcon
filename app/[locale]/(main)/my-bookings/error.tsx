"use client";

import Container from "@/components/reusable/container";
import ErrorState from "@/components/reusable/error-state";
import MyBookingsHeading from "@/components/my-bookings/my-bookings-heading";

// e.g. GET /me/bookings or /me/bookings/{ref} failed, or the browser is
// offline. Unknown references 404 instead.
export default function Error({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  return (
    <Container className="mt-21.25 container max-w-332 py-10 md:py-15">
      <MyBookingsHeading />
      <ErrorState error={error} retry={retry} className="mt-16" />
    </Container>
  );
}
