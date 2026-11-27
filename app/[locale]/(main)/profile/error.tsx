"use client";

import Container from "@/components/reusable/container";
import ErrorState from "@/components/reusable/error-state";
import ProfileHeading from "@/components/more/profile/profile-heading";

// e.g. GET /me failed or the browser is offline.
export default function Error({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  return (
    <Container className="mt-21.25 container max-w-3xl py-18">
      <ProfileHeading />
      <ErrorState error={error} retry={retry} className="mt-16" />
    </Container>
  );
}
