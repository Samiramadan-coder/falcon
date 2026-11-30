import { formatAmount } from "@/lib/utils";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { eventHref } from "@/constants/events";
import type { ClubEvent } from "@/types/events";
import EventJoinDialog from "./event-join-dialog";
import { getCurrentUser } from "@/lib/api/sessions";
import type { EventStatus } from "@/lib/event-status";
import { getLocale, getTranslations } from "next-intl/server";
import { SIGN_IN_PATH, callbackQuery } from "@/lib/auth-routes";

const buttonClassName = "rounded-2xl p-3.5 text-center text-[14px] font-bold";
const activeClassName = `${buttonClassName} cursor-pointer bg-primary text-primary-foreground transition-[filter] hover:brightness-110`;

// The sticky card beside the details: spots, price, ticket limit and the
// join button. The button is disabled once the event is sold out or over;
// otherwise members get the join popup and visitors are sent to sign in,
// then back here.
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
      ) : user ? (
        <EventJoinDialog
          label={t("detail.join")}
          title={event.name[locale]}
          className={activeClassName}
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
