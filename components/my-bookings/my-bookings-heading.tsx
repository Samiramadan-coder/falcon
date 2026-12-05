import { useTranslations } from "next-intl";
import PageHeading from "@/components/main/page-heading";

// Shared by the page, its loading state and its error state.
export default function MyBookingsHeading() {
  const t = useTranslations("Pages.MyBookings");

  return (
    <PageHeading
      title={t("title")}
      subtitle={t("subtitle")}
      subtitleClassName="text-sm flex items-center gap-3 before:block before:h-px before:w-8 before:bg-current"
    />
  );
}
