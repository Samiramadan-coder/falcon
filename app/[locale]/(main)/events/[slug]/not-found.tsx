import { useTranslations } from "next-intl";
import DetailNotFound from "@/components/reusable/detail/detail-not-found";

// Shown when the API has no event for the slug.
export default function NotFound() {
  const t = useTranslations("Pages.Events.notFound");

  return (
    <DetailNotFound
      title={t("title")}
      description={t("description")}
      href="/events"
      label={t("browse")}
    />
  );
}
