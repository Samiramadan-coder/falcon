"use client";

import { useTranslations } from "next-intl";
import BackLink from "@/components/reusable/detail/back-link";
import ErrorState from "@/components/reusable/error-state";

// e.g. GET /v1/trial-routes/{slug} failed or the browser is offline. Unknown
// slugs go to not-found.tsx instead.
export default function Error({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  const t = useTranslations("Pages.TrialFlights.detail");

  return (
    <div className="mt-21.25 px-5 py-24">
      <ErrorState error={error} retry={retry} />
      <BackLink
        href="/trial-flights"
        label={t("backToTrialFlights")}
        className="mt-6"
      />
    </div>
  );
}
