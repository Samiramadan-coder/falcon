"use client";

import { useTransition } from "react";
import { useQueryStates } from "nuqs";
import { useTranslations } from "next-intl";
import PageTabs from "@/components/reusable/page-tabs";
import {
  myBookingsSearchParams,
  myBookingStatuses,
} from "@/lib/my-bookings-search-params";

// The list is rendered on the server for the tab in the URL. Picking a tab
// sets ?status= (back to page 1) and the page reloads on the server.
export default function MyBookingsTabs({
  children,
}: {
  children: React.ReactNode;
}) {
  const t = useTranslations("Pages.MyBookings.tabs");
  const [pending, startTransition] = useTransition();
  const [{ status }, setParams] = useQueryStates(myBookingsSearchParams, {
    shallow: false,
    startTransition,
  });

  return (
    <PageTabs
      label={t("label")}
      tabs={myBookingStatuses}
      tabLabel={(value) => t(value)}
      value={status}
      onChange={(value) => setParams({ status: value, page: null })}
      pending={pending}
    >
      {children}
    </PageTabs>
  );
}
