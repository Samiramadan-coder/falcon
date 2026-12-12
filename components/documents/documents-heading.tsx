import { useTranslations } from "next-intl";
import PageHeading from "@/components/main/page-heading";

// Shared by the page, its loading state and its error state.
export default function DocumentsHeading() {
  const t = useTranslations("Pages.Documents");

  return (
    <PageHeading
      title={t("title")}
      description={t("description")}
      descriptionClassName="text-[15px]"
    />
  );
}
