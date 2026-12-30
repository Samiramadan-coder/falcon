"use client";

import { useTransition } from "react";
import { cn } from "@/lib/utils";
import { useQueryState } from "nuqs";
import { useTranslations } from "next-intl";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  trialRouteCategories,
  trialRoutesSearchParams,
} from "@/lib/trial-routes-search-params";

// The cards are rendered on the server, already filtered by the API to the
// category in the URL. Picking a tab updates ?category= and the page reloads
// on the server.
export default function FlightsBrowser({
  flights,
}: {
  flights: { id: number; card: React.ReactNode }[];
}) {
  const t = useTranslations("Pages.TrialFlights");
  const [isPending, startTransition] = useTransition();
  const [category, setCategory] = useQueryState(
    "category",
    trialRoutesSearchParams.category.withOptions({
      shallow: false,
      startTransition,
    }),
  );
  const tab = category ?? "all";

  return (
    <Tabs
      value={tab}
      onValueChange={(value) =>
        setCategory(trialRouteCategories.find((item) => item === value) ?? null)
      }
      className="gap-8"
    >
      <div className="overflow-x-auto pb-1 scrollbar-none [&::-webkit-scrollbar]:hidden">
        <TabsList
          aria-label={t("filters.label")}
          className="gap-2.5 bg-transparent p-0 group-data-horizontal/tabs:h-auto"
        >
          {(["all", ...trialRouteCategories] as const).map((value) => (
            <TabsTrigger
              key={value}
              value={value}
              className="h-11 flex-none cursor-pointer rounded-full border-border px-5 text-[15px] font-semibold text-foreground-2 hover:border-foreground/30 data-active:border-primary data-active:bg-primary data-active:text-primary-foreground data-active:shadow-none"
            >
              {t(`filters.${value}`)}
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
        {flights.length > 0 ? (
          <ul className="grid grid-cols-1 gap-6 min-[600px]:grid-cols-2 xl:grid-cols-3">
            {flights.map((flight) => (
              // Alone on the last of two columns, it takes the whole row.
              <li
                key={flight.id}
                className="min-[600px]:max-xl:last:odd:col-span-2"
              >
                {flight.card}
              </li>
            ))}
          </ul>
        ) : (
          <p
            role="status"
            className="rounded-[26px] border border-dashed border-border px-6 py-14 text-center text-[15px] text-foreground-2"
          >
            {t("empty")}
          </p>
        )}
      </TabsContent>
    </Tabs>
  );
}
