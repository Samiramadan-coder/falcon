import { useTranslations } from "next-intl";
import PageHeading from "@/components/main/page-heading";

// Shared by the list, its loading state and the error state.
export default function MyCoursesHeading() {
  const t = useTranslations("Pages.MyCourses");

  return (
    <PageHeading
      title={t("title")}
      description={t("description")}
      descriptionClassName="text-[15px]"
    />
  );
}
