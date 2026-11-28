"use client";

import ErrorState from "@/components/reusable/error-state";
import TrialFlightsHeading from "@/components/trial-flights/trial-flights-heading";
import TrialFlightsContainer from "@/components/trial-flights/trial-flights-container";

// e.g. GET /v1/trial-routes failed or the browser is offline.
export default function Error({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  return (
    <TrialFlightsContainer>
      <TrialFlightsHeading />
      <ErrorState error={error} retry={retry} className="py-14" />
    </TrialFlightsContainer>
  );
}
