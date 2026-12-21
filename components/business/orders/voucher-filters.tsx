"use client";

import { useState, useTransition } from "react";
import { useQueryStates } from "nuqs";
import { useLocale, useTranslations } from "next-intl";
import { Search } from "lucide-react";
import { cn } from "@/lib/utils";
import { getDirection } from "@/i18n/routing";
import {
  voucherSearchParams,
  voucherStatuses,
} from "@/lib/business-search-params";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const ALL = "all";

// The status tabs and the code search over an order's vouchers. The list is
// rendered on the server from the URL, so both go back to page 1 and reload it.
export default function VoucherFilters({
  children,
}: {
  children: React.ReactNode;
}) {
  const t = useTranslations("Pages.ForBusiness.order.vouchers");
  const locale = useLocale();
  const [isPending, startTransition] = useTransition();
  const [{ status, q }, setParams] = useQueryStates(voucherSearchParams, {
    shallow: false,
    startTransition,
  });
  const [search, setSearch] = useState(q ?? "");
  const tab = status ?? ALL;

  return (
    <div className="flex flex-col gap-4">
      <form
        role="search"
        onSubmit={(event) => {
          event.preventDefault();
          setParams({ q: search.trim() || null, page: null });
        }}
        className="flex gap-2"
      >
        <Input
          type="search"
          dir="ltr"
          value={search}
          onChange={(event) => {
            setSearch(event.target.value);
            // Emptying the box drops the search straight away.
            if (!event.target.value && q) setParams({ q: null, page: null });
          }}
          maxLength={32}
          autoComplete="off"
          spellCheck={false}
          aria-label={t("searchLabel")}
          placeholder="EFA-B-XXXX-XXXX"
          className="h-11 rounded-xl px-4 font-mono uppercase"
        />
        <Button
          type="submit"
          variant="outline"
          className="h-11 cursor-pointer gap-2 rounded-xl px-5 font-semibold"
        >
          <Search className="size-4" aria-hidden="true" />
          {t("search")}
        </Button>
      </form>

      <Tabs
        value={tab}
        onValueChange={(value) =>
          setParams({
            status: voucherStatuses.find((item) => item === value) ?? null,
            page: null,
          })
        }
        dir={getDirection(locale)}
        className="gap-2"
      >
        <div className="max-w-full overflow-x-auto pb-1 scrollbar-none [&::-webkit-scrollbar]:hidden">
          <TabsList
            aria-label={t("filterLabel")}
            className="gap-1 rounded-2xl border border-border bg-transparent p-1 group-data-horizontal/tabs:h-auto"
          >
            {[ALL, ...voucherStatuses].map((value) => (
              <TabsTrigger
                key={value}
                value={value}
                className="flex-none cursor-pointer rounded-2xl px-4 py-2 text-[14px] font-semibold text-foreground-2 data-active:bg-primary data-active:text-primary-foreground data-active:shadow-none"
              >
                {value === ALL
                  ? t("all")
                  : t(`statuses.${value as (typeof voucherStatuses)[number]}`)}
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
    </div>
  );
}
