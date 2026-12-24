"use client";

import { useFormatter, useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { getDirection, type Locale } from "@/i18n/routing";
import { formatDate } from "@/lib/time";
import { cn } from "@/lib/utils";
import type { BookingCredit, Gift } from "@/types/gift";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useMoney } from "@/components/booking/use-money";
import { myGiftsTabs, type MyGiftsTab } from "@/constants/gift";
import { useFeatures } from "@/components/reusable/site-config-provider";
import {
  aircraftBookingBase,
  bookingStepHref,
  trialBookingBase,
} from "@/constants/booking";
import { useGiftLabel } from "./use-gift-label";

const cardClassName =
  "flex flex-col gap-4 rounded-[22px] border border-border bg-card p-5 sm:p-6";

const statusClassName: Record<string, string> = {
  active: "bg-emerald-500/12 text-emerald-400",
  available: "bg-emerald-500/12 text-emerald-400",
  scheduled: "bg-primary/12 text-primary",
  pending: "bg-primary/12 text-primary",
  redeemed: "bg-sky-500/12 text-sky-400",
  used: "bg-sky-500/12 text-sky-400",
  expired: "bg-foreground/10 text-foreground-2",
  void: "bg-destructive/12 text-destructive",
};

function StatusBadge({ status }: { status: string }) {
  const t = useTranslations("Pages.MyGifts.statuses");
  const key = status as Parameters<typeof t>[0];

  return (
    <Badge
      className={cn(
        "h-6 shrink-0 px-2.5 text-[13px]",
        statusClassName[status] ?? "bg-foreground/10 text-foreground-2",
      )}
    >
      {/* The API's raw value for statuses not translated yet. */}
      {t.has(key) ? t(key) : status}
    </Badge>
  );
}

function Fact({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex min-w-0 flex-col gap-0.5">
      <dt className="text-[12px] text-foreground-2">{label}</dt>
      <dd className="truncate text-[14px] font-semibold">{value}</dd>
    </div>
  );
}

function useDate() {
  const format = useFormatter();
  return (date: string) => formatDate(format, date, { dateStyle: "medium" });
}

function GiftCard({ gift }: { gift: Gift }) {
  const t = useTranslations("Pages.MyGifts");
  const money = useMoney();
  const date = useDate();
  const label = useGiftLabel();
  const sent = gift.direction === "sent";
  // A card purchase that wasn't paid: not sent, and the API offers no new
  // checkout for it (it turns void if left unpaid), so it is bought again.
  const unpaid = sent && gift.status === "pending";

  return (
    <li className={cardClassName}>
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 flex-col gap-1">
          <span className="text-[13px] text-foreground-2">
            {t(`kinds.${gift.kind}`)}
          </span>
          <h3 className="font-big-shoulders text-[24px] font-extrabold leading-tight rtl:leading-[1.3]">
            {label.gift(gift)}
          </h3>
        </div>
        <StatusBadge status={gift.status} />
      </div>

      <dl className="grid grid-cols-2 gap-x-4 gap-y-3 sm:grid-cols-4">
        <Fact
          label={sent ? t("to") : t("from")}
          value={sent ? gift.recipient.name : gift.sender_name}
        />
        {gift.code && (
          <Fact label={t("code")} value={<span dir="ltr">{gift.code}</span>} />
        )}
        <Fact
          label={gift.sent_at ? t("sentOn") : t("sendsOn")}
          value={date(gift.sent_at ?? gift.send_on)}
        />
        {gift.redeemed_at ? (
          <Fact label={t("redeemedOn")} value={date(gift.redeemed_at)} />
        ) : (
          <Fact label={t("expiresOn")} value={date(gift.expires_on)} />
        )}
        {sent && gift.price && (
          <Fact
            label={unpaid ? t("amount") : t("paid")}
            value={money(gift.price.total.amount, gift.price.total.currency)}
          />
        )}
      </dl>

      {unpaid && (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="max-w-[46ch] text-[14px] text-foreground-2">
            {t("pendingNote")}
          </p>
          <Link
            href="/gift"
            className={cn(
              buttonVariants({ variant: "outline" }),
              "h-11 rounded-xl px-5 font-semibold",
            )}
          >
            {t("buyAgain")}
          </Link>
        </div>
      )}

      {gift.message?.trim() && (
        <p className="line-clamp-3 text-pretty wrap-break-word text-[14px] leading-relaxed text-foreground-2">
          “{gift.message.trim()}”
        </p>
      )}
    </li>
  );
}

