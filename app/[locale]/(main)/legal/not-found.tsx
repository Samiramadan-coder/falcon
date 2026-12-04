import { useTranslations } from "next-intl";
import DetailNotFound from "@/components/reusable/detail/detail-not-found";

// An unknown slug, or one the API has no page for.
export default function NotFound() {
  const t = useTranslations("Pages.Legal.notFound");

  return (
    <DetailNotFound
      title={t("title")}
      description={t("description")}
      href="/"
      label={t("home")}
    />
  );
}
