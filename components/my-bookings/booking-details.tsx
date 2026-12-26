import { cn } from "@/lib/utils";
import ReviewForm from "./review-form";
import CancelBooking from "./cancel-booking";
import WeatherChoice from "./weather-choice";
import type { ReactNode } from "react";
import { ArrowLeft, Download } from "lucide-react";
import { Link } from "@/i18n/navigation";
import ReviewStars from "./review-stars";
import { formatMoney } from "@/lib/money";
import type { Locale } from "@/i18n/routing";
import type { Booking } from "@/types/bookings";
import { EVENT_TIME_ZONE } from "@/constants/events";
import { TIME_24 } from "@/lib/time";
import { Separator } from "@/components/ui/separator";
import { getBusinessSettings } from "@/lib/business-settings";
import type { Checkout } from "@/types/wallet";
import CheckoutNotice from "@/components/reusable/checkout-notice";
import PayBooking from "./pay-booking";
import type { DateTimeFormatOptions } from "next-intl";
import BookingStatusBadge from "./booking-status-badge";
import { bookedMinutes, bookedName } from "./booking-display";
import { getVoucherCompany } from "@/lib/voucher-company";
import BoardingPassQr from "@/components/booking/boarding-pass-qr";
import { getFormatter, getLocale, getTranslations } from "next-intl/server";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const CANCELLABLE_STATUSES: string[] = ["confirmed", "pending_payment"];

// The API also refuses a late cancel (booking_already_started); this only
// hides the button where it could never work. A server component renders
// once per request, so reading the clock here is stable.
function isCancellable(booking: Booking) {
  return (
    CANCELLABLE_STATUSES.includes(booking.status) &&
    !booking.cancelled_at &&
    Date.parse(booking.starts_at) > Date.now()
  );
}

// cancel_reason is free text when the customer cancels, but a system code
// (a single snake_case token such as "weather") when the platform does.
const SYSTEM_REASON = /^[a-z]+(?:_[a-z]+)*$/;

function Section({
  title,
  children,
  className,
}: {
  title: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <Card
      className={cn(
        "gap-5 rounded-2xl py-6 text-[15px] ring-border [--card-spacing:--spacing(6)]",
        className,
      )}
    >
      <CardHeader>
        <CardTitle className="font-big-shoulders text-xl font-extrabold">
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
  );
}

// Label on the start, value on the end. Rows with no value are left out.
function Rows({ rows }: { rows: [string, ReactNode][] }) {
  return (
    <dl className="flex flex-col gap-3">
      {rows
        .filter(([, value]) => value != null && value !== false && value !== "")
        .map(([label, value]) => (
          <div key={label} className="flex justify-between gap-4">
            <dt className="text-foreground-2">{label}</dt>
            <dd className="text-end font-semibold">{value}</dd>
          </div>
        ))}
    </dl>
  );
}

