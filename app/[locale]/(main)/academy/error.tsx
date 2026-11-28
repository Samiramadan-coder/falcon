"use client";

import ErrorState from "@/components/reusable/error-state";
import AcademyContainer from "@/components/academy/academy-container";

// e.g. GET /v1/courses failed or the browser is offline.
export default function Error({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  return (
    <AcademyContainer>
      <ErrorState error={error} retry={retry} className="py-14" />
    </AcademyContainer>
  );
}
