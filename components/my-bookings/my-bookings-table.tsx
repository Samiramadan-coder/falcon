import { translateOr } from "@/lib/translate-or";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

import { Link } from "@/i18n/navigation";
import { formatMoney } from "@/lib/money";
import { ChevronRight } from "lucide-react";
import type { Locale } from "@/i18n/routing";
import type { Booking } from "@/types/bookings";
import { EVENT_TIME_ZONE } from "@/constants/events";
import { TIME_24 } from "@/lib/time";
import type { DateTimeFormatOptions } from "next-intl";
import BookingStatusBadge from "./booking-status-badge";
import { bookedMinutes, bookedName } from "./booking-display";
import { getFormatter, getLocale, getTranslations } from "next-intl/server";

const columns = [
  "reference",
  "service",
  "date",
  "duration",
  "seats",
  "status",
  "total",
] as const;

const bookingHref = (booking: Booking) =>
  `/my-bookings/${encodeURIComponent(booking.reference)}`;

// A table from lg up; a card per booking on phones and small tablets, where
// seven columns don't fit.
export default async function MyBookingsTable({
  bookings,
}: {
  bookings: Booking[];
}) {
  const t = await getTranslations("Pages.MyBookings");
  const format = await getFormatter();
  const locale = (await getLocale()) as Locale;

  // Shown on the club's clock, wherever the server runs.
  const clock = (iso: string, options: DateTimeFormatOptions) =>
    format.dateTime(new Date(iso), { ...options, timeZone: EVENT_TIME_ZONE });
  const day = { day: "numeric", month: "short", year: "numeric" } as const;

  // Falls back to the API's raw value for types not translated yet.
  const typeLabel = (type: string) => translateOr(t, `types.${type}`, type);

  const rows = bookings.map((booking) => ({
    booking,
    href: bookingHref(booking),
    name: bookedName(booking, locale) ?? typeLabel(booking.type),
    type: typeLabel(booking.type),
    date: clock(booking.starts_at, day),
    time: (
      <span dir="ltr">
        {clock(booking.starts_at, TIME_24)}
        {" – "}
        {clock(booking.ends_at, TIME_24)}
      </span>
    ),
    duration:
      booking.hours !== null
        ? t("hours", { count: booking.hours })
        : t("minutes", { count: bookedMinutes(booking) }),
    total: formatMoney(booking.price.total, booking.price.currency, locale),
  }));

  return (
    <>
      <ul className="grid gap-3 md:grid-cols-2 lg:hidden">
        {rows.map((row) => (
          <li
            key={row.booking.reference}
            className="relative flex flex-col gap-3 rounded-2xl border border-border bg-card p-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex min-w-0 flex-col gap-1">
                <Link
                  href={row.href}
                  dir="ltr"
                  className="text-sm font-semibold text-primary after:absolute after:inset-0 rtl:text-end"
                >
                  {row.booking.reference}
                </Link>
                <span className="truncate text-[15px] font-semibold">
                  {row.name}
                </span>
                <span className="text-sm text-foreground-2">{row.type}</span>
              </div>
              <BookingStatusBadge status={row.booking.status} />
            </div>

            <div className="flex items-end justify-between gap-3 border-t border-border pt-3 text-sm">
              <div className="flex flex-col gap-0.5 text-foreground-2">
                <span className="text-foreground">{row.date}</span>
                <span>
                  {row.time} · {row.duration} ·{" "}
                  {t("seatsCount", { count: row.booking.seats })}
                </span>
              </div>
              <span className="flex shrink-0 items-center gap-1 font-semibold">
                <span dir="ltr">{row.total}</span>
                <ChevronRight
                  aria-hidden="true"
                  className="size-4 text-foreground-2 rtl:rotate-180"
                />
              </span>
            </div>
          </li>
        ))}
      </ul>

      <div className="hidden overflow-hidden rounded-2xl border border-border bg-card lg:block">
        <Table className="text-[15px]">
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              {columns.map((column) => (
                <TableHead
                  key={column}
                  className="h-12 px-5 text-start lg:max-xl:px-3 text-sm font-semibold text-foreground-2 last:text-end"
                >
                  {t(`columns.${column}`)}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>

          <TableBody>
            {rows.map((row) => (
              // The reference link stretches over the row, so the whole row
              // opens the booking.
              <TableRow key={row.booking.reference} className="relative">
                <TableCell className="px-5 py-4 lg:max-xl:px-3 font-semibold">
                  <Link
                    href={row.href}
                    className="text-primary underline-offset-4 after:absolute after:inset-0 hover:underline"
                  >
                    {row.booking.reference}
                  </Link>
                </TableCell>
                <TableCell className="px-5 py-4 lg:max-xl:px-3">
                  <div className="font-semibold">{row.name}</div>
                  <div className="text-sm text-foreground-2">{row.type}</div>
                </TableCell>
                <TableCell className="px-5 py-4 lg:max-xl:px-3">
                  <div>{row.date}</div>
                  <div className="text-sm text-foreground-2">{row.time}</div>
                </TableCell>
                <TableCell className="px-5 py-4 lg:max-xl:px-3">{row.duration}</TableCell>
                <TableCell className="px-5 py-4 lg:max-xl:px-3">{row.booking.seats}</TableCell>
                <TableCell className="px-5 py-4 lg:max-xl:px-3">
                  <BookingStatusBadge status={row.booking.status} />
                </TableCell>
                <TableCell className="px-5 py-4 lg:max-xl:px-3 text-end font-semibold">
                  {row.total}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </>
  );
}
