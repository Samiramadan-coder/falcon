"use client";

import { useTransition } from "react";
import { useQueryStates } from "nuqs";
import { useLocale, useTranslations } from "next-intl";
import { cn } from "@/lib/utils";
import { getDirection } from "@/i18n/routing";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  myBookingStatuses,
  myBookingsSearchParams,
} from "@/lib/my-bookings-search-params";

// The list is rendered on the server for the tab in the URL. Picking a tab
// sets ?status= (back to page 1) and the page reloads on the server.
export default function MyBookingsTabs({
  children,
}: {
  children: React.ReactNode;
}) {
  const t = useTranslations("Pages.MyBookings.tabs");
  const locale = useLocale();
  const [isPending, startTransition] = useTransition();
  const [{ status }, setParams] = useQueryStates(myBookingsSearchParams, {
    shallow: false,
    startTransition,
  });

  return (
    <Tabs
      value={status}
      onValueChange={(value) =>
        setParams({
          // The default tab, upcoming, stays out of the URL.
          status:
            value === "upcoming"
              ? null
              : (myBookingStatuses.find((item) => item === value) ?? null),
          page: null,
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
          {myBookingStatuses.map((value) => (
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
        value={status}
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
