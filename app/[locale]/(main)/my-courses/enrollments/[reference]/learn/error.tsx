"use client";

import Container from "@/components/reusable/container";
import ErrorState from "@/components/reusable/error-state";
import { accountPageClassName } from "@/components/reusable/account-list";

// e.g. GET /me/enrollments/{ref}/learning failed, or the browser is offline.
// Unknown enrollments 404 instead.
export default function Error({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  return (
    <Container className={accountPageClassName}>
      <ErrorState error={error} retry={retry} className="mt-16" />
    </Container>
  );
}
