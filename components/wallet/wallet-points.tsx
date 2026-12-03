"use client";

import { useState } from "react";
import { ChevronRight, Clock, FileText, Gift, RotateCcw } from "lucide-react";
import { useFormatter, useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { getDirection, type Locale } from "@/i18n/routing";
import { cn } from "@/lib/utils";
import type { Wallet } from "@/types/wallet";
import type { Points, PointsEntry } from "@/types/account";
import { EVENT_TIME_ZONE } from "@/constants/events";
import { walletTabs, type WalletTab } from "@/constants/wallet";
import { buttonVariants } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useMoney } from "@/components/booking/use-money";
import { useFeatures } from "@/components/reusable/site-config-provider";

const cardClassName =
  "flex flex-col gap-5 rounded-[22px] border border-border bg-card p-5 sm:p-6";

const cardTitleClassName = "text-[15px] font-semibold text-primary";

const bigNumberClassName =
  "font-big-shoulders text-[64px] leading-none font-extrabold text-hz-sand md:text-[80px]";

// Rows on a darker panel inside a card, as in "How to Earn".
const panelClassName =
  "flex flex-col divide-y divide-border overflow-hidden rounded-xl bg-background/60";

const panelRowClassName =
  "flex items-center justify-between gap-4 px-4 py-3.5 text-[14px]";

// Latin digits in both languages, like the site's prices.
function useNumber() {
  const locale = useLocale();
  return (value: number, fraction = 0) =>
    new Intl.NumberFormat(locale, {
      numberingSystem: "latn",
      maximumFractionDigits: fraction,
    }).format(value);
}

function useDate() {
  const format = useFormatter();
  // YYYY-MM-DD as that day; full timestamps on the club's clock.
  return (date: string) =>
    date.length === 10
      ? format.dateTime(new Date(`${date}T00:00:00`), { dateStyle: "medium" })
      : format.dateTime(new Date(date), {
          dateStyle: "medium",
          timeZone: EVENT_TIME_ZONE,
        });
}

