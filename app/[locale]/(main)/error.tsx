"use client";

import ErrorState from "@/components/reusable/error-state";

// Shown in place of a page under the header when it fails to render.
export default function Error({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  return (
    <ErrorState
      error={error}
      retry={retry}
      className="mt-21.25 px-5 py-24"
    />
  );
}
