"use client";

import { useState, useTransition } from "react";
import { cn } from "@/lib/utils";
import { Search } from "lucide-react";
import { useQueryState } from "nuqs";
import { useTranslations } from "next-intl";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  aircraftCategories,
  fleetSearchParams,
} from "@/lib/fleet-search-params";

// The cards are rendered on the server, already filtered by the API to the
// category in the URL. Picking a tab updates ?category= and the page reloads
// on the server; the search box only filters the cards already here.
export default function FleetBrowser({
  aircraft,
}: {
  aircraft: {
    id: number;
    searchText: string;
    card: React.ReactNode;
  }[];
}) {
  const t = useTranslations();
  const [query, setQuery] = useState("");
  const [isPending, startTransition] = useTransition();
  const [category, setCategory] = useQueryState(
    "category",
    fleetSearchParams.category.withOptions({ shallow: false, startTransition }),
  );
  const tab = category ?? "all";

  const needle = query.trim().toLowerCase();
  const visible = aircraft.filter(
    (item) => !needle || item.searchText.toLowerCase().includes(needle),
  );

  return (
    <Tabs
      value={tab}
      onValueChange={(value) =>
        setCategory(aircraftCategories.find((item) => item === value) ?? null)
      }
      className="gap-8"
    >
      <div className="flex flex-col gap-4">
        <div className="relative max-w-120">
          <Search
            className="pointer-events-none absolute inset-y-0 inset-s-4 my-auto size-4.5 text-foreground-2/70"
            strokeWidth={1.5}
            aria-hidden="true"
          />
          <Input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={t("Pages.Fleet.search.placeholder")}
            aria-label={t("Pages.Fleet.search.label")}
            className="h-12 rounded-full bg-card ps-11 pe-4 text-[15px] md:text-[15px] placeholder:text-foreground-2/50 focus-visible:border-primary focus-visible:ring-primary/30"
          />
        </div>

        <div className="overflow-x-auto pb-1 scrollbar-none [&::-webkit-scrollbar]:hidden">
          <TabsList
            aria-label={t("Pages.Fleet.filters.label")}
            className="gap-2.5 bg-transparent p-0 group-data-horizontal/tabs:h-auto"
          >
            {(["all", ...aircraftCategories] as const).map((value) => (
              <TabsTrigger
                key={value}
                value={value}
                className="h-11 flex-none cursor-pointer rounded-full border-border px-5 text-[15px] font-semibold text-foreground-2 hover:border-foreground/30 data-active:border-primary data-active:bg-primary data-active:text-primary-foreground data-active:shadow-none"
              >
                {t(`Pages.Fleet.filters.${value}`)}
              </TabsTrigger>
            ))}
          </TabsList>
        </div>
      </div>

      <TabsContent
        value={tab}
        aria-busy={isPending}
        className={cn(
          "text-base transition-opacity",
          isPending && "pointer-events-none opacity-50",
        )}
      >
        {visible.length > 0 ? (
          <ul className="grid grid-cols-1 gap-6 min-[600px]:grid-cols-2 xl:grid-cols-3">
            {visible.map((item) => (
              // Alone on the last of two columns, it takes the whole row.
              <li
                key={item.id}
                className="min-[600px]:max-xl:last:odd:col-span-2"
              >
                {item.card}
              </li>
            ))}
          </ul>
        ) : (
          <p
            role="status"
            className="rounded-[26px] border border-dashed border-border px-6 py-14 text-center text-[15px] text-foreground-2"
          >
            {t("Pages.Fleet.empty")}
          </p>
        )}
      </TabsContent>
    </Tabs>
  );
}