function WalletPanel({ wallet }: { wallet: Wallet }) {
  const t = useTranslations("Pages.Wallet");
  const number = useNumber();
  const { isHrefOn } = useFeatures();
  const { amount, currency } = wallet.balance;

  const records = [
    { href: "/invoices", icon: FileText, key: "invoices" },
    { href: "/refunds", icon: RotateCcw, key: "refunds" },
    { href: "/my-gifts", icon: Gift, key: "gifts" },
  ] as const;

  return (
    <div className="flex flex-col gap-5">
      <section className={cardClassName}>
        <h2 className={cardTitleClassName}>{t("balance")}</h2>
        <p className="flex items-baseline gap-3" dir="ltr">
          <span className={bigNumberClassName}>{number(amount / 100, 2)}</span>
          <span className="text-[18px] font-semibold text-primary">
            {currency}
          </span>
        </p>
        {(isHrefOn("/gift/redeem") || isHrefOn("/gift")) && (
          <div className="flex flex-wrap gap-2.5">
            {isHrefOn("/gift/redeem") && (
              <Link
                href="/gift/redeem"
                className={cn(
                  buttonVariants(),
                  "h-11 rounded-xl px-5 font-semibold",
                )}
              >
                {t("redeemGift")}
              </Link>
            )}
            {isHrefOn("/gift") && (
              <Link
                href="/gift"
                className={cn(
                  buttonVariants({ variant: "outline" }),
                  "h-11 rounded-xl px-5 font-semibold",
                )}
              >
                {t("sendGift")}
              </Link>
            )}
          </div>
        )}
      </section>

      <section className={cardClassName}>
        <h2 className={cardTitleClassName}>{t("records.title")}</h2>
        <ul className={panelClassName}>
          {records.map(({ href, icon: Icon, key }) => (
            <li key={key}>
              <Link
                href={href}
                className={cn(
                  panelRowClassName,
                  "transition-colors hover:bg-primary/5",
                )}
              >
                <span className="flex items-center gap-3">
                  <Icon className="size-4.5 text-primary" />
                  <span className="flex flex-col">
                    <span className="font-semibold">
                      {t(`records.${key}.title`)}
                    </span>
                    <span className="text-[13px] text-foreground-2">
                      {t(`records.${key}.description`)}
                    </span>
                  </span>
                </span>
                <ChevronRight className="size-4 text-foreground-2 rtl:rotate-180" />
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

function PointsBalance({ points }: { points: Points }) {
  const t = useTranslations("Pages.Wallet.points");
  const locale = useLocale() as Locale;
  const number = useNumber();
  const money = useMoney();

  return (
    <section className={cardClassName}>
      <div className="flex items-start justify-between gap-3">
        <h2 className={cardTitleClassName}>{t("balance")}</h2>
        {points.tier && (
          <span className="rounded-full border border-primary/40 bg-primary/10 px-3 py-1 text-[13px] font-semibold text-primary">
            {t("tier", { tier: points.tier.name[locale] })}
          </span>
        )}
      </div>

      <div className="flex flex-col gap-3">
        <p className={bigNumberClassName} dir="ltr">
          {number(points.balance)}
        </p>
        <p className="text-[14px] text-foreground-2">
          {t("worth", {
            value: money(points.value.amount, points.value.currency),
          })}
        </p>
      </div>

      {points.next_tier && points.progress_percent !== null && (
        <div className="flex flex-col gap-2">
          <div
            role="progressbar"
            aria-label={t("progressLabel", {
              tier: points.next_tier.name[locale],
            })}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={points.progress_percent}
            className="h-2 overflow-hidden rounded-full bg-background/60"
          >
            <div
              className="h-full rounded-full bg-primary transition-[width]"
              style={{ width: `${Math.min(100, points.progress_percent)}%` }}
            />
          </div>
          <p className="text-[13px] text-foreground-2">
            {t("toNextTier", {
              count: number(points.points_to_next_tier ?? 0),
              tier: points.next_tier.name[locale],
            })}
          </p>
        </div>
      )}
    </section>
  );
}

function HowToEarn({ rules }: { rules: Points["rules"] }) {
  const t = useTranslations("Pages.Wallet.points.rules");
  const number = useNumber();

  const rows = [
    {
      key: "earn",
      value: t("earnValue", { count: rules.earn_per_aed }),
    },
    {
      key: "worth",
      value: t("worthValue", { count: number(rules.points_per_aed) }),
    },
    {
      key: "minRedeem",
      value: t("minRedeemValue", { count: number(rules.min_redeem_points) }),
    },
    {
      key: "expiry",
      value: rules.expiry_months
        ? t("expiryValue", { count: rules.expiry_months })
        : t("neverExpire"),
    },
  ] as const;

  return (
    <section className={cardClassName}>
      <h2 className={cardTitleClassName}>{t("title")}</h2>
      <ul className={panelClassName}>
        {rows.map(({ key, value }) => (
          <li key={key} className={panelRowClassName}>
            <span>{t(key)}</span>
            <span className="text-end font-semibold text-primary">{value}</span>
          </li>
        ))}
      </ul>
      <p className="text-[13px] text-foreground-2">{t("note")}</p>
    </section>
  );
}

function PointsHistory({
  points,
  entries,
}: {
  points: Points;
  entries: PointsEntry[];
}) {
  const t = useTranslations("Pages.Wallet.points");
  const number = useNumber();
  const date = useDate();
  const [filter, setFilter] = useState<string>("all");

  // A chip for each kind of movement the member actually has.
  const types = [...new Set(entries.map((entry) => entry.type))];
  const shown =
    filter === "all"
      ? entries
      : entries.filter((entry) => entry.type === filter);
  const typeLabel = (type: string) => {
    const key = `types.${type}` as Parameters<typeof t>[0];
    return t.has(key) ? t(key) : type;
  };

  return (
    <section className={cardClassName}>
      <h2 className={cardTitleClassName}>{t("history")}</h2>

      {points.expiring_soon && points.expiring_soon.points > 0 && (
        <p className="flex items-center gap-2.5 rounded-xl border border-destructive/30 bg-destructive/8 px-4 py-3 text-[14px]">
          <Clock className="size-4 shrink-0 text-destructive" />
          {t("expiring", {
            count: number(points.expiring_soon.points),
            date: date(points.expiring_soon.date),
          })}
        </p>
      )}

      {entries.length ? (
        <>
          {types.length > 1 && (
            <div
              role="group"
              aria-label={t("filterLabel")}
              className="flex flex-wrap gap-2"
            >
              {["all", ...types].map((type) => (
                <button
                  key={type}
                  type="button"
                  aria-pressed={filter === type}
                  onClick={() => setFilter(type)}
                  className={cn(
                    "cursor-pointer rounded-full border border-border px-3.5 py-1.5 text-[13px] font-semibold text-foreground-2 transition-colors hover:border-primary/50",
                    filter === type &&
                      "border-primary bg-primary/10 text-primary",
                  )}
                >
                  {type === "all" ? t("all") : typeLabel(type)}
                </button>
              ))}
            </div>
          )}

          <ul className={panelClassName}>
            {shown.map((entry) => {
              const credit = entry.amount > 0;
              return (
                <li
                  key={entry.id}
                  className="flex items-center justify-between gap-4 px-4 py-3.5"
                >
                  <div className="flex min-w-0 flex-col gap-1">
                    <span className="text-[14px] font-semibold">
                      {entry.reason || typeLabel(entry.type)}
                    </span>
                    <span className="text-[13px] text-foreground-2">
                      {date(entry.created_at)}
                      {/* Points from this credit still in the balance. */}
                      {entry.remaining && entry.expires_at
                        ? ` · ${t("entryExpires", {
                            count: number(entry.remaining),
                            date: date(entry.expires_at),
                          })}`
                        : null}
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
                      {entry.amount > 0 ? "+" : "−"}
                      {number(Math.abs(entry.amount))}
                    </span>
                    <span className="text-[13px] text-foreground-2">
                      {t("balanceAfter", {
                        count: number(entry.balance_after),
                      })}
                    </span>
                  </div>
                </li>
              );
            })}
          </ul>
        </>
      ) : (
        <p className="rounded-xl bg-background/60 px-4 py-8 text-center text-[14px] text-foreground-2">
          {t("empty")}
        </p>
      )}
    </section>
  );
}

// The member's wallet balance and points, after the reference design: a
// Wallet / Points switch over the balance, how points are earned and every
// movement of them.
export default function WalletPoints({
  wallet,
  points,
  entries,
  initialTab,
}: {
  wallet: Wallet;
  points: Points;
  entries: PointsEntry[];
  initialTab: WalletTab;
}) {
  const t = useTranslations("Pages.Wallet");
  const locale = useLocale() as Locale;

  return (
    <Tabs
      defaultValue={initialTab}
      dir={getDirection(locale)}
      className="gap-5"
    >
      <TabsList
        aria-label={t("tabs.label")}
        className="grid w-full grid-cols-2 gap-1 rounded-2xl border border-border bg-transparent p-1 group-data-horizontal/tabs:h-auto"
      >
        {walletTabs.map((tab) => (
          <TabsTrigger
            key={tab}
            value={tab}
            className="cursor-pointer rounded-xl py-2.5 text-[14px] font-semibold text-foreground-2 data-active:bg-primary data-active:text-primary-foreground data-active:shadow-none"
          >
            {t(`tabs.${tab}`)}
          </TabsTrigger>
        ))}
      </TabsList>

      <TabsContent value="wallet">
        <WalletPanel wallet={wallet} />
      </TabsContent>

      <TabsContent value="points" className="flex flex-col gap-5">
        <PointsBalance points={points} />
        <HowToEarn rules={points.rules} />
        <PointsHistory points={points} entries={entries} />
      </TabsContent>
    </Tabs>
  );
}
