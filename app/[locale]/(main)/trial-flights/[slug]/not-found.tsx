import { useTranslations } from "next-intl";
import DetailNotFound from "@/components/reusable/detail/detail-not-found";

// Shown when the API has no trial route for the slug.
export default function NotFound() {
  const t = useTranslations("Pages.TrialFlights.notFound");

  return (
    <DetailNotFound
      title={t("title")}
      description={t("description")}
      href="/trial-flights"
      label={t("browse")}
    />
  );
}
