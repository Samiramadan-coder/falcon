"use client";

import { useState, useTransition } from "react";
import { useQueryStates } from "nuqs";
import { useLocale, useTranslations } from "next-intl";
import { Search } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Locale } from "@/i18n/routing";
import {
  portalVoucherParams,
  portalVoucherStatuses,
} from "@/lib/business-search-params";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { RecipientProduct } from "@/lib/recipients-csv";

const ALL = "all";
const statuses = [ALL, ...portalVoucherStatuses.filter((s) => s !== "ready")];

type StatusKey = Exclude<(typeof portalVoucherStatuses)[number], "ready">;

// The list is rendered on the server from the URL: every change goes back to
// page 1 and reloads it.
export default function PortalVoucherFilters({
  counts,
  products,
  orders,
  children,
}: {
  // Of the whole company, whatever else is filtered.
  counts: Record<StatusKey | typeof ALL, number>;
  products: Pick<RecipientProduct, "key" | "name">[];
  orders: string[];
  children: React.ReactNode;
}) {
  const t = useTranslations("Pages.ForBusiness.portal.vouchers");
  const locale = useLocale() as Locale;
  const [isPending, startTransition] = useTransition();
  const [{ status, q, product, order }, setParams] = useQueryStates(
    portalVoucherParams,
    { shallow: false, startTransition },
  );
  const [search, setSearch] = useState(q ?? "");

  const selects = [
    {
      key: "product" as const,
      value: product,
      options: products.map((item) => ({
        value: item.key,
        label: item.name[locale],
      })),
    },
    {
      key: "order" as const,
      value: order,
      options: orders.map((number) => ({ value: number, label: number })),
    },
  ];

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap gap-2">
        <form
          role="search"
          onSubmit={(event) => {
            event.preventDefault();
            setParams({ q: search.trim() || null, page: null });
          }}
          className="flex min-w-60 flex-1 gap-2"
        >
          <Input
            type="search"
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              // Emptying the box drops the search straight away.
              if (!event.target.value && q) setParams({ q: null, page: null });
            }}
            maxLength={100}
            autoComplete="off"
            aria-label={t("searchLabel")}
            placeholder={t("searchLabel")}
            className="h-11 rounded-xl px-4"
          />
          <Button
            type="submit"
            variant="outline"
            size="icon"
            aria-label={t("search")}
            className="size-11 shrink-0 cursor-pointer rounded-xl"
          >
            <Search className="size-4" aria-hidden="true" />
          </Button>
        </form>
        {selects.map(({ key, value, options }) => (
          <Select
            key={key}
            value={value ?? ALL}
            onValueChange={(next) =>
              setParams({ [key]: next === ALL ? null : next, page: null })
            }
          >
            <SelectTrigger
              aria-label={t(`${key}Label`)}
              className="max-w-60 rounded-xl px-4 data-[size=default]:h-11"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={ALL}>{t(`${key}All`)}</SelectItem>
              {options.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        ))}
      </div>

      <div
        role="group"
        aria-label={t("statusLabel")}
        className="flex flex-wrap gap-2"
      >
        {statuses.map((value) => {
          const active = (status ?? ALL) === value;
          const key = value as StatusKey | typeof ALL;

          return (
            <button
              key={value}
              type="button"
              aria-pressed={active}
              onClick={() =>
                setParams({
                  status: key === ALL ? null : key,
                  page: null,
                })
              }
              className={cn(
                "cursor-pointer rounded-full border px-4 py-1.5 text-[14px] font-semibold outline-none transition-colors focus-visible:ring-2 focus-visible:ring-primary/55",
                active
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border text-foreground-2 hover:border-foreground/30",
              )}
            >
              {t(`filters.${key}`)}{" "}
              <span className="tabular-nums opacity-75">{counts[key]}</span>
            </button>
          );
        })}
      </div>

      <div
        aria-busy={isPending}
        className={cn(
          "transition-opacity",
          isPending && "pointer-events-none opacity-50",
        )}
      >
        {children}
      </div>
    </div>
  );
}
