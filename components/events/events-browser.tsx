"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { useLocale, useTranslations } from "next-intl";
import { getDirection } from "@/i18n/routing";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

type Tab = "upcoming" | "past";
type PriceFilter = "all" | "free" | "paid";

// The cards are rendered on the server and passed in; this island only
// switches tabs and filters which of them are shown.
export default function EventsBrowser({
  upcoming,
  past,
  empty,
}: {
  upcoming: { id: string; free: boolean; card: React.ReactNode }[];
  past: React.ReactNode;
  empty: React.ReactNode;
}) {
  const t = useTranslations();
  const locale = useLocale();
  const [tab, setTab] = useState<Tab>("upcoming");
  const [filter, setFilter] = useState<PriceFilter>("all");

  const visible = upcoming.filter(
    (event) => filter === "all" || event.free === (filter === "free"),
  );

  return (
    <Tabs
      value={tab}
      onValueChange={(value) => setTab(value as Tab)}
      dir={getDirection(locale)}
      className="gap-7"
    >
      <div className="flex flex-wrap items-center justify-between gap-4">
        <TabsList className="gap-1 rounded-2xl border border-border bg-transparent p-1 group-data-horizontal/tabs:h-auto">
          {(["upcoming", "past"] as const).map((value) => (
            <TabsTrigger
              key={value}
              value={value}
              className="flex-none cursor-pointer rounded-2xl px-5.5 py-2.5 text-[14px] font-semibold text-foreground-2 data-active:bg-primary data-active:text-primary-foreground data-active:shadow-none"
            >
              {t(`Pages.Events.tabs.${value}`)}
            </TabsTrigger>
          ))}
        </TabsList>

        {tab === "upcoming" && (
          <div
            role="group"
            aria-label={t("Pages.Events.filters.label")}
            className="flex gap-2"
          >
            {(["all", "free", "paid"] as const).map((value) => (
              <button
                key={value}
                type="button"
                aria-pressed={filter === value}
                onClick={() => setFilter(value)}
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
        )}
      </div>

      <TabsContent value="upcoming" className="text-base">
        {visible.length > 0 ? (
          <ul className="flex flex-col gap-5">
            {visible.map((event) => (
              <li key={event.id}>{event.card}</li>
            ))}
          </ul>
        ) : (
          empty
        )}
      </TabsContent>

      <TabsContent value="past" className="text-base">
        {past}
      </TabsContent>
    </Tabs>
  );
}
