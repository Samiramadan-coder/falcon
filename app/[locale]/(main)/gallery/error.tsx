"use client";

import ErrorState from "@/components/reusable/error-state";
import GalleryContainer from "@/components/gallery/gallery-container";

// e.g. GET /v1/gallery failed or the browser is offline.
export default function Error({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  return (
    <GalleryContainer>
      <ErrorState error={error} retry={retry} className="py-14" />
    </GalleryContainer>
  );
}
