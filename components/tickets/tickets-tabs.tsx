"use client";

import { useTransition } from "react";
import { useQueryStates } from "nuqs";
import { useTranslations } from "next-intl";
import PageTabs from "@/components/reusable/page-tabs";
import { ticketsSearchParams, ticketsTabs } from "@/lib/tickets-search-params";

// The list is rendered on the server for the tab in the URL. Picking a tab
// sets ?tab= (back to page 1) and the page reloads on the server.
export default function TicketsTabs({
  children,
}: {
  children: React.ReactNode;
}) {
  const t = useTranslations("Pages.Tickets.tabs");
  const [pending, startTransition] = useTransition();
  const [{ tab }, setParams] = useQueryStates(ticketsSearchParams, {
    shallow: false,
    startTransition,
  });

  return (
    <PageTabs
      label={t("label")}
      tabs={ticketsTabs}
      tabLabel={(value) => t(value)}
      value={tab}
      onChange={(value) =>
        setParams({ tab: value, page: null, checkout: null })
      }
      pending={pending}
    >
      {children}
    </PageTabs>
  );
}
