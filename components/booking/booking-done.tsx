"use client";

import { CircleCheck } from "lucide-react";
import {
  useFormatter,
  useLocale,
  useTranslations,
  type DateTimeFormatOptions,
} from "next-intl";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { EVENT_TIME_ZONE } from "@/constants/events";
import type { Booking } from "@/types/bookings";
import { useMoney } from "./use-money";

// After POST /v1/bookings: the reference to show at the airfield, when to
// arrive, and what is still to pay.
// TODO(EFA-33): show the boarding pass QR (booking.boarding_pass.qr).
export default function BookingDone({ booking }: { booking: Booking }) {
  const t = useTranslations("Pages.Booking.done");
  const format = useFormatter();
  const locale = useLocale() as Locale;
  const money = useMoney();
  // Shown on the club's clock, wherever the browser is.
  const clock = (iso: string, options: DateTimeFormatOptions) =>
    format.dateTime(new Date(iso), { ...options, timeZone: EVENT_TIME_ZONE });

  const rows: [string, string][] = [
    [t("aircraft"), booking.aircraft?.name[locale] ?? ""],
    [
      t("when"),
      clock(booking.starts_at, {
        weekday: "long",
        day: "numeric",
        month: "long",
        hour: "2-digit",
        minute: "2-digit",
      }),
    ],
    [
      t("arriveBy"),
      clock(booking.boarding_pass.arrive_by, {
        hour: "2-digit",
        minute: "2-digit",
      }),
    ],
    [
      t("payment"),
      t(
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

      <div className="flex flex-col gap-1 rounded-[14px] border border-primary/40 bg-primary/10 px-4 py-3">
        <span className="text-[12px] text-foreground-2">{t("reference")}</span>
        <span
          dir="ltr"
          className="font-big-shoulders text-[28px] font-extrabold tracking-wide text-primary rtl:text-end"
        >
          {booking.reference}
        </span>
      </div>

      <dl className="flex flex-col gap-3 text-[15px]">
        {rows.map(([label, value]) => (
          <div key={label} className="flex justify-between gap-4">
            <dt className="text-foreground-2">{label}</dt>
            <dd className="text-end font-semibold">{value}</dd>
          </div>
        ))}
      </dl>

      <div className="flex flex-wrap gap-3 pt-1">
        <Link
          href="/more"
          className="rounded-full bg-primary px-6 py-3 text-[15px] font-bold text-primary-foreground hover:brightness-110"
        >
          {t("account")}
        </Link>
        <Link
          href="/fleet"
          className="rounded-full border border-border px-6 py-3 text-[15px] font-semibold hover:border-foreground/40"
        >
          {t("bookAnother")}
        </Link>
      </div>
    </div>
  );
}
