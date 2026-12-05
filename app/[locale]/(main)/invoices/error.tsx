"use client";

import Container from "@/components/reusable/container";
import ErrorState from "@/components/reusable/error-state";
import { accountPageClassName } from "@/components/reusable/account-list";
import InvoicesHeading from "@/components/invoices/invoices-heading";

// e.g. GET /me/invoices failed or the browser is offline.
export default function Error({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  return (
    <Container className={accountPageClassName}>
      <InvoicesHeading />
      <ErrorState error={error} retry={retry} className="mt-16" />
    </Container>
  );
}
