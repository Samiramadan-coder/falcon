"use client";

import { useState } from "react";
import { Search } from "lucide-react";
import { cn } from "@/lib/utils";
import { useTranslations } from "next-intl";
import { Input } from "@/components/ui/input";
import { aircraftTypes, type AircraftType } from "@/constants/fleet";

type Filter = "all" | AircraftType;

// The cards are rendered on the server and passed in with the text to search
// in (already translated); this island only filters which are shown.
export default function FleetBrowser({
  aircraft,
}: {
  aircraft: {
    id: string;
    type: AircraftType;
    searchText: string;
    card: React.ReactNode;
  }[];
}) {
  const t = useTranslations();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("all");

  const needle = query.trim().toLowerCase();
  const visible = aircraft.filter(
    (item) =>
      (filter === "all" || item.type === filter) &&
      (!needle || item.searchText.toLowerCase().includes(needle)),
  );

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-4">
        <div className="relative max-w-120">
          <Search
            className="pointer-events-none absolute inset-y-0 start-4 my-auto size-4.5 text-foreground-2/70"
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

        <div
          role="group"
          aria-label={t("Pages.Fleet.filters.label")}
          className="flex gap-2.5 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {(["all", ...aircraftTypes] as const).map((value) => (
            <button
              key={value}
              type="button"
              aria-pressed={filter === value}
              onClick={() => setFilter(value)}
              className={cn(
                "h-11 shrink-0 cursor-pointer whitespace-nowrap rounded-full border px-5 text-[15px] font-semibold transition-colors",
                filter === value
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border text-foreground-2 hover:border-foreground/30 hover:text-foreground",
              )}
            >
              {t(`Pages.Fleet.filters.${value}`)}
            </button>
          ))}
        </div>
      </div>

      {visible.length > 0 ? (
        <ul className="grid grid-cols-1 gap-6 min-[600px]:grid-cols-2 min-[900px]:grid-cols-3">
          {visible.map((item) => (
            <li key={item.id}>{item.card}</li>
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
    </div>
  );
}
