"use client";

import ErrorState from "@/components/reusable/error-state";
import BackToFleet from "@/components/fleet/detail/back-to-fleet";

// e.g. GET /v1/aircraft/{slug} failed or the browser is offline. Unknown
// slugs go to not-found.tsx instead.
export default function Error({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  return (
    <div className="mt-21.25 px-5 py-24">
      <ErrorState error={error} retry={retry} />
      <BackToFleet className="mt-6" />
    </div>
  );
}
