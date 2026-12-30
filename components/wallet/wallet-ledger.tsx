"use client";

import { useTransition } from "react";
import { useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { useDate } from "@/hooks/use-date";
import { translateOr } from "@/lib/translate-or";
import { usePathname, useRouter } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import {
  walletEntryTypes,
  type WalletEntriesFilter,
  type WalletEntry,
} from "@/types/wallet";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { useMoney } from "@/components/booking/use-money";
import {
  cardClassName,
  cardTitleClassName,
  chipClassName,
  panelClassName,
} from "./wallet-ui";

// Every movement of the wallet, straight from GET /me/wallet/entries. The
// filters live on the URL so the server asks the API for exactly that slice.
export default function WalletLedger({
  entries,
  filter,
}: {
  // null when the ledger failed to load.
  entries: WalletEntry[] | null;
  filter: WalletEntriesFilter;
}) {
  const t = useTranslations("Pages.Wallet.ledger");
  const money = useMoney();
  const date = useDate();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [pending, startTransition] = useTransition();

  const filtered = Boolean(filter.type || filter.from || filter.to);

  const update = (changes: Partial<WalletEntriesFilter>) => {
    const params = new URLSearchParams(searchParams);
    params.set("tab", "wallet");
    params.delete("checkout");
    for (const [key, value] of Object.entries(changes)) {
      if (value) params.set(key, value);
      else params.delete(key);
    }
    startTransition(() =>
      router.replace(`${pathname}?${params}`, { scroll: false }),
    );
  };

  const typeLabel = (type: string) => translateOr(t, `types.${type}`, type);

  return (
    <section className={cardClassName}>
      <h2 className={cardTitleClassName}>{t("title")}</h2>

      <div className="flex flex-col gap-4">
        <div
          role="group"
          aria-label={t("filterLabel")}
          className="flex flex-wrap gap-2"
        >
          {[undefined, ...walletEntryTypes].map((type) => (
            <button
              key={type ?? "all"}
              type="button"
              aria-pressed={filter.type === type}
              onClick={() => update({ type })}
              className={cn(
                chipClassName,
                filter.type === type &&
                  "border-primary bg-primary/10 text-primary",
              )}
            >
              {type ? typeLabel(type) : t("all")}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-end gap-3">
          {(["from", "to"] as const).map((key) => (
            <div key={key} className="flex flex-col gap-1.5">
              <Label htmlFor={`wallet-${key}`} className="text-[13px]">
                {t(key)}
              </Label>
              <Input
                id={`wallet-${key}`}
                type="date"
                value={filter[key] ?? ""}
                min={key === "to" ? filter.from : undefined}
                max={key === "from" ? filter.to : undefined}
                onChange={(event) => update({ [key]: event.target.value })}
                className="h-10 w-44 rounded-xl"
              />
            </div>
          ))}
          {filtered && (
            <Button
              type="button"
              variant="ghost"
              className="h-10 rounded-xl"
              onClick={() =>
                update({ type: undefined, from: undefined, to: undefined })
              }
            >
              {t("clear")}
            </Button>
          )}
        </div>
      </div>

      <div aria-busy={pending} className={cn(pending && "opacity-60")}>
        {entries === null ? (
          <p className="rounded-xl bg-background/60 px-4 py-8 text-center text-[14px] text-destructive">
            {t("error")}
          </p>
        ) : entries.length ? (
          <ul className={panelClassName}>
            {entries.map((entry) => {
              const credit = entry.amount.amount > 0;
              const reference = entry.reference ?? entry.payment_number;
              return (
                <li
                  key={entry.id}
                  className="flex items-center justify-between gap-4 px-4 py-3.5"
                >
                  <div className="flex min-w-0 flex-col gap-1">
                    <span className="text-[14px] font-semibold">
                      {/* The API writes reason in English for system
                          entries; only a staff adjustment's reason is the
                          staff's own words, so the rest show the type. */}
                      {(entry.type === "adjustment" && entry.reason) ||
                        typeLabel(entry.type)}
                    </span>
                    <span className="text-[13px] text-foreground-2">
                      {date(entry.created_at)}
                      {reference ? (
                        <>
                          {" · "}
                          <span dir="ltr">{reference}</span>
                        </>
                      ) : null}
                    </span>
                  </div>
                  <div className="flex shrink-0 flex-col items-end gap-1 text-end">
                    <span
                      dir="ltr"
                      className={cn(
                        "text-[15px] font-semibold",
                        credit ? "text-emerald-400" : "text-foreground",
                      )}
                    >
                      {credit ? "+" : "−"}
                      {money(
                        Math.abs(entry.amount.amount),
                        entry.amount.currency,
                      )}
                    </span>
                    <span className="text-[13px] text-foreground-2">
                      {t("balanceAfter", {
                        amount: money(
                          entry.balance_after.amount,
                          entry.balance_after.currency,
                        ),
                      })}
                    </span>
                  </div>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="rounded-xl bg-background/60 px-4 py-8 text-center text-[14px] text-foreground-2">
            {filtered ? t("emptyFiltered") : t("empty")}
          </p>
        )}
      </div>
    </section>
  );
}
