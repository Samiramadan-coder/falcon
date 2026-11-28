"use client";

import ErrorState from "@/components/reusable/error-state";
import EventsContainer from "@/components/events/events-container";

// e.g. GET /v1/events failed or the browser is offline.
export default function Error({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  return (
    <EventsContainer>
      <ErrorState error={error} retry={retry} className="py-14" />
    </EventsContainer>
  );
}
