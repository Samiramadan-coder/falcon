import { getFormatter, getLocale, getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import { formatMoney } from "@/lib/money";
import { formatDate } from "@/lib/time";
import { getExtensionRequests, getPortalOverview } from "@/lib/portal";
import { portalVoucherSearch } from "@/lib/business-search-params";
import { businessRoutes } from "@/constants/business";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import OrderList from "@/components/business/orders/order-list";
import SectionCard from "@/components/business/section-card";
import type { CorporateOrder } from "@/types/corporate";
import type { ExtensionRequest } from "@/types/portal";
import RecentActivity from "./recent-activity";

const RADIUS = 54;
const LENGTH = 2 * Math.PI * RADIUS;

const expiringHref = `${businessRoutes.vouchers}${portalVoucherSearch({ status: "expiring" })}`;

// The share of the company's vouchers that have been used.
function RedemptionRing({
  percent,
  label,
  caption,
}: {
  percent: number;
  label: string;
  caption: string;
}) {
  return (
    <div
      role="img"
      aria-label={label}
      className="relative flex size-40 shrink-0 items-center justify-center"
    >
      <svg viewBox="0 0 120 120" className="absolute inset-0 -rotate-90">
        <circle
          cx="60"
          cy="60"
          r={RADIUS}
          fill="none"
          strokeWidth="10"
          className="stroke-foreground/10"
        />
        {percent > 0 && (
          <circle
            cx="60"
            cy="60"
            r={RADIUS}
            fill="none"
            strokeWidth="10"
            strokeLinecap="round"
            strokeDasharray={`${(LENGTH * percent) / 100} ${LENGTH}`}
            className="stroke-primary"
          />
        )}
      </svg>
      <span className="flex flex-col items-center">
        <span className="font-big-shoulders text-[36px] font-extrabold leading-none">
          {percent}%
        </span>
        <span className="text-[13px] text-foreground-2">{caption}</span>
      </span>
    </div>
  );
}

const cardSteps = ["printing", "ready", "out_for_delivery", "delivered"];

// Where an order's printed cards are, on the way to the company.
async function CardsTracker({ orders }: { orders: CorporateOrder[] }) {
  const t = await getTranslations("Pages.ForBusiness");
  const printed = orders
    .filter(
      (order) =>
        order.delivery?.method === "printed" &&
        ["issued", ...cardSteps].includes(order.status),
    )
    .slice(0, 2);
  if (!printed.length) return null;

  return (
    <SectionCard id="portal-cards" title={t("portal.overview.printed")}>
      {printed.map((order) => {
        // -1 while the cards wait to be printed.
        const current = cardSteps.indexOf(order.status);

        return (
          <div key={order.number} className="flex flex-col gap-3">
            <Link
              href={businessRoutes.order(order.number)}
              className="w-fit text-[15px] font-semibold hover:text-primary"
            >
              <bdi dir="ltr">{order.number}</bdi>
            </Link>
            <ol className="grid grid-cols-4 gap-2 text-[13px]">
              {cardSteps.map((step, index) => (
                <li
                  key={step}
                  aria-current={index === current ? "step" : undefined}
                  className={cn(
                    "border-t-4 pt-2",
                    index <= current
                      ? "border-primary font-semibold"
                      : "border-foreground/10 text-foreground-2",
                  )}
                >
                  {t(`order.status.${step as "printing"}.title`)}
                </li>
              ))}
            </ol>
          </div>
        );
      })}
    </SectionCard>
  );
}

const requestClassName: Record<string, string> = {
  pending: "bg-amber-500/12 text-amber-400",
  approved: "bg-emerald-500/12 text-emerald-400",
  rejected: "bg-destructive/12 text-destructive",
};

async function ExtensionRequests({ requests }: { requests: ExtensionRequest[] }) {
  const [t, format] = await Promise.all([
    getTranslations("Pages.ForBusiness.portal.extension"),
    getFormatter(),
  ]);
  if (!requests.length) return null;
  const date = (value: string) =>
    formatDate(format, value);

  return (
    <SectionCard id="portal-extensions" title={t("listTitle")}>
      <ul className="divide-y divide-border">
        {requests.map((request) => {
          const statusKey = `statuses.${request.status}` as "statuses.pending";

          return (
            <li
              key={request.id}
              className="flex items-start justify-between gap-4 py-3.5 first:pt-0 last:pb-0"
            >
              <div className="flex min-w-0 flex-col gap-0.5">
                <span className="text-[15px] font-semibold">
                  {t("requested", {
                    count: request.voucher_count,
                    date: date(
                      request.approved_expires_on ?? request.expires_on,
                    ),
                  })}
                </span>
                <span className="text-[13px] text-foreground-2">
                  {request.decision_reason || date(request.created_at)}
                </span>
              </div>
              <Badge
                className={cn(
                  "h-6 shrink-0 px-2.5 text-[13px]",
                  requestClassName[request.status] ??
                    "bg-foreground/10 text-foreground-2",
                )}
              >
                {t.has(statusKey) ? t(statusKey) : request.status}
              </Badge>
            </li>
          );
        })}
      </ul>
    </SectionCard>
  );
}

export default async function PortalOverview() {
  const [t, locale, overview, requests] = await Promise.all([
    getTranslations("Pages.ForBusiness.portal.overview"),
    getLocale(),
    getPortalOverview(),
    // Extra to the page: it still shows without them.
    getExtensionRequests().catch(() => []),
  ]);
  if (!overview) return null;

  const { vouchers, orders, credit, recent_orders: recent } = overview;
  const percent = vouchers.issued
    ? Math.round((vouchers.used / vouchers.issued) * 100)
    : 0;
  const flown = t("flownText", {
    used: vouchers.used,
    total: vouchers.issued,
  });
  const tiles = [
    { key: "issued", value: vouchers.issued, status: undefined },
    { key: "used", value: vouchers.used, status: "used" },
    { key: "booked", value: vouchers.booked, status: "booked" },
    { key: "assigned", value: vouchers.assigned, status: "assigned" },
    { key: "unassigned", value: vouchers.unassigned, status: "unassigned" },
    { key: "expiring", value: vouchers.expiring_30_days, status: "expiring" },
  ] as const;

  return (
    <div className="flex flex-col gap-6">
      {vouchers.expiring_30_days > 0 && (
        <section
          aria-labelledby="portal-expiring"
          className="flex flex-wrap items-center justify-between gap-4 rounded-[28px] border border-primary/60 bg-primary/10 p-6"
        >
          <div className="flex flex-col gap-1">
            <h2 id="portal-expiring" className="text-[18px] font-bold">
              {t("expiringTitle", { count: vouchers.expiring_30_days })}
            </h2>
            <p className="text-[14px] text-foreground-2">{t("expiringText")}</p>
          </div>
          <Link
            href={expiringHref}
            className={cn(
              buttonVariants(),
              "h-11 rounded-full px-5 text-[14px] font-bold",
            )}
          >
            {t("expiringAction")}
          </Link>
        </section>
      )}

      <section
        aria-labelledby="portal-redemption"
        className="flex flex-col gap-6 rounded-[28px] border border-border bg-card p-6 md:flex-row md:items-center md:p-8"
      >
        <div className="flex flex-col items-center gap-3 text-center md:w-52">
          <h2 id="portal-redemption" className="text-[18px] font-bold">
            {t("redemption")}
          </h2>
          <RedemptionRing
            percent={percent}
            label={flown}
            caption={t("flown")}
          />
          <p className="text-[13px] text-foreground-2">{flown}</p>
        </div>
        <ul className="grid flex-1 grid-cols-2 gap-3 sm:grid-cols-3">
          {tiles.map((tile) => (
            <li key={tile.key}>
              <Link
                href={`${businessRoutes.vouchers}${portalVoucherSearch({ status: tile.status })}`}
                className="flex h-full flex-col gap-1 rounded-2xl border border-border p-4 transition-colors hover:border-primary/50"
              >
                <span className="font-big-shoulders text-[32px] font-extrabold leading-none tabular-nums">
                  {tile.value}
                </span>
                <span className="text-[13px] text-foreground-2">
                  {t(`tiles.${tile.key}`)}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {(orders.balance_due.amount > 0 || !!credit?.limit.amount) && (
        <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {orders.balance_due.amount > 0 && (
            <div className="flex flex-col gap-1 rounded-2xl border border-border bg-card p-5">
              <dt className="text-[13px] text-foreground-2">
                {t("balanceDue", { count: orders.awaiting_payment })}
              </dt>
              <dd className="text-[20px] font-bold">
                {formatMoney(
                  orders.balance_due.amount,
                  orders.balance_due.currency,
                  locale,
                )}
              </dd>
            </div>
          )}
          {!!credit?.limit.amount && (
            <div className="flex flex-col gap-1 rounded-2xl border border-border bg-card p-5">
              <dt className="text-[13px] text-foreground-2">
                {t("credit", {
                  limit: formatMoney(
                    credit.limit.amount,
                    credit.limit.currency,
                    locale,
                  ),
                })}
              </dt>
              <dd className="text-[20px] font-bold">
                {formatMoney(
                  credit.available.amount,
                  credit.available.currency,
                  locale,
                )}
              </dd>
            </div>
          )}
        </dl>
      )}

      <RecentActivity activity={overview.recent_activity} />
      <CardsTracker orders={recent} />
      <ExtensionRequests requests={requests} />

      {recent.length > 0 && (
        <SectionCard
          id="portal-recent"
          title={t("recentOrders")}
          action={
            <Link
              href={businessRoutes.orders}
              className="shrink-0 text-[14px] font-semibold text-primary hover:underline"
            >
              {t("allOrders")}
            </Link>
          }
        >
          <OrderList orders={recent} />
        </SectionCard>
      )}
    </div>
  );
}
