import { useTranslations } from "next-intl";
import PageHeading from "@/components/main/page-heading";

// Shared by the page, loading.tsx and error.tsx, so the heading stays put
// while the user loads or after a failure.
export default function ProfileHeading() {
  const t = useTranslations("Pages.Profile");

  return (
    <PageHeading
      title={t("title")}
      subtitle={t("subtitle")}
      titleClassName="text-[clamp(26px,5vw,32px)]!"
      subtitleClassName="text-sm font-normal flex items-center gap-3 before:block before:h-px before:w-6 before:bg-current"
    />
  );
}
