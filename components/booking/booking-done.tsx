"use client";

import { CalendarPlus, CircleCheck } from "lucide-react";
import {
  useFormatter,
  useLocale,
  useTranslations,
  type DateTimeFormatOptions,
} from "next-intl";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { EVENT_TIME_ZONE } from "@/constants/events";
import { TIME_24 } from "@/lib/time";
import type { Booking } from "@/types/bookings";
import {
  downloadIcs,
  googleCalendarHref,
  type CalendarEvent,
} from "@/lib/calendar";
import { useSiteConfig } from "@/components/reusable/site-config-provider";
import { Button } from "@/components/ui/button";
import BoardingPassQr from "./boarding-pass-qr";
import { useMoney } from "./use-money";

// After POST /v1/bookings: the reference and boarding pass QR to show at the
// airfield, when to arrive, and what is still to pay.
export default function BookingDone({
  booking,
  voucherCompany,
}: {
  booking: Booking;
  // The company whose voucher paid for it.
  voucherCompany?: string;
}) {
  const t = useTranslations("Pages.Booking.done");
  const tVoucher = useTranslations("Pages.GiftRedeem.company");
  const tFooter = useTranslations("Footer");
  const format = useFormatter();
  const locale = useLocale() as Locale;
  const money = useMoney();
  const pass = booking.boarding_pass;
  // Where to go: the route's or aircraft's meeting point, else the airfield.
  const siteAddress = useSiteConfig()?.contact.address[locale];
  const meetingPoint =
    pass.meeting_point?.[locale] || siteAddress || tFooter("address");
  // Shown on the club's clock, wherever the browser is.
  const clock = (iso: string, options: DateTimeFormatOptions) =>
    format.dateTime(new Date(iso), { ...options, timeZone: EVENT_TIME_ZONE });

  // A trial flight has its route and no aircraft.
  const trial = booking.trial_route;
  const name = (trial ?? booking.aircraft)?.name[locale] ?? "";
  const calendarEvent: CalendarEvent = {
    uid: `${booking.reference}@emiratesfalcons`,
    title: t("calendar.title", { name }),
    description: t("calendar.description", {
      reference: booking.reference,
      time: clock(pass.arrive_by, TIME_24),
    }),
    location: meetingPoint,
    startsAt: booking.starts_at,
    endsAt: booking.ends_at,
    remindAt: booking.boarding_pass.arrive_by,
  };

  const rows: [string, string][] = [
    [trial ? t("route") : t("aircraft"), name],
    [
      t("when"),
      clock(booking.starts_at, {
        weekday: "long",
        day: "numeric",
        month: "long",
        ...TIME_24,
      }),
    ],
    [t("arriveBy"), clock(pass.arrive_by, TIME_24)],
    [t("meetingPoint"), meetingPoint],
    ...(pass.gate ? [[t("gate"), pass.gate] as [string, string]] : []),
    [
      t("payment"),
      booking.payment.method === "corporate_voucher"
        ? voucherCompany
          ? tVoucher("coveredBy", {
              company: voucherCompany,
              code: booking.payment.reference ?? "",
            })
          : tVoucher("covered", { code: booking.payment.reference ?? "" })
        : t(
            `methods.${["pay_on_arrival", "wallet", "gift_credit"].includes(booking.payment.method) ? (booking.payment.method as "pay_on_arrival" | "wallet" | "gift_credit") : "other"}`,
          ),
    ],
    [t("total"), money(booking.price.total, booking.price.currency)],
  ];

  return (
    <div
      role="status"
      className="mx-auto flex w-full max-w-180 flex-col gap-5 rounded-[26px] border border-border bg-card p-6 sm:p-8"
    >
      <CircleCheck className="size-10 text-primary" aria-hidden="true" />
      <div className="flex flex-col gap-2">
        <h2 className="font-big-shoulders text-[34px] font-extrabold leading-tight">
          {t("title")}
        </h2>
        <p className="text-[15px] text-foreground-2">{t("text")}</p>
      </div>

      <div className="flex flex-col items-center gap-4 rounded-[14px] border border-primary/40 bg-primary/10 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex w-full flex-col gap-1 sm:w-auto">
          <span className="text-[12px] text-foreground-2">
            {t("reference")}
          </span>
          <span
            dir="ltr"
            className="font-big-shoulders text-[28px] font-extrabold tracking-wide text-primary rtl:text-end"
          >
            {booking.reference}
          </span>
          {pass.qr && (
            <span className="text-[13px] text-foreground-2">{t("qrHint")}</span>
          )}
        </div>
        {pass.qr && (
          <BoardingPassQr
            qr={pass.qr}
            label={t("qrLabel", { reference: booking.reference })}
            size={160}
          />
        )}
      </div>

      <dl className="flex flex-col gap-3 text-[15px]">
        {rows.map(([label, value]) => (
          <div key={label} className="flex justify-between gap-4">
            <dt className="text-foreground-2">{label}</dt>
            <dd className="text-end font-semibold">{value}</dd>
          </div>
        ))}
      </dl>

      <div className="flex flex-wrap items-center gap-2">
        <Button
          type="button"
          variant="outline"
          size="lg"
          className="rounded-full px-4"
          onClick={() => downloadIcs(calendarEvent, booking.reference)}
        >
          <CalendarPlus aria-hidden="true" />
          {t("calendar.add")}
        </Button>
        <Button asChild variant="link" size="lg" className="px-2">
          <a
            href={googleCalendarHref(calendarEvent)}
            target="_blank"
            rel="noopener noreferrer"
          >
            {t("calendar.google")}
            <span className="sr-only">{t("calendar.newTab")}</span>
          </a>
        </Button>
      </div>

      <div className="flex flex-wrap gap-3 pt-1">
        <Link
          href="/more"
          className="rounded-full bg-primary px-6 py-3 text-[15px] font-bold text-primary-foreground hover:brightness-110"
        >
          {t("account")}
        </Link>
        <Link
          href={trial ? "/trial-flights" : "/fleet"}
          className="rounded-full border border-border px-6 py-3 text-[15px] font-semibold hover:border-foreground/40"
        >
          {t("bookAnother")}
        </Link>
      </div>
    </div>
  );
}
