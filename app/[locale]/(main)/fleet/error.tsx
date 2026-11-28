"use client";

import ErrorState from "@/components/reusable/error-state";
import FleetHeading from "@/components/fleet/fleet-heading";
import FleetContainer from "@/components/fleet/fleet-container";

// e.g. GET /v1/aircraft failed or the browser is offline.
export default function Error({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  return (
    <FleetContainer>
      <FleetHeading />
      <ErrorState error={error} retry={retry} className="py-14" />
    </FleetContainer>
  );
}