function CreditCard({ credit }: { credit: BookingCredit }) {
  const t = useTranslations("Pages.MyGifts");
  const date = useDate();
  const label = useGiftLabel();
  const { isHrefOn } = useFeatures();
  // The flight's booking form; its payment step offers the credit.
  const bookHref = credit.trial_route
    ? bookingStepHref(trialBookingBase(credit.trial_route.slug), "details")
    : credit.aircraft
      ? bookingStepHref(aircraftBookingBase(credit.aircraft.slug), "details")
      : null;

  return (
    <li className={cardClassName}>
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 flex-col gap-1">
          <span className="text-[13px] text-foreground-2">
            {t(`products.${credit.product}`)}
          </span>
          <h3 className="font-big-shoulders text-[24px] font-extrabold leading-tight rtl:leading-[1.3]">
            {label.experience(credit)}
          </h3>
        </div>
        <StatusBadge status={credit.status} />
      </div>

      <dl className="grid grid-cols-2 gap-x-4 gap-y-3 sm:grid-cols-4">
        <Fact
          label={t("code")}
          value={<span dir="ltr">{credit.voucher_code}</span>}
        />
        {credit.used_at ? (
          <Fact label={t("usedOn")} value={date(credit.used_at)} />
        ) : (
          <Fact label={t("useBy")} value={date(credit.expires_on)} />
        )}
        {credit.booking_reference && (
          <Fact
            label={t("booking")}
            value={
              <Link
                href={`/my-bookings/${encodeURIComponent(credit.booking_reference)}`}
                dir="ltr"
                className="text-primary underline underline-offset-4 hover:no-underline"
              >
                {credit.booking_reference}
              </Link>
            }
          />
        )}
      </dl>

      {credit.status === "available" && (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="max-w-[46ch] text-[14px] text-foreground-2">
            {t("creditNote")}
          </p>
          {bookHref && isHrefOn(bookHref) && (
            <Link
              href={bookHref}
              className={cn(
                buttonVariants(),
                "h-11 rounded-xl px-5 font-semibold",
              )}
            >
              {t("book")}
            </Link>
          )}
        </div>
      )}
    </li>
  );
}

function Empty({ tab }: { tab: MyGiftsTab }) {
  const t = useTranslations("Pages.MyGifts.empty");
  const href = tab === "sent" ? "/gift" : "/gift/redeem";

  return (
    <div className="flex flex-col items-center gap-4 rounded-2xl border border-border bg-card px-6 py-14 text-center">
      <p className="max-w-110 text-pretty text-foreground-2">{t(tab)}</p>
      <Link
        href={href}
        className={cn(buttonVariants(), "h-12 rounded-xl px-7 font-semibold")}
      >
        {tab === "sent" ? t("buy") : t("redeem")}
      </Link>
    </div>
  );
}

// The member's gift vouchers, bought and received, and the booking credits
// their redeemed experience vouchers became.
export default function MyGifts({
  sent,
  received,
  credits,
  initialTab,
}: {
  sent: Gift[];
  received: Gift[];
  credits: BookingCredit[];
  initialTab: MyGiftsTab;
}) {
  const t = useTranslations("Pages.MyGifts");
  const locale = useLocale() as Locale;
  const counts: Record<MyGiftsTab, number> = {
    sent: sent.length,
    received: received.length,
    credits: credits.length,
  };

  return (
    <Tabs
      defaultValue={initialTab}
      dir={getDirection(locale)}
      className="gap-7"
    >
      <div className="max-w-full overflow-x-auto pb-1 scrollbar-none [&::-webkit-scrollbar]:hidden">
        <TabsList
          aria-label={t("tabs.label")}
          className="gap-1 rounded-2xl border border-border bg-transparent p-1 group-data-horizontal/tabs:h-auto"
        >
          {myGiftsTabs.map((tab) => (
            <TabsTrigger
              key={tab}
              value={tab}
              className="flex-none cursor-pointer rounded-2xl px-5.5 py-2.5 text-[14px] font-semibold text-foreground-2 data-active:bg-primary data-active:text-primary-foreground data-active:shadow-none"
            >
              {t(`tabs.${tab}`)}
              <span className="opacity-70">({counts[tab]})</span>
            </TabsTrigger>
          ))}
        </TabsList>
      </div>

      {(["sent", "received"] as const).map((tab) => {
        const gifts = tab === "sent" ? sent : received;
        return (
          <TabsContent key={tab} value={tab}>
            {gifts.length ? (
              <ul className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                {gifts.map((gift) => (
                  <GiftCard key={gift.id} gift={gift} />
                ))}
              </ul>
            ) : (
              <Empty tab={tab} />
            )}
          </TabsContent>
        );
      })}

      <TabsContent value="credits">
        {credits.length ? (
          <ul className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            {credits.map((credit) => (
              <CreditCard key={credit.id} credit={credit} />
            ))}
          </ul>
        ) : (
          <Empty tab="credits" />
        )}
      </TabsContent>
    </Tabs>
  );
}
