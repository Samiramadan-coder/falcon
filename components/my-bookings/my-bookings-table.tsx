import type { DateTimeFormatOptions } from "next-intl";
import { getFormatter, getLocale, getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import type { Booking } from "@/types/bookings";
import { EVENT_TIME_ZONE } from "@/constants/events";
import { formatMoney } from "@/lib/money";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import BookingStatusBadge from "./booking-status-badge";
import { bookedMinutes, bookedName } from "./booking-display";

const columns = [
  "reference",
  "service",
  "date",
  "duration",
  "seats",
  "status",
  "total",
] as const;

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
  const hourMinute = { hour: "2-digit", minute: "2-digit" } as const;

  // Falls back to the API's raw value for types not translated yet.
  const typeLabel = (type: string) => {
    const key = `types.${type}` as Parameters<typeof t>[0];
    return t.has(key) ? t(key) : type;
  };

  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-card">
      <Table className="text-[15px]">
        <TableHeader>
          <TableRow className="hover:bg-transparent">
            {columns.map((column) => (
              <TableHead
                key={column}
                className="h-12 px-5 text-start text-sm font-semibold text-foreground-2 last:text-end"
              >
                {t(`columns.${column}`)}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>

        <TableBody>
          {bookings.map((booking) => (
            // The reference link stretches over the row, so the whole row
            // opens the booking.
            <TableRow key={booking.reference} className="relative">
              <TableCell className="px-5 py-4 font-semibold">
                <Link
                  href={`/my-bookings/${encodeURIComponent(booking.reference)}`}
                  className="text-primary underline-offset-4 after:absolute after:inset-0 hover:underline"
                >
                  {booking.reference}
                </Link>
              </TableCell>
              <TableCell className="px-5 py-4">
                <div className="font-semibold">
                  {bookedName(booking, locale) ?? typeLabel(booking.type)}
                </div>
                <div className="text-sm text-foreground-2">
                  {typeLabel(booking.type)}
                </div>
              </TableCell>
              <TableCell className="px-5 py-4">
                <div>
                  {clock(booking.starts_at, {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  })}
                </div>
                <div className="text-sm text-foreground-2" dir="ltr">
                  {clock(booking.starts_at, hourMinute)}
                  {" – "}
                  {clock(booking.ends_at, hourMinute)}
                </div>
              </TableCell>
              <TableCell className="px-5 py-4">
                {booking.hours !== null
                  ? t("hours", { count: booking.hours })
                  : t("minutes", { count: bookedMinutes(booking) })}
              </TableCell>
              <TableCell className="px-5 py-4">{booking.seats}</TableCell>
              <TableCell className="px-5 py-4">
                <BookingStatusBadge status={booking.status} />
              </TableCell>
              <TableCell className="px-5 py-4 text-end font-semibold">
                {formatMoney(
                  booking.price.total,
                  booking.price.currency,
                  locale,
                )}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