// `checkout` is the card payment the gateway just sent the customer back
// from, if any.
export default async function BookingDetails({
  booking,
  checkout = null,
}: {
  booking: Booking;
  checkout?: Checkout | null;
}) {
  const t = await getTranslations("Pages.MyBookings");
  const tRefund = await getTranslations("Pages.Refunds");
  const tVoucher = await getTranslations("Pages.GiftRedeem.company");
  const format = await getFormatter();
  const locale = (await getLocale()) as Locale;
  const { cancellation } = await getBusinessSettings();
  const money = (amount: number) =>
    formatMoney(amount, booking.price.currency, locale);

  // Shown on the club's clock, wherever the server runs.
  const clock = (iso: string, options: DateTimeFormatOptions) =>
    format.dateTime(new Date(iso), { ...options, timeZone: EVENT_TIME_ZONE });
  const fullDate = {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  } as const;
  const dateTime = {
    day: "numeric",
    month: "short",
    year: "numeric",
    ...TIME_24,
  } as const;

  // Falls back to the API's raw value for anything not translated yet.
  const label = (group: string, value: string) => {
    const key = `${group}.${value}` as Parameters<typeof t>[0];
    return t.has(key) ? t(key) : value;
  };

  const refundLabel = (group: "statuses", value: string) => {
    const key = `${group}.${value}` as Parameters<typeof tRefund>[0];
    return tRefund.has(key) ? tRefund(key) : value;
  };

  const { price, payment, refund, boarding_pass: pass } = booking;
  // A company voucher paid for it: payment.reference is its code.
  const voucherCode =
    payment.method === "corporate_voucher" ? payment.reference : null;
  const voucherCompany = voucherCode
    ? await getVoucherCompany(voucherCode)
    : null;
  const pointsValue = price.points?.redeemed ? price.points.value : 0;
  const weatherChoice = booking.weather?.choice ?? null;

  const cancellable = isCancellable(booking);
  // A card booking not paid yet: the slot stays held while a checkout is
  // open, and the booking is cancelled once the last one runs out.
  const awaitingCard =
    booking.status === "pending_payment" && payment.method === "online";
  const openCheckout =
    booking.checkout?.status === "pending" ? booking.checkout : null;

  // Never print a system code. Weather has its own section below when the
  // customer has a choice to make; otherwise it gets its label here. Other
  // codes are left out.
  const reason = booking.cancel_reason?.trim() || null;
  const cancelReason =
    reason === null
      ? null
      : !SYSTEM_REASON.test(reason)
        ? reason
        : reason === "weather" && !weatherChoice
          ? t("weather.title")
          : reason === "payment_timeout"
            ? t("details.paymentTimeout")
            : null;

  return (
    <div className="flex flex-col gap-7">
      <Link
        href="/my-bookings"
        className="flex w-fit items-center gap-2 text-sm font-semibold text-foreground-2 hover:text-foreground"
      >
        <ArrowLeft className="size-4 rtl:rotate-180" aria-hidden="true" />
        {t("details.back")}
      </Link>

      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-2">
          <span className="text-sm text-foreground-2">
            {t("details.reference")}
          </span>
          <h1
            dir="ltr"
            className="font-big-shoulders text-4xl font-extrabold tracking-wide text-primary rtl:text-end md:text-5xl"
          >
            {booking.reference}
          </h1>
          <span className="text-sm text-foreground-2">
            {t("details.bookedOn", {
              date: clock(booking.created_at, dateTime),
            })}
          </span>
        </div>
        <BookingStatusBadge
          status={booking.status}
          className="h-8 px-3.5 text-sm"
        />
      </div>

      {checkout && (
        <CheckoutNotice
          checkout={checkout}
          text={{
            paid: t("checkout.paid"),
            pending: t("checkout.pending"),
            failed: checkout.failure
              ? t("checkout.failed", { reason: checkout.failure.message })
              : t("checkout.failedGeneric"),
          }}
        />
      )}

      {awaitingCard && (
        <div className="flex flex-col gap-3 rounded-2xl border border-primary/30 bg-primary/8 p-5">
          <p className="text-[14px]">
            {openCheckout
              ? t("pay.expires", {
                  time: clock(openCheckout.expires_at, TIME_24),
                })
              : t("pay.note")}
          </p>
          <PayBooking
            reference={booking.reference}
            label={t("pay.action", { amount: money(price.total) })}
          />
        </div>
      )}

      {/* Cancelled: the voucher may be free again, so it covers nothing. */}
      {voucherCode && !booking.cancelled_at && (
        <p className="rounded-2xl border border-primary/30 bg-primary/8 px-5 py-4 text-[15px] font-semibold">
          {voucherCompany
            ? tVoucher("coveredBy", {
                company: voucherCompany,
                code: voucherCode,
              })
            : tVoucher("covered", { code: voucherCode })}
        </p>
      )}

      {booking.cancelled_at && (
        <div
          role="status"
          className="rounded-2xl border border-destructive/40 bg-destructive/10 px-5 py-4 text-[15px]"
        >
          <p className="font-semibold text-destructive">
            {t("details.cancelledOn", {
              date: clock(booking.cancelled_at, dateTime),
            })}
          </p>
          {cancelReason && (
            <p className="mt-1 text-foreground-2">{cancelReason}</p>
          )}
        </div>
      )}

      <div className="grid items-start gap-5 lg:grid-cols-[1fr_24rem]">
        <div className="flex flex-col gap-5">
          {weatherChoice && (
            <Section title={t("weather.title")}>
              <WeatherChoice booking={booking} choice={weatherChoice} />
            </Section>
          )}

          <Section title={t("details.flight")}>
            <Rows
              rows={[
                [
                  t("columns.service"),
                  bookedName(booking, locale) ?? label("types", booking.type),
                ],
                [t("columns.date"), clock(booking.starts_at, fullDate)],
                [
                  t("details.time"),
                  <span key="time" dir="ltr">
                    {clock(booking.starts_at, TIME_24)}
                    {" – "}
                    {clock(booking.ends_at, TIME_24)}
                  </span>,
                ],
                [
                  t("columns.duration"),
                  booking.hours !== null
                    ? t("hours", { count: booking.hours })
                    : t("minutes", { count: bookedMinutes(booking) }),
                ],
                [t("columns.seats"), booking.seats],
                [
                  t("details.pilot"),
                  // Null on a trial flight, always flown by a Falcons pilot.
                  t(
                    booking.with_pilot === false
                      ? "details.selfFly"
                      : "details.withPilot",
                  ),
                ],
                [t("details.arriveBy"), clock(pass.arrive_by, TIME_24)],
                [t("details.meetingPoint"), pass.meeting_point?.[locale]],
                [t("details.gate"), pass.gate],
                [
                  t("details.checkedIn"),
                  pass.checked_in_at && clock(pass.checked_in_at, dateTime),
                ],
                [
                  t("details.completedOn"),
                  booking.completed_at && clock(booking.completed_at, dateTime),
                ],
              ]}
            />
          </Section>

          {/* Once staff mark the flight completed; a review is sent once. */}
          {(booking.review || booking.can_review) && (
            <Section title={t("review.title")}>
              {booking.review ? (
                <div className="flex flex-col gap-3">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <ReviewStars
                      rating={booking.review.rating}
                      label={t("review.stars", {
                        count: booking.review.rating,
                      })}
                    />
                    <span className="text-sm text-foreground-2">
                      {label("review.statuses", booking.review.status)}
                    </span>
                  </div>
                  {booking.review.comment && (
                    <p className="whitespace-pre-line text-foreground-2">
                      {booking.review.comment}
                    </p>
                  )}
                </div>
              ) : (
                <ReviewForm reference={booking.reference} />
              )}
            </Section>
          )}

          <Section title={t("details.passengers")}>
            <ul className="flex flex-col gap-4">
              {booking.passengers.map((passenger, index) => (
                <li
                  key={`${passenger.id_number}-${index}`}
                  className="flex flex-col gap-1 rounded-xl border border-border px-4 py-3"
                >
                  <span className="font-semibold">{passenger.name}</span>
                  <span className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-foreground-2">
                    <span>
                      {t("details.idNumber")}:{" "}
                      <span dir="ltr">{passenger.id_number}</span>
                    </span>
                    {passenger.date_of_birth && (
                      <span>
                        {t("details.dateOfBirth")}:{" "}
                        {format.dateTime(new Date(passenger.date_of_birth), {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                          // A plain date: UTC keeps it from shifting a day.
                          timeZone: "UTC",
                        })}
                      </span>
                    )}
                    {passenger.weight_kg !== null && (
                      <span>
                        {t("details.weight", { kg: passenger.weight_kg })}
                      </span>
                    )}
                  </span>
                  {passenger.needs_guardian && (
                    <span className="text-sm text-foreground-2">
                      {t("details.guardian")}
                    </span>
                  )}
                </li>
              ))}
            </ul>
          </Section>

          {booking.notes && (
            <Section title={t("details.notes")}>
              <p className="whitespace-pre-line text-foreground-2">
                {booking.notes}
              </p>
            </Section>
          )}
        </div>

        <div className="flex flex-col gap-5">
          {/* Only while there is a flight to check in for, and it is paid for or payable on arrival. */}
          {pass.qr &&
            booking.status !== "pending_payment" &&
            !booking.cancelled_at &&
            !booking.completed_at &&
            !pass.checked_in_at && (
              <Section title={t("details.boardingPass")}>
                <div className="flex flex-col items-center gap-3 text-center">
                  <BoardingPassQr
                    qr={pass.qr}
                    label={t("details.qrLabel", {
                      reference: booking.reference,
                    })}
                    size={180}
                  />
                  <p className="text-sm text-foreground-2">
                    {t("details.qrHint")}
                  </p>
                </div>
              </Section>
            )}

          {cancellable && (
            <Section title={t("cancel.manage")}>
              <div className="flex flex-col gap-4">
                <p className="text-foreground-2">
                  {t("cancel.policy", {
                    hours: cancellation.full_refund_hours,
                    percent: cancellation.late_refund_percent,
                  })}
                </p>
                <CancelBooking
                  reference={booking.reference}
                  paidOnline={payment.method === "online"}
                  pointsRedeemed={price.points?.redeemed ?? 0}
                />
              </div>
            </Section>
          )}

          <Section title={t("details.price")}>
            <div className="flex flex-col gap-3">
              <Rows
                rows={[
                  ...price.lines.map((line): [string, ReactNode] => [
                    line.quantity > 1
                      ? `${line.label[locale]} × ${line.quantity}`
                      : line.label[locale],
                    money(line.amount),
                  ]),
                  // price.discount is the coupon plus any redeemed points.
                  [
                    t("details.discount"),
                    price.discount - pointsValue > 0 &&
                      `−${money(price.discount - pointsValue)}`,
                  ],
                  [
                    t("details.pointsRedeemed", {
                      count: format.number(price.points?.redeemed ?? 0),
                    }),
                    pointsValue > 0 && `−${money(pointsValue)}`,
                  ],
                ]}
              />
              <Separator />
              <Rows
                rows={[
                  [t("details.subtotal"), money(price.subtotal)],
                  [
                    t("details.vat", { rate: price.vat_rate_percent }),
                    money(price.vat),
                  ],
                ]}
              />
              <Separator />
              <div className="flex justify-between gap-4 text-lg font-bold">
                <span>{t("columns.total")}</span>
                <span className="text-primary">{money(price.total)}</span>
              </div>
              {price.prices_include_vat && (
                <p className="text-sm text-foreground-2">
                  {t("details.vatIncluded")}
                </p>
              )}
            </div>
          </Section>

          <Section title={t("details.payment")}>
            <Rows
              rows={[
                [t("details.method"), label("details.methods", payment.method)],
                [
                  t("columns.status"),
                  label("details.paymentStatuses", payment.status),
                ],
                [
                  t("details.paymentReference"),
                  payment.reference && (
                    <span key="ref" dir="ltr">
                      {payment.reference}
                    </span>
                  ),
                ],
                [
                  t("details.paidOn"),
                  payment.paid_at && clock(payment.paid_at, dateTime),
                ],
                // Issued once the booking is paid in full.
                [
                  t("details.invoice"),
                  booking.invoice && (
                    <a
                      key="invoice"
                      href={`/api/invoices/${encodeURIComponent(booking.invoice)}`}
                      target="_blank"
                      rel="noopener"
                      className="inline-flex items-center gap-1.5 text-primary underline-offset-4 hover:underline"
                    >
                      <Download className="size-4" aria-hidden="true" />
                      <span dir="ltr">{booking.invoice}</span>
                    </a>
                  ),
                ],
                [
                  t(
                    payment.status === "paid"
                      ? "details.pointsEarned"
                      : "details.pointsToEarn",
                  ),
                  booking.points_earned > 0 &&
                    format.number(booking.points_earned),
                ],
              ]}
            />
          </Section>

          {refund && (
            <Section title={t("details.refund")}>
              <Rows
                rows={[
                  [t("columns.status"), refundLabel("statuses", refund.status)],
                  [
                    t("details.refundAmount"),
                    formatMoney(
                      refund.amount.amount,
                      refund.amount.currency,
                      locale,
                    ),
                  ],
                  [
                    tRefund("fee"),
                    refund.fee.amount > 0 &&
                      formatMoney(
                        refund.fee.amount,
                        refund.fee.currency,
                        locale,
                      ),
                  ],
                  [
                    t("details.refundTo"),
                    label("details.methods", refund.destination),
                  ],
                  [
                    tRefund("decidedOn"),
                    refund.decided_at && clock(refund.decided_at, dateTime),
                  ],
                  [tRefund("decision"), refund.decision_reason],
                ]}
              />
            </Section>
          )}

          <Section title={t("details.contact")}>
            <Rows
              rows={[
                [t("details.name"), booking.contact.name],
                [
                  t("details.phone"),
                  <span key="phone" dir="ltr">
                    {booking.contact.phone}
                  </span>,
                ],
                [
                  t("details.email"),
                  <span key="email" className="break-all">
                    {booking.contact.email}
                  </span>,
                ],
              ]}
            />
          </Section>
        </div>
      </div>
    </div>
  );
}
