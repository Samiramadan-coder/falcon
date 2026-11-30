"use client";

import { useTransition } from "react";
import { cn } from "@/lib/utils";
import { useQueryStates } from "nuqs";
import { getDirection } from "@/i18n/routing";
import { useLocale, useTranslations } from "next-intl";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  eventTypes,
  eventWhens,
  eventsSearchParams,
} from "@/lib/events-search-params";

type Item = { id: number; card: React.ReactNode };

// The cards are rendered on the server, already filtered by the API to the
// tab and price in the URL. Picking either updates ?when= / ?type= and the
// page reloads on the server. The page splits the results: events still to
// come go in `upcoming`, the ones that ended in `past`.
export default function EventsBrowser({
  upcoming,
  past,
  empty,
}: {
  upcoming: Item[];
  past: Item[];
  empty: React.ReactNode;
}) {
  const t = useTranslations();
  const locale = useLocale();
  const [isPending, startTransition] = useTransition();
  const [{ when, type }, setFilters] = useQueryStates(eventsSearchParams, {
    shallow: false,
    startTransition,
  });
  const filter = type ?? "all";

  return (
    <Tabs
      value={when}
      onValueChange={(value) =>
        setFilters({
          // The default tab, upcoming, stays out of the URL.
          when: eventWhens.find((item) => item === value) ?? null,
        })
      }
      dir={getDirection(locale)}
      className="gap-7"
    >
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="max-w-full overflow-x-auto pb-1 scrollbar-none [&::-webkit-scrollbar]:hidden">
          <TabsList
            aria-label={t("Pages.Events.tabs.label")}
            className="gap-1 rounded-2xl border border-border bg-transparent p-1 group-data-horizontal/tabs:h-auto"
          >
            {eventWhens.map((value) => (
              <TabsTrigger
                key={value}
                value={value}
                className="flex-none cursor-pointer rounded-2xl px-5.5 py-2.5 text-[14px] font-semibold text-foreground-2 data-active:bg-primary data-active:text-primary-foreground data-active:shadow-none"
              >
                {t(`Pages.Events.tabs.${value}`)}
              </TabsTrigger>
            ))}
          </TabsList>
        </div>

        <div
          role="group"
          aria-label={t("Pages.Events.filters.label")}
          className="flex gap-2"
        >
          {(["all", ...eventTypes] as const).map((value) => (
            <button
              key={value}
              type="button"
              aria-pressed={filter === value}
              onClick={() =>
                setFilters({ type: value === "all" ? null : value })
              }
              className={cn(
                "cursor-pointer rounded-full border px-4 py-2 text-[14px] font-semibold transition-colors",
                filter === value
                  ? "border-primary bg-primary/12 text-primary"
                  : "border-border text-foreground-2 hover:text-foreground",
              )}
            >
              {t(`Pages.Events.filters.${value}`)}
            </button>
          ))}
        </div>
      </div>

      <TabsContent
        value={when}
        aria-busy={isPending}
        className={cn(
          "flex flex-col gap-5 text-base transition-opacity",
          isPending && "pointer-events-none opacity-50",
        )}
      >
        {upcoming.length === 0 && past.length === 0 && empty}

        {upcoming.length > 0 && (
          <ul className="flex flex-col gap-5">
            {upcoming.map((event) => (
              <li key={event.id}>{event.card}</li>
            ))}
          </ul>
        )}

        {past.length > 0 && (
          <ul className="grid gap-5 md:grid-cols-2">
            {past.map((event) => (
              <li key={event.id}>{event.card}</li>
            ))}
          </ul>
        )}
      </TabsContent>
    </Tabs>
  );
}
