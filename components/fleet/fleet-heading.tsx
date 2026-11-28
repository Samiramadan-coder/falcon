import { useTranslations } from "next-intl";
import PageHeading from "@/components/main/page-heading";

// Shared by the fleet page, loading.tsx and error.tsx, so the heading stays
// put while the aircraft load or after a failure. It isn't animated for the
// same reason: the page would replay the entrance after the loading state.
export default function FleetHeading() {
  const t = useTranslations("Pages.Fleet");

  return (
    <PageHeading
      title={t("title")}
      description={t("description")}
      subtitle={t("subtitle")}
      descriptionClassName="max-w-[680px]"
    />
  );
}
