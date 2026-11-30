import { getTranslations } from "next-intl/server";
import { getClosedFeature } from "@/lib/site-config";
import DetailNotFound from "@/components/reusable/detail/detail-not-found";
import FeatureUnavailable from "@/components/reusable/feature-unavailable";

// Catches notFound() from the pages below that have no not-found.tsx of
// their own, FeatureGate's included: a page closed by a switch shows the
// dashboard's "unavailable" message, anything else a plain 404.
export default async function NotFound() {
  const feature = await getClosedFeature();

  if (feature) return <FeatureUnavailable feature={feature} />;

  const t = await getTranslations("NotFound");

  return (
    <DetailNotFound
      title={t("title")}
      description={t("description")}
      href="/"
      label={t("home")}
    />
  );
}
