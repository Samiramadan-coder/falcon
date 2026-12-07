"use client";

import Container from "@/components/reusable/container";
import ErrorState from "@/components/reusable/error-state";
import { accountPageClassName } from "@/components/reusable/account-list";
import TicketsHeading from "@/components/tickets/tickets-heading";

// e.g. GET /me/tickets or /me/event-registrations/{ref} failed, or the
// browser is offline. Unknown references 404 instead.
export default function Error({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  return (
    <Container className={accountPageClassName}>
      <TicketsHeading />
      <ErrorState error={error} retry={retry} className="mt-16" />
    </Container>
  );
}
