"use client";

import { useTransition } from "react";
import { useQueryStates } from "nuqs";
import { useTranslations } from "next-intl";
import PageTabs from "@/components/reusable/page-tabs";
import {
  myCoursesSearchParams,
  myCoursesTabs,
} from "@/lib/my-courses-search-params";

// The list is rendered on the server for the tab in the URL. Picking a tab
// sets ?tab= (back to page 1) and the page reloads on the server.
export default function MyCoursesTabs({
  children,
}: {
  children: React.ReactNode;
}) {
  const t = useTranslations("Pages.MyCourses.tabs");
  const [pending, startTransition] = useTransition();
  const [{ tab }, setParams] = useQueryStates(myCoursesSearchParams, {
    shallow: false,
    startTransition,
  });

  return (
    <PageTabs
      label={t("label")}
      tabs={myCoursesTabs}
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
