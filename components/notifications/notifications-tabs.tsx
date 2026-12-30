"use client";

import { useTransition } from "react";
import { useQueryStates } from "nuqs";
import { useTranslations } from "next-intl";
import PageTabs from "@/components/reusable/page-tabs";
import {
  notificationsSearchParams,
  notificationsTabs,
} from "@/lib/notifications-search-params";

// The list is rendered on the server for the tab in the URL. Picking a tab
// sets ?tab= (back to page 1) and the page reloads on the server.
export default function NotificationsTabs({
  children,
}: {
  children: React.ReactNode;
}) {
  const t = useTranslations("Pages.Notifications.tabs");
  const [pending, startTransition] = useTransition();
  const [{ tab }, setParams] = useQueryStates(notificationsSearchParams, {
    shallow: false,
    startTransition,
  });

  return (
    <PageTabs
      label={t("label")}
      tabs={notificationsTabs}
      tabLabel={(value) => t(value)}
      value={tab}
      onChange={(value) => setParams({ tab: value, page: null })}
      pending={pending}
    >
      {children}
    </PageTabs>
  );
}
