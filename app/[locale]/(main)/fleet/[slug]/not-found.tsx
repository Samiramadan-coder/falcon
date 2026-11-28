import { useTranslations } from "next-intl";
import DetailNotFound from "@/components/reusable/detail/detail-not-found";

// Shown when the API has no aircraft for the slug.
export default function NotFound() {
  const t = useTranslations("Pages.Fleet.notFound");

  return (
    <DetailNotFound
      title={t("title")}
      description={t("description")}
      href="/fleet"
      label={t("browse")}
    />
  );
}
