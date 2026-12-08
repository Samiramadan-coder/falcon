"use client";

import { useTransition } from "react";
import { useQueryStates } from "nuqs";
import { useLocale, useTranslations } from "next-intl";
import { cn } from "@/lib/utils";
import { getDirection } from "@/i18n/routing";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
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
  const locale = useLocale();
  const [isPending, startTransition] = useTransition();
  const [{ tab }, setParams] = useQueryStates(myCoursesSearchParams, {
    shallow: false,
    startTransition,
  });

  return (
    <Tabs
      value={tab}
      onValueChange={(value) =>
        setParams({
          // The default tab, applications, stays out of the URL.
          tab:
            value === "applications"
              ? null
              : (myCoursesTabs.find((item) => item === value) ?? null),
          page: null,
          checkout: null,
        })
      }
      dir={getDirection(locale)}
      className="gap-6"
    >
      <div className="max-w-full overflow-x-auto pb-1 scrollbar-none [&::-webkit-scrollbar]:hidden">
        <TabsList
          aria-label={t("label")}
          className="gap-1 rounded-2xl border border-border bg-transparent p-1 group-data-horizontal/tabs:h-auto"
        >
          {myCoursesTabs.map((value) => (
            <TabsTrigger
              key={value}
              value={value}
              className="flex-none cursor-pointer rounded-2xl px-5.5 py-2.5 text-[14px] font-semibold text-foreground-2 data-active:bg-primary data-active:text-primary-foreground data-active:shadow-none"
            >
              {t(value)}
            </TabsTrigger>
          ))}
        </TabsList>
      </div>

      <TabsContent
        value={tab}
        aria-busy={isPending}
        className={cn(
          "text-base transition-opacity",
          isPending && "pointer-events-none opacity-50",
        )}
      >
        {children}
      </TabsContent>
    </Tabs>
  );
}
