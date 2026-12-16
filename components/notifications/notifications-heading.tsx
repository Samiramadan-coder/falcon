import { useTranslations } from "next-intl";
import PageHeading from "@/components/main/page-heading";

// Shared by the list, its loading state and the error state. `action` sits
// opposite the title (Mark all as read).
export default function NotificationsHeading({
  action,
}: {
  action?: React.ReactNode;
}) {
  const t = useTranslations("Pages.Notifications");

  return (
    <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-4">
      <PageHeading
        title={t("title")}
        description={t("description")}
        descriptionClassName="text-[15px]"
      />
      {action && <div className="pt-2 md:pt-5">{action}</div>}
    </div>
  );
}
