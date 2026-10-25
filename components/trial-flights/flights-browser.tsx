"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { useTranslations } from "next-intl";
import { scenicFlightTypes, type ScenicFlightType } from "@/constants/flights";

type Filter = "all" | ScenicFlightType;

// The cards are rendered on the server and passed in; this island only
// filters which of them are shown.
export default function FlightsBrowser({
  flights,
}: {
  flights: { id: string; type: ScenicFlightType; card: React.ReactNode }[];
}) {
  const t = useTranslations();
  const [filter, setFilter] = useState<Filter>("all");

  const visible =
    filter === "all"
      ? flights
      : flights.filter((flight) => flight.type === filter);

  return (
    <div className="flex flex-col gap-8">
      <div
        role="group"
        aria-label={t("Pages.TrialFlights.filters.label")}
        className="flex gap-2.5 overflow-x-auto pb-1.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {(["all", ...scenicFlightTypes] as const).map((value) => (
          <button
            key={value}
            type="button"
            aria-pressed={filter === value}
            onClick={() => setFilter(value)}
            className={cn(
              "inline-flex h-11 shrink-0 cursor-pointer items-center whitespace-nowrap rounded-full border px-5 text-[15px] font-semibold transition-colors",
              filter === value
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border text-foreground-2 hover:border-foreground/30 hover:text-foreground",
            )}
          >
            {t(`Pages.TrialFlights.filters.${value}`)}
          </button>
        ))}
      </div>

      {visible.length > 0 ? (
        <ul className="grid grid-cols-1 gap-6 min-[600px]:grid-cols-2 min-[900px]:grid-cols-3">
          {visible.map((flight) => (
            <li key={flight.id}>{flight.card}</li>
          ))}
        </ul>
      ) : (
        <p className="text-[15px] text-foreground-2">
          {t("Pages.TrialFlights.empty")}
        </p>
      )}
    </div>
  );
}
