"use client";

import Container from "@/components/reusable/container";
import ErrorState from "@/components/reusable/error-state";
import { accountPageClassName } from "@/components/reusable/account-list";
import DocumentsHeading from "@/components/documents/documents-heading";

// e.g. GET /v1/me/membership failed or the browser is offline.
export default function Error({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  return (
    <Container className={accountPageClassName}>
      <DocumentsHeading />
      <ErrorState error={error} retry={retry} className="mt-16" />
    </Container>
  );
}
