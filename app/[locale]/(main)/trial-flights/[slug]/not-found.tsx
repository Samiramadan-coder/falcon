import { getTranslations } from "next-intl/server";
import { getClosedFeature } from "@/lib/site-config";
import DetailNotFound from "@/components/reusable/detail/detail-not-found";
import FeatureUnavailable from "@/components/reusable/feature-unavailable";

// Shown when the API has no trial route for the slug, or when the booking
// page below is closed (onlineBooking off), since its notFound() lands here.
export default async function NotFound() {
  const feature = await getClosedFeature();
  if (feature) return <FeatureUnavailable feature={feature} />;

  const t = await getTranslations("Pages.TrialFlights.notFound");
  return (
    <DetailNotFound
      title={t("title")}
      description={t("description")}
      href="/trial-flights"
      label={t("browse")}
    />
  );
}
