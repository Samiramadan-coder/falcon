import { useTranslations } from "next-intl";
import DetailNotFound from "@/components/reusable/detail/detail-not-found";

// Shown when the API has no course for the slug.
export default function NotFound() {
  const t = useTranslations("Pages.Academy.notFound");

  return (
    <DetailNotFound
      title={t("title")}
      description={t("description")}
      href="/academy"
      label={t("browse")}
    />
  );
}
