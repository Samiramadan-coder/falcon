"use client";

import Container from "@/components/reusable/container";
import ErrorState from "@/components/reusable/error-state";
import { accountPageClassName } from "@/components/reusable/account-list";
import NotificationsHeading from "@/components/notifications/notifications-heading";

// e.g. GET /me/notifications failed or the browser is offline.
export default function Error({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  return (
    <Container className={accountPageClassName}>
      <NotificationsHeading />
      <ErrorState error={error} retry={retry} className="mt-16" />
    </Container>
  );
}
