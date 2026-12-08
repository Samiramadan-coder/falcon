"use client";

import Container from "@/components/reusable/container";
import ErrorState from "@/components/reusable/error-state";
import { accountPageClassName } from "@/components/reusable/account-list";
import MyCoursesHeading from "@/components/my-courses/my-courses-heading";

// e.g. GET /me/applications or /me/enrollments/{ref} failed, or the browser
// is offline. Unknown references 404 instead.
export default function Error({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  return (
    <Container className={accountPageClassName}>
      <MyCoursesHeading />
      <ErrorState error={error} retry={retry} className="mt-16" />
    </Container>
  );
}
