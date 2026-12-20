import { getTranslations } from "next-intl/server";
import { getClosedFeature } from "@/lib/site-config";
import DetailNotFound from "@/components/reusable/detail/detail-not-found";
import FeatureUnavailable from "@/components/reusable/feature-unavailable";

// Shown when the API has no course for the slug, or when a page below (the
// enrolment, once built) is closed by a switch.
export default async function NotFound() {
  const feature = await getClosedFeature();
  if (feature) return <FeatureUnavailable feature={feature} />;

  const t = await getTranslations("Pages.Academy.notFound");
  return (
    <DetailNotFound
      title={t("title")}
      description={t("description")}
      href="/academy"
      label={t("browse")}
    />
  );
}
