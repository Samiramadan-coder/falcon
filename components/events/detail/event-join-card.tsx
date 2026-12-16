import { formatAmount } from "@/lib/utils";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { eventHref } from "@/constants/events";
import type { ClubEvent } from "@/types/events";
import EventJoinDialog, { type JoinOptions } from "./event-join-dialog";
import { getWallet } from "@/lib/api/wallet";
import { getFeatures } from "@/lib/site-config";
import { getBusinessSettings } from "@/lib/business-settings";
import { getCurrentUser } from "@/lib/api/sessions";
import type { EventStatus } from "@/lib/event-status";
import { getLocale, getTranslations } from "next-intl/server";
import { SIGN_IN_PATH, callbackQuery } from "@/lib/auth-routes";

// What the join popup offers a signed-in customer. The ticket limit is the
// smaller of the event's and the club's (the API also counts tickets they
// already hold, and says so if they're over). Paid events take the wallet
// and, once card payments are on, a card.
async function joinOptions(
  event: ClubEvent,
  accountName: string,
): Promise<JoinOptions> {
  const [settings, { isFeatureOn }] = await Promise.all([
    getBusinessSettings(),
    getFeatures(),
  ]);
  const methods: JoinOptions["methods"] = event.is_free
    ? []
    : [
        ...(isFeatureOn("wallet") ? (["wallet"] as const) : []),
        ...(isFeatureOn("onlinePayment") ? (["online"] as const) : []),
        ...(settings.events.pay_on_arrival
          ? (["pay_on_arrival"] as const)
          : []),
      ];
  // Shown beside the wallet option; the API still checks it.
  const wallet = methods.includes("wallet") ? await getWallet() : null;

  return {
    eventKey: event.slug,
    accountName,
    unitPrice: event.price,
    isFree: event.is_free,
    maxTickets: Math.max(
      1,
      Math.min(
        event.max_tickets_per_member,
        settings.events.max_tickets_per_member,
        event.spots_left,
      ),
    ),
    vatRatePercent: settings.tax.vat_rate_percent,
    pricesIncludeVat: settings.tax.prices_include_vat,
    methods,
    walletBalance: wallet?.ok ? wallet.data.balance : null,
  };
}

const buttonClassName ="rounded-2xl p-3.5 text-center text-[14px] font-bold";
const activeClassName = `${buttonClassName} cursor-pointer bg-primary text-primary-foreground transition-[filter] hover:brightness-110`;

// The sticky card beside the details: spots, price, ticket limit and the
// join button. The button is disabled once the event is sold out or over;
// otherwise signed-in customers get the registration popup and visitors are
// sent to sign in, then back here.
export default async function EventJoinCard({
  event,
  status,
}: {
  event: ClubEvent;
  status: EventStatus;
}) {
  const t = await getTranslations("Pages.Events");
  const locale = (await getLocale()) as Locale;
  // Only needed while the button is live.
  const user = status === "open" ? await getCurrentUser() : null;
  const join = user ? await joinOptions(event, user.name) : null;

  return (
    <div className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-6">
      <div>
        <p className="mb-1 text-[14px] text-primary">
          {status === "ended"
            ? t("status.ended")
            : status === "soldOut"
              ? t("noSpots")
              : t("detail.spotsOf", {
                  left: event.spots_left,
                  capacity: event.capacity,
                })}
        </p>
        <p className="font-big-shoulders text-[26px] font-extrabold">
          {event.is_free
            ? t("free")
            : // The API sends fils.
              t("price", { amount: formatAmount(event.price.amount / 100) })}
        </p>
      </div>
      <p className="text-[14px] text-foreground-2/70">
        {t("detail.ticketsPerMember", {
          count: event.max_tickets_per_member,
        })}
      </p>
      {status !== "open" ? (
        <span
          aria-disabled="true"
          className={`${buttonClassName} bg-primary text-primary-foreground opacity-50`}
        >
          {status === "soldOut" ? t("soldOut") : t("status.ended")}
        </span>
      ) : join ? (
        <EventJoinDialog
          label={t("detail.join")}
          title={event.name[locale]}
          className={activeClassName}
          options={join}
        />
      ) : (
        <Link
          href={{
            pathname: SIGN_IN_PATH,
            query: callbackQuery(eventHref(event.slug)),
          }}
          className={activeClassName}
        >
          {t("detail.join")}
        </Link>
      )}
    </div>
  );
}
